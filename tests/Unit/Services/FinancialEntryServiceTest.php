<?php

namespace Tests\Unit\Services;

use App\Enums\BillingType;
use App\Enums\FinancialCategory;
use App\Enums\FinancialEntryStatus;
use App\Enums\FinancialEntryType;
use App\Models\Appointment;
use App\Models\FinancialEntry;
use App\Models\Patient;
use App\Models\User;
use App\Services\FinancialEntryService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Tests\TestCase;

class FinancialEntryServiceTest extends TestCase
{
    use RefreshDatabase;

    public function test_create_for_completed_appointment_is_paid_immediately_for_private_patients(): void
    {
        Carbon::setTestNow('2026-05-10');

        $professional = User::factory()->create();
        $patient = Patient::factory()->create([
            'billing_type' => BillingType::Private,
            'session_price' => 250,
        ]);
        $appointment = Appointment::factory()->create([
            'patient_id' => $patient->id,
            'professional_id' => $professional->id,
        ]);

        $entry = (new FinancialEntryService)->createForCompletedAppointment($appointment, $professional);

        $this->assertSame(FinancialEntryType::Income, $entry->type);
        $this->assertSame(FinancialEntryStatus::Paid, $entry->status);
        $this->assertSame('250.00', $entry->amount);
        $this->assertTrue($entry->paid_at->isSameDay(Carbon::today()));
        $this->assertTrue($entry->due_date->isSameDay(Carbon::today()));
        $this->assertSame($patient->id, $entry->patient_id);
        $this->assertSame($appointment->id, $entry->appointment_id);

        Carbon::setTestNow();
    }

    public function test_create_for_completed_appointment_is_pending_for_insurance_patients(): void
    {
        Carbon::setTestNow('2026-05-10');

        $professional = User::factory()->create();
        $patient = Patient::factory()->insurance('Bradesco Saúde')->create([
            'session_price' => 180,
        ]);
        $appointment = Appointment::factory()->create([
            'patient_id' => $patient->id,
            'professional_id' => $professional->id,
        ]);

        $entry = (new FinancialEntryService)->createForCompletedAppointment($appointment, $professional);

        $this->assertSame(FinancialEntryStatus::Pending, $entry->status);
        $this->assertNull($entry->paid_at);
        $this->assertTrue($entry->due_date->isSameDay(Carbon::today()->addDays(90)));

        Carbon::setTestNow();
    }

    public function test_create_for_completed_appointment_is_idempotent(): void
    {
        $professional = User::factory()->create();
        $patient = Patient::factory()->create();
        $appointment = Appointment::factory()->create([
            'patient_id' => $patient->id,
            'professional_id' => $professional->id,
        ]);

        $service = new FinancialEntryService;
        $first = $service->createForCompletedAppointment($appointment, $professional);
        $second = $service->createForCompletedAppointment($appointment, $professional);

        $this->assertSame($first->id, $second->id);
        $this->assertSame(1, $appointment->refresh()->financialEntry()->count());
    }

    public function test_monthly_balance_only_counts_paid_entries_within_the_month(): void
    {
        Carbon::setTestNow('2026-05-15');

        $this->makeEntry(FinancialEntryType::Income, 500, FinancialEntryStatus::Paid, Carbon::parse('2026-05-01'));
        $this->makeEntry(FinancialEntryType::Expense, 200, FinancialEntryStatus::Paid, Carbon::parse('2026-05-05'));
        // Outside the month, and pending — neither should count.
        $this->makeEntry(FinancialEntryType::Income, 999, FinancialEntryStatus::Paid, Carbon::parse('2026-04-30'));
        $this->makeEntry(FinancialEntryType::Income, 999, FinancialEntryStatus::Pending, null);

        $balance = (new FinancialEntryService)->monthlyBalance();

        $this->assertSame('300.00', $balance);

        Carbon::setTestNow();
    }

    public function test_total_receivable_sums_pending_income_regardless_of_due_date(): void
    {
        $this->makeEntry(FinancialEntryType::Income, 300, FinancialEntryStatus::Pending, Carbon::today()->addDays(30));
        $this->makeEntry(FinancialEntryType::Income, 200, FinancialEntryStatus::Pending, Carbon::today()->subDays(30));
        // Paid income and pending expenses shouldn't count.
        $this->makeEntry(FinancialEntryType::Income, 999, FinancialEntryStatus::Paid, Carbon::today());
        $this->makeEntry(FinancialEntryType::Expense, 999, FinancialEntryStatus::Pending, Carbon::today());

        $total = (new FinancialEntryService)->totalReceivable();

        $this->assertSame('500.00', $total);
    }

    public function test_default_rate_is_the_share_of_pending_income_past_its_due_date(): void
    {
        $this->makeEntry(FinancialEntryType::Income, 300, FinancialEntryStatus::Pending, Carbon::today()->subDays(5));
        $this->makeEntry(FinancialEntryType::Income, 700, FinancialEntryStatus::Pending, Carbon::today()->addDays(5));

        $rate = (new FinancialEntryService)->defaultRate();

        $this->assertSame(30.0, $rate);
    }

    public function test_default_rate_is_zero_when_there_is_nothing_pending(): void
    {
        $rate = (new FinancialEntryService)->defaultRate();

        $this->assertSame(0.0, $rate);
    }

    private function makeEntry(
        FinancialEntryType $type,
        float $amount,
        FinancialEntryStatus $status,
        ?Carbon $date,
    ): FinancialEntry {
        return FinancialEntry::factory()->create([
            'type' => $type,
            'category' => FinancialCategory::Other,
            'amount' => $amount,
            'status' => $status,
            'due_date' => $date,
            'paid_at' => $status === FinancialEntryStatus::Paid ? $date : null,
        ]);
    }
}
