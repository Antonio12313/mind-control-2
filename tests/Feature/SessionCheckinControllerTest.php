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
        $user = User::factory()->create();
        $this->actingAs($user);

        $patient = Patient::factory()->create(['created_by' => $user->id]);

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
        $user = User::factory()->create();
        $this->actingAs($user);

        $patient = Patient::factory()->create(['created_by' => $user->id]);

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
        $user = User::factory()->create();
        $this->actingAs($user);

        $patient = Patient::factory()->create(['created_by' => $user->id]);
        $checkin = SessionCheckin::factory()->create([
            'patient_id' => $patient->id,
            'created_by' => $user->id,
        ]);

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
        $user = User::factory()->create();
        $this->actingAs($user);

        $patient = Patient::factory()->create(['created_by' => $user->id]);
        $checkin = SessionCheckin::factory()->create([
            'patient_id' => $patient->id,
            'created_by' => $user->id,
        ]);

        $response = $this->delete(route('patients.session-checkins.destroy', [$patient, $checkin]));

        $response->assertRedirect(route('patients.prontuario', $patient));

        $this->assertDatabaseMissing('session_checkins', ['id' => $checkin->id]);
    }

    public function test_a_user_cannot_create_a_checkin_for_another_users_patient(): void
    {
        $this->actingAs(User::factory()->create());

        $patient = Patient::factory()->create();

        $response = $this->post(route('patients.session-checkins.store', $patient), [
            'checkin_date' => '2026-08-01',
            'mood' => 'good',
            'arrival_mood' => 'good',
            'departure_mood' => 'good',
            'main_demand' => 'Tentativa indevida',
        ]);

        $response->assertNotFound();
        $this->assertDatabaseCount('session_checkins', 0);
    }

    public function test_a_user_cannot_update_or_delete_another_users_checkin(): void
    {
        $this->actingAs(User::factory()->create());

        $patient = Patient::factory()->create();
        $checkin = SessionCheckin::factory()->create(['patient_id' => $patient->id]);

        $this->put(route('patients.session-checkins.update', [$patient, $checkin]), [
            'checkin_date' => '2026-08-02',
            'mood' => 'sad',
            'arrival_mood' => 'sad',
            'departure_mood' => 'sad',
            'main_demand' => 'Hijacked',
        ])->assertNotFound();

        $this->delete(route('patients.session-checkins.destroy', [$patient, $checkin]))->assertNotFound();

        $this->assertDatabaseHas('session_checkins', ['id' => $checkin->id]);
    }

    public function test_a_checkin_belonging_to_a_different_patient_cannot_be_updated_through_it(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user);

        $patientA = Patient::factory()->create(['created_by' => $user->id]);
        $patientB = Patient::factory()->create(['created_by' => $user->id]);
        $checkin = SessionCheckin::factory()->create([
            'patient_id' => $patientA->id,
            'created_by' => $user->id,
        ]);

        $response = $this->put(route('patients.session-checkins.update', [$patientB, $checkin]), [
            'checkin_date' => '2026-08-02',
            'mood' => 'sad',
            'arrival_mood' => 'sad',
            'departure_mood' => 'sad',
            'main_demand' => 'Trocado',
        ]);

        $response->assertNotFound();
        $this->assertDatabaseMissing('session_checkins', ['id' => $checkin->id, 'main_demand' => 'Trocado']);
    }
}
