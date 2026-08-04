<?php

namespace Tests\Unit\Services;

use App\Enums\AppointmentStatus;
use App\Enums\FinancialEntryStatus;
use App\Models\Appointment;
use App\Models\FinancialEntry;
use App\Models\Patient;
use App\Models\User;
use App\Services\AppointmentService;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Validation\ValidationException;
use Tests\TestCase;

class AppointmentServiceTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_detects_an_overlapping_appointment_for_the_same_professional(): void
    {
        $professional = User::factory()->create();

        Appointment::factory()->create([
            'professional_id' => $professional->id,
            'scheduled_at' => Carbon::parse('2026-01-10 10:00:00'),
            'duration_minutes' => 30,
        ]);

        $hasConflict = app(AppointmentService::class)->hasConflict(
            $professional->id,
            Carbon::parse('2026-01-10 10:15:00'),
            30,
        );

        $this->assertTrue($hasConflict);
    }

    public function test_it_allows_back_to_back_appointments(): void
    {
        $professional = User::factory()->create();

        Appointment::factory()->create([
            'professional_id' => $professional->id,
            'scheduled_at' => Carbon::parse('2026-01-10 10:00:00'),
            'duration_minutes' => 30,
        ]);

        $hasConflict = app(AppointmentService::class)->hasConflict(
            $professional->id,
            Carbon::parse('2026-01-10 10:30:00'),
            30,
        );

        $this->assertFalse($hasConflict);
    }

    public function test_it_ignores_cancelled_appointments_when_checking_conflicts(): void
    {
        $professional = User::factory()->create();

        Appointment::factory()->create([
            'professional_id' => $professional->id,
            'scheduled_at' => Carbon::parse('2026-01-10 10:00:00'),
            'duration_minutes' => 30,
            'status' => AppointmentStatus::Cancelled,
        ]);

        $hasConflict = app(AppointmentService::class)->hasConflict(
            $professional->id,
            Carbon::parse('2026-01-10 10:15:00'),
            30,
        );

        $this->assertFalse($hasConflict);
    }

    public function test_it_excludes_the_given_appointment_id_when_checking_conflicts(): void
    {
        $professional = User::factory()->create();

        $appointment = Appointment::factory()->create([
            'professional_id' => $professional->id,
            'scheduled_at' => Carbon::parse('2026-01-10 10:00:00'),
            'duration_minutes' => 30,
        ]);

        $hasConflict = app(AppointmentService::class)->hasConflict(
            $professional->id,
            Carbon::parse('2026-01-10 10:00:00'),
            30,
            $appointment->id,
        );

        $this->assertFalse($hasConflict);
    }

    public function test_create_throws_a_validation_exception_on_conflict(): void
    {
        $professional = User::factory()->create();
        $patient = Patient::factory()->create();

        Appointment::factory()->create([
            'professional_id' => $professional->id,
            'scheduled_at' => Carbon::parse('2026-01-10 10:00:00'),
            'duration_minutes' => 30,
        ]);

        $this->expectException(ValidationException::class);

        app(AppointmentService::class)->create([
            'patient_id' => $patient->id,
            'scheduled_at' => '2026-01-10 10:15:00',
            'duration_minutes' => 30,
        ], $professional);
    }

    public function test_create_assigns_the_acting_user_as_the_professional(): void
    {
        $professional = User::factory()->create();
        $patient = Patient::factory()->create();

        $appointment = app(AppointmentService::class)->create([
            'patient_id' => $patient->id,
            'scheduled_at' => '2026-01-10 10:00:00',
            'duration_minutes' => 30,
        ], $professional);

        $this->assertSame($professional->id, $appointment->professional_id);
        $this->assertSame($professional->id, $appointment->created_by);
    }

    public function test_marking_an_appointment_completed_generates_its_financial_entry(): void
    {
        $professional = User::factory()->create();
        $patient = Patient::factory()->create(['session_price' => 200]);
        $appointment = Appointment::factory()->create([
            'patient_id' => $patient->id,
            'professional_id' => $professional->id,
            'status' => AppointmentStatus::Scheduled,
        ]);

        app(AppointmentService::class)->update($appointment, [
            'patient_id' => $patient->id,
            'scheduled_at' => $appointment->scheduled_at->toDateTimeString(),
            'duration_minutes' => $appointment->duration_minutes,
            'status' => 'completed',
        ], $professional);

        $entry = $appointment->fresh()->financialEntry;

        $this->assertNotNull($entry);
        $this->assertSame(FinancialEntryStatus::Paid, $entry->status);
        $this->assertSame('200.00', $entry->amount);
    }

    public function test_re_saving_an_already_completed_appointment_does_not_duplicate_its_financial_entry(): void
    {
        $professional = User::factory()->create();
        $patient = Patient::factory()->create(['session_price' => 200]);
        $appointment = Appointment::factory()->create([
            'patient_id' => $patient->id,
            'professional_id' => $professional->id,
            'status' => AppointmentStatus::Completed,
        ]);

        app(AppointmentService::class)->update($appointment, [
            'patient_id' => $patient->id,
            'scheduled_at' => $appointment->scheduled_at->toDateTimeString(),
            'duration_minutes' => $appointment->duration_minutes,
            'status' => 'completed',
            'notes' => 'Updated notes, still completed.',
        ], $professional);

        app(AppointmentService::class)->update($appointment, [
            'patient_id' => $patient->id,
            'scheduled_at' => $appointment->scheduled_at->toDateTimeString(),
            'duration_minutes' => $appointment->duration_minutes,
            'status' => 'completed',
        ], $professional);

        $this->assertSame(1, FinancialEntry::query()->where('appointment_id', $appointment->id)->count());
    }

    public function test_update_status_only_touches_the_status(): void
    {
        $professional = User::factory()->create();
        $appointment = Appointment::factory()->create([
            'professional_id' => $professional->id,
            'status' => AppointmentStatus::Scheduled,
            'notes' => 'Original notes',
        ]);

        app(AppointmentService::class)->updateStatus($appointment, AppointmentStatus::NoShow, $professional);

        $appointment->refresh();
        $this->assertSame(AppointmentStatus::NoShow, $appointment->status);
        $this->assertSame('Original notes', $appointment->notes);
    }

    public function test_update_status_to_completed_generates_the_financial_entry(): void
    {
        $professional = User::factory()->create();
        $patient = Patient::factory()->create(['session_price' => 150]);
        $appointment = Appointment::factory()->create([
            'patient_id' => $patient->id,
            'professional_id' => $professional->id,
            'status' => AppointmentStatus::Scheduled,
        ]);

        app(AppointmentService::class)->updateStatus($appointment, AppointmentStatus::Completed, $professional);

        $entry = $appointment->fresh()->financialEntry;

        $this->assertNotNull($entry);
        $this->assertSame('150.00', $entry->amount);
    }

    public function test_moving_a_completed_appointment_back_to_scheduled_removes_its_financial_entry(): void
    {
        $professional = User::factory()->create();
        $patient = Patient::factory()->create(['session_price' => 150]);
        $appointment = Appointment::factory()->create([
            'patient_id' => $patient->id,
            'professional_id' => $professional->id,
            'status' => AppointmentStatus::Scheduled,
        ]);

        app(AppointmentService::class)->updateStatus($appointment, AppointmentStatus::Completed, $professional);
        $this->assertNotNull($appointment->fresh()->financialEntry);

        app(AppointmentService::class)->updateStatus($appointment, AppointmentStatus::Scheduled, $professional);

        $this->assertNull($appointment->fresh()->financialEntry);
    }

    public function test_completing_an_appointment_again_after_uncompleting_it_recreates_the_financial_entry(): void
    {
        $professional = User::factory()->create();
        $patient = Patient::factory()->create(['session_price' => 150]);
        $appointment = Appointment::factory()->create([
            'patient_id' => $patient->id,
            'professional_id' => $professional->id,
            'status' => AppointmentStatus::Scheduled,
        ]);

        app(AppointmentService::class)->updateStatus($appointment, AppointmentStatus::Completed, $professional);
        app(AppointmentService::class)->updateStatus($appointment, AppointmentStatus::Cancelled, $professional);
        app(AppointmentService::class)->updateStatus($appointment, AppointmentStatus::Completed, $professional);

        $this->assertSame(1, FinancialEntry::query()->where('appointment_id', $appointment->id)->count());
    }

    public function test_paginate_filters_by_period(): void
    {
        Appointment::factory()->create(['scheduled_at' => Carbon::now()->subDays(3)]);
        $upcoming = Appointment::factory()->create(['scheduled_at' => Carbon::now()->addDays(3)]);

        $result = $this->paginateWithFilters(['period' => 'upcoming']);

        $this->assertSame([$upcoming->id], collect($result->items())->pluck('id')->all());
    }

    public function test_paginate_filters_by_status(): void
    {
        Appointment::factory()->create(['status' => AppointmentStatus::Scheduled]);
        $completed = Appointment::factory()->create(['status' => AppointmentStatus::Completed]);

        $result = $this->paginateWithFilters(['status' => 'completed']);

        $this->assertSame([$completed->id], collect($result->items())->pluck('id')->all());
    }

    /**
     * @param  array<string, string>  $filters
     */
    private function paginateWithFilters(array $filters): LengthAwarePaginator
    {
        $request = Request::create('/appointments', 'GET', ['filter' => $filters]);
        $this->app->instance('request', $request);

        return app(AppointmentService::class)->paginate($request);
    }
}
