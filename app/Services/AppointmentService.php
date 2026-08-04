<?php

namespace App\Services;

use App\Enums\AppointmentStatus;
use App\Models\Appointment;
use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;
use Illuminate\Validation\ValidationException;
use Spatie\QueryBuilder\AllowedFilter;
use Spatie\QueryBuilder\QueryBuilder;

class AppointmentService
{
    public function __construct(private readonly FinancialEntryService $financialEntries) {}

    /**
     * @return LengthAwarePaginator<int, Appointment>
     */
    public function paginate(Request $request): LengthAwarePaginator
    {
        return QueryBuilder::for(Appointment::class)
            ->allowedFilters(
                AllowedFilter::exact('patient_id'),
                AllowedFilter::exact('professional_id'),
                AllowedFilter::exact('status'),
                AllowedFilter::callback('period', function ($query, $value) {
                    match ($value) {
                        'today' => $query->whereBetween('scheduled_at', [today(), today()->endOfDay()]),
                        'upcoming' => $query->where('scheduled_at', '>=', Carbon::now()),
                        'past' => $query->where('scheduled_at', '<', Carbon::now()),
                        default => $query,
                    };
                }),
            )
            ->allowedSorts('scheduled_at')
            ->defaultSort('scheduled_at')
            ->with(['patient', 'professional'])
            ->paginate(15)
            ->withQueryString();
    }

    /**
     * @return Collection<int, Appointment>
     */
    public function todayFor(?int $professionalId = null): Collection
    {
        return Appointment::query()
            ->with(['patient', 'professional'])
            ->whereBetween('scheduled_at', [today(), today()->endOfDay()])
            ->when($professionalId, fn ($query) => $query->where('professional_id', $professionalId))
            ->orderBy('scheduled_at')
            ->get();
    }

    /**
     * This is a single-professional tool: whoever is creating the
     * appointment is the professional responsible for it.
     *
     * @param  array<string, mixed>  $data
     */
    public function create(array $data, User $professional): Appointment
    {
        $scheduledAt = Carbon::parse($data['scheduled_at']);

        $this->guardAgainstConflict($professional->id, $scheduledAt, (int) $data['duration_minutes']);

        $appointment = new Appointment($data);
        $appointment->scheduled_at = $scheduledAt;
        $appointment->status = AppointmentStatus::Scheduled;
        $appointment->professional_id = $professional->id;
        $appointment->created_by = $professional->id;
        $appointment->save();

        return $appointment;
    }

    /**
     * The professional never changes after creation; only the schedule,
     * duration, notes, and status can be updated.
     *
     * Completed status is kept in sync with its financial entry (see
     * syncFinancialEntryForStatus): marking completed generates the income
     * entry (idempotent — re-saving an already-completed appointment won't
     * duplicate it), and moving away from completed removes it again.
     *
     * @param  array<string, mixed>  $data
     */
    public function update(Appointment $appointment, array $data, User $actor): Appointment
    {
        $scheduledAt = Carbon::parse($data['scheduled_at']);

        $this->guardAgainstConflict(
            $appointment->professional_id,
            $scheduledAt,
            (int) $data['duration_minutes'],
            $appointment->id,
        );

        $appointment->update([
            ...$data,
            'scheduled_at' => $scheduledAt,
        ]);

        $this->syncFinancialEntryForStatus($appointment, $actor);

        return $appointment;
    }

    /**
     * Quick status change (e.g. from the appointments list or the day's
     * agenda) without touching the rest of the appointment.
     */
    public function updateStatus(Appointment $appointment, AppointmentStatus $status, User $actor): Appointment
    {
        $appointment->update(['status' => $status]);

        $this->syncFinancialEntryForStatus($appointment, $actor);

        return $appointment;
    }

    public function delete(Appointment $appointment): void
    {
        $appointment->delete();
    }

    /**
     * Two appointments for the same professional conflict when their
     * [scheduled_at, scheduled_at + duration) ranges overlap.
     */
    public function hasConflict(
        int $professionalId,
        Carbon $scheduledAt,
        int $durationMinutes,
        ?int $excludeAppointmentId = null,
    ): bool {
        $end = $scheduledAt->clone()->addMinutes($durationMinutes);

        return Appointment::query()
            ->where('professional_id', $professionalId)
            ->where('status', '!=', AppointmentStatus::Cancelled)
            ->when($excludeAppointmentId, fn ($query) => $query->where('id', '!=', $excludeAppointmentId))
            ->get()
            ->contains(fn (Appointment $appointment) => $appointment->scheduled_at->lt($end) && $appointment->endsAt()->gt($scheduledAt));
    }

    private function guardAgainstConflict(
        int $professionalId,
        Carbon $scheduledAt,
        int $durationMinutes,
        ?int $excludeAppointmentId = null,
    ): void {
        if ($this->hasConflict($professionalId, $scheduledAt, $durationMinutes, $excludeAppointmentId)) {
            throw ValidationException::withMessages([
                'scheduled_at' => __('Já existe uma consulta agendada nesse horário.'),
            ]);
        }
    }

    private function syncFinancialEntryForStatus(Appointment $appointment, User $actor): void
    {
        if ($appointment->status === AppointmentStatus::Completed) {
            $this->financialEntries->createForCompletedAppointment($appointment, $actor);

            return;
        }

        $this->financialEntries->deleteForAppointment($appointment);
    }
}
