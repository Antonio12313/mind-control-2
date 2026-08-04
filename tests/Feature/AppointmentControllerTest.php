<?php

namespace Tests\Feature;

use App\Models\Appointment;
use App\Models\Patient;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Tests\TestCase;

class AppointmentControllerTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_are_redirected_to_the_login_page(): void
    {
        $response = $this->get(route('appointments.index'));

        $response->assertRedirect(route('login'));
    }

    public function test_authenticated_users_can_list_appointments(): void
    {
        $this->actingAs(User::factory()->create());

        Appointment::factory()->count(2)->create();

        $response = $this->get(route('appointments.index'));

        $response->assertOk();
    }

    public function test_an_appointment_can_be_created(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user);

        $patient = Patient::factory()->create();

        $response = $this->post(route('appointments.store'), [
            'patient_id' => $patient->id,
            'scheduled_at' => Carbon::parse('2026-02-01 09:00:00')->toDateTimeString(),
            'duration_minutes' => 45,
        ]);

        $response->assertRedirect(route('appointments.index'));

        $this->assertDatabaseHas('appointments', [
            'patient_id' => $patient->id,
            'professional_id' => $user->id,
            'created_by' => $user->id,
            'duration_minutes' => 45,
            'status' => 'scheduled',
        ]);
    }

    public function test_creating_an_overlapping_appointment_fails_validation(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user);

        $patient = Patient::factory()->create();

        Appointment::factory()->create([
            'professional_id' => $user->id,
            'scheduled_at' => Carbon::parse('2026-02-01 09:00:00'),
            'duration_minutes' => 30,
        ]);

        $response = $this->post(route('appointments.store'), [
            'patient_id' => $patient->id,
            'scheduled_at' => Carbon::parse('2026-02-01 09:15:00')->toDateTimeString(),
            'duration_minutes' => 30,
        ]);

        $response->assertSessionHasErrors('scheduled_at');
    }

    public function test_an_appointment_can_be_updated(): void
    {
        $this->actingAs(User::factory()->create());

        $appointment = Appointment::factory()->create();

        $response = $this->put(route('appointments.update', $appointment), [
            'patient_id' => $appointment->patient_id,
            'scheduled_at' => $appointment->scheduled_at->toDateTimeString(),
            'duration_minutes' => $appointment->duration_minutes,
            'status' => 'completed',
        ]);

        $response->assertRedirect(route('appointments.index'));

        $this->assertDatabaseHas('appointments', [
            'id' => $appointment->id,
            'status' => 'completed',
            'professional_id' => $appointment->professional_id,
        ]);
    }

    public function test_an_appointment_can_be_deleted(): void
    {
        $this->actingAs(User::factory()->create());

        $appointment = Appointment::factory()->create();

        $response = $this->delete(route('appointments.destroy', $appointment));

        $response->assertRedirect(route('appointments.index'));

        $this->assertDatabaseMissing('appointments', ['id' => $appointment->id]);
    }

    public function test_an_appointment_status_can_be_updated_without_touching_the_rest_of_the_form(): void
    {
        $this->actingAs(User::factory()->create());

        $appointment = Appointment::factory()->create(['status' => 'scheduled']);

        $response = $this->patch(route('appointments.update-status', $appointment), [
            'status' => 'no_show',
        ]);

        $response->assertRedirect();

        $this->assertDatabaseHas('appointments', [
            'id' => $appointment->id,
            'status' => 'no_show',
        ]);
    }

    public function test_marking_an_appointment_status_completed_generates_its_financial_entry(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user);

        $patient = Patient::factory()->create(['session_price' => 220]);
        $appointment = Appointment::factory()->create([
            'patient_id' => $patient->id,
            'professional_id' => $user->id,
            'status' => 'scheduled',
        ]);

        $this->patch(route('appointments.update-status', $appointment), [
            'status' => 'completed',
        ]);

        $this->assertDatabaseHas('financial_entries', [
            'appointment_id' => $appointment->id,
            'status' => 'paid',
            'amount' => '220.00',
        ]);
    }
}
