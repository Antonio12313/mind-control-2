<?php

namespace App\Services;

use App\Enums\BillingType;
use App\Enums\FinancialCategory;
use App\Enums\FinancialEntryStatus;
use App\Enums\FinancialEntryType;
use App\Models\Appointment;
use App\Models\FinancialEntry;
use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Spatie\QueryBuilder\AllowedFilter;
use Spatie\QueryBuilder\QueryBuilder;

class FinancialEntryService
{
    /**
     * A health-insurance plan typically takes this long to pay out after a
     * session, when nothing more specific is known.
     */
    private const DEFAULT_INSURANCE_PAYMENT_DAYS = 90;

    /**
     * @return LengthAwarePaginator<int, FinancialEntry>
     */
    public function paginate(Request $request): LengthAwarePaginator
    {
        return QueryBuilder::for(FinancialEntry::class)
            ->allowedFilters(
                AllowedFilter::exact('type'),
                AllowedFilter::exact('category'),
                AllowedFilter::exact('payment_method'),
                AllowedFilter::exact('status'),
                AllowedFilter::exact('patient_id'),
            )
            ->allowedSorts('due_date', 'created_at')
            ->defaultSort('-due_date')
            ->with('patient')
            ->paginate(15)
            ->withQueryString();
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data, User $creator): FinancialEntry
    {
        $entry = new FinancialEntry($data);
        $entry->created_by = $creator->id;
        $entry->save();

        return $entry;
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(FinancialEntry $entry, array $data): FinancialEntry
    {
        $entry->update($data);

        return $entry;
    }

    public function delete(FinancialEntry $entry): void
    {
        $entry->delete();
    }

    /**
     * Generates the income entry for a completed appointment. Private
     * patients are assumed paid on the spot; health-insurance patients are
     * booked as pending, since plans routinely take months to pay out.
     * Idempotent: does nothing if the appointment already has an entry.
     */
    public function createForCompletedAppointment(Appointment $appointment, User $creator): FinancialEntry
    {
        // Query fresh rather than the `financialEntry` relation property:
        // callers may reuse the same in-memory Appointment instance across
        // calls, and a cached "no relation yet" result would let a second
        // call slip past this guard and insert a duplicate.
        $existing = $appointment->financialEntry()->first();

        if ($existing !== null) {
            return $existing;
        }

        $patient = $appointment->patient;
        $isInsurance = $patient->billing_type === BillingType::Insurance;

        $entry = new FinancialEntry([
            'type' => FinancialEntryType::Income,
            'category' => FinancialCategory::ConsultationFee,
            'description' => __('Consulta com :patient em :date', [
                'patient' => $patient->name,
                'date' => $appointment->scheduled_at->format('d/m/Y'),
            ]),
            'amount' => $patient->session_price ?? 0,
            'status' => $isInsurance ? FinancialEntryStatus::Pending : FinancialEntryStatus::Paid,
            'due_date' => $isInsurance
                ? Carbon::today()->addDays(self::DEFAULT_INSURANCE_PAYMENT_DAYS)
                : Carbon::today(),
            'paid_at' => $isInsurance ? null : Carbon::today(),
        ]);
        $entry->patient_id = $patient->id;
        $entry->appointment_id = $appointment->id;
        $entry->created_by = $creator->id;
        $entry->save();

        return $entry;
    }

    /**
     * Removes the appointment's auto-generated income entry, if any —
     * mirrors createForCompletedAppointment so moving an appointment away
     * from "completed" retracts the entry it produced instead of leaving
     * it orphaned.
     */
    public function deleteForAppointment(Appointment $appointment): void
    {
        $appointment->financialEntry()->delete();
    }

    /**
     * Realized cash flow for the month: paid income minus paid expenses.
     * Doesn't include pending entries — those aren't money in hand yet.
     */
    public function monthlyBalance(?Carbon $month = null): string
    {
        $month ??= Carbon::today();

        $paidIncome = FinancialEntry::query()
            ->where('type', FinancialEntryType::Income)
            ->where('status', FinancialEntryStatus::Paid)
            ->whereBetween('paid_at', [$month->clone()->startOfMonth(), $month->clone()->endOfMonth()])
            ->sum('amount');

        $paidExpenses = FinancialEntry::query()
            ->where('type', FinancialEntryType::Expense)
            ->where('status', FinancialEntryStatus::Paid)
            ->whereBetween('paid_at', [$month->clone()->startOfMonth(), $month->clone()->endOfMonth()])
            ->sum('amount');

        return bcsub((string) $paidIncome, (string) $paidExpenses, 2);
    }

    /**
     * Total income still owed to you (health-insurance payouts, unpaid
     * invoices), regardless of when it's due.
     */
    public function totalReceivable(): string
    {
        $total = FinancialEntry::query()
            ->where('type', FinancialEntryType::Income)
            ->where('status', FinancialEntryStatus::Pending)
            ->sum('amount');

        return number_format((float) $total, 2, '.', '');
    }

    /**
     * Share of pending income that's already past its due date — the
     * portion of what you're owed that's actually late.
     */
    public function defaultRate(): float
    {
        $totalPending = (float) FinancialEntry::query()
            ->where('type', FinancialEntryType::Income)
            ->where('status', FinancialEntryStatus::Pending)
            ->sum('amount');

        if ($totalPending <= 0) {
            return 0.0;
        }

        $overduePending = (float) FinancialEntry::query()
            ->where('type', FinancialEntryType::Income)
            ->where('status', FinancialEntryStatus::Pending)
            ->where('due_date', '<', Carbon::today())
            ->sum('amount');

        return round($overduePending / $totalPending * 100, 1);
    }
}
