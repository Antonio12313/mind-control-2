<?php

namespace Tests\Unit;

use App\Models\FinancialEntry;
use App\Models\Patient;
use App\Models\SessionCheckin;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Date-only fields (as opposed to timestamps) must serialize as a plain
 * "Y-m-d", not the default ISO instant with a time and "Z" — otherwise
 * an <input type="date"> on the frontend can't bind the value, and
 * `new Date(value)` shifts by a day for timezones behind UTC. Regression
 * coverage for a bug caught during manual verification (see git history).
 */
class DateSerializationTest extends TestCase
{
    use RefreshDatabase;

    public function test_patient_birth_date_serializes_as_a_plain_date(): void
    {
        $patient = Patient::factory()->create(['birth_date' => '1990-05-12']);

        $this->assertSame('1990-05-12', $patient->toArray()['birth_date']);
    }

    public function test_financial_entry_dates_serialize_as_plain_dates(): void
    {
        $entry = FinancialEntry::factory()->create([
            'due_date' => '2026-08-01',
            'paid_at' => '2026-08-02',
        ]);

        $this->assertSame('2026-08-01', $entry->toArray()['due_date']);
        $this->assertSame('2026-08-02', $entry->toArray()['paid_at']);
    }

    public function test_session_checkin_date_serializes_as_a_plain_date(): void
    {
        $checkin = SessionCheckin::factory()->create(['checkin_date' => '2026-08-01']);

        $this->assertSame('2026-08-01', $checkin->toArray()['checkin_date']);
    }
}
