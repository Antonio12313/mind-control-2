<?php

namespace Tests\Feature;

use App\Models\Patient;
use App\Models\SessionCheckin;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SessionCheckinControllerTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_are_redirected_to_the_login_page(): void
    {
        $patient = Patient::factory()->create();

        $response = $this->post(route('patients.session-checkins.store', $patient), []);

        $response->assertRedirect(route('login'));
    }

    public function test_a_checkin_can_be_created(): void
    {
        $this->actingAs(User::factory()->create());

        $patient = Patient::factory()->create();

        $response = $this->post(route('patients.session-checkins.store', $patient), [
            'checkin_date' => '2026-08-01',
            'mood' => 'good',
            'arrival_mood' => 'anxious',
            'departure_mood' => 'good',
            'main_demand' => 'Ansiedade no trabalho',
        ]);

        $response->assertRedirect(route('patients.prontuario', $patient));

        $this->assertDatabaseHas('session_checkins', [
            'patient_id' => $patient->id,
            'main_demand' => 'Ansiedade no trabalho',
        ]);
    }

    public function test_main_demand_is_required(): void
    {
        $this->actingAs(User::factory()->create());

        $patient = Patient::factory()->create();

        $response = $this->post(route('patients.session-checkins.store', $patient), [
            'checkin_date' => '2026-08-01',
            'mood' => 'good',
            'arrival_mood' => 'good',
            'departure_mood' => 'good',
        ]);

        $response->assertSessionHasErrors('main_demand');
    }

    public function test_a_checkin_can_be_updated(): void
    {
        $this->actingAs(User::factory()->create());

        $patient = Patient::factory()->create();
        $checkin = SessionCheckin::factory()->create(['patient_id' => $patient->id]);

        $response = $this->put(route('patients.session-checkins.update', [$patient, $checkin]), [
            'checkin_date' => '2026-08-02',
            'mood' => 'sad',
            'arrival_mood' => 'sad',
            'departure_mood' => 'sad',
            'main_demand' => 'Atualizado',
        ]);

        $response->assertRedirect(route('patients.prontuario', $patient));

        $this->assertDatabaseHas('session_checkins', [
            'id' => $checkin->id,
            'main_demand' => 'Atualizado',
        ]);
    }

    public function test_a_checkin_can_be_deleted(): void
    {
        $this->actingAs(User::factory()->create());

        $patient = Patient::factory()->create();
        $checkin = SessionCheckin::factory()->create(['patient_id' => $patient->id]);

        $response = $this->delete(route('patients.session-checkins.destroy', [$patient, $checkin]));

        $response->assertRedirect(route('patients.prontuario', $patient));

        $this->assertDatabaseMissing('session_checkins', ['id' => $checkin->id]);
    }
}
