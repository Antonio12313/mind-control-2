<?php

namespace Tests\Unit\Services;

use App\Enums\SessionMoodTag;
use App\Models\Patient;
use App\Models\SessionCheckin;
use App\Models\User;
use App\Services\SessionCheckinService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SessionCheckinServiceTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_creates_a_checkin_for_the_patient(): void
    {
        $patient = Patient::factory()->create();
        $professional = User::factory()->create();

        $checkin = (new SessionCheckinService)->create($patient, [
            'checkin_date' => '2026-08-01',
            'mood' => SessionMoodTag::Good->value,
            'arrival_mood' => SessionMoodTag::Anxious->value,
            'departure_mood' => SessionMoodTag::Good->value,
            'main_demand' => 'Ansiedade no trabalho',
        ], $professional);

        $this->assertSame($patient->id, $checkin->patient_id);
        $this->assertSame($professional->id, $checkin->created_by);
        $this->assertSame(SessionMoodTag::Good, $checkin->mood);
    }

    public function test_it_updates_a_checkin(): void
    {
        $checkin = SessionCheckin::factory()->create(['main_demand' => 'Original']);

        (new SessionCheckinService)->update($checkin, ['main_demand' => 'Atualizado']);

        $this->assertSame('Atualizado', $checkin->fresh()->main_demand);
    }

    public function test_it_deletes_a_checkin(): void
    {
        $checkin = SessionCheckin::factory()->create();

        (new SessionCheckinService)->delete($checkin);

        $this->assertDatabaseMissing('session_checkins', ['id' => $checkin->id]);
    }
}
