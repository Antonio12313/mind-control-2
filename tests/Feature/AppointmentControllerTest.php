<?php

namespace Tests\Feature;

use App\Enums\Role;
use App\Models\Appointment;
use App\Models\Patient;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Spatie\Permission\Models\Role as RoleModel;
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
        $this->actingAs(User::factory()->create());

        $patient = Patient::factory()->create();
        $professional = User::factory()->create();
        $professional->assignRole(RoleModel::findOrCreate(Role::Professional->value));

        $response = $this->post(route('appointments.store'), [
            'patient_id' => $patient->id,
            'professional_id' => $professional->id,
            'scheduled_at' => Carbon::parse('2026-02-01 09:00:00')->toDateTimeString(),
            'duration_minutes' => 45,
        ]);

        $response->assertRedirect(route('appointments.index'));

        $this->assertDatabaseHas('appointments', [
            'patient_id' => $patient->id,
            'professional_id' => $professional->id,
            'duration_minutes' => 45,
            'status' => 'scheduled',
        ]);
    }

    public function test_creating_an_overlapping_appointment_fails_validation(): void
    {
        $this->actingAs(User::factory()->create());

        $patient = Patient::factory()->create();
        $professional = User::factory()->create();

        Appointment::factory()->create([
            'professional_id' => $professional->id,
            'scheduled_at' => Carbon::parse('2026-02-01 09:00:00'),
            'duration_minutes' => 30,
        ]);

        $response = $this->post(route('appointments.store'), [
            'patient_id' => $patient->id,
            'professional_id' => $professional->id,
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
            'professional_id' => $appointment->professional_id,
            'scheduled_at' => $appointment->scheduled_at->toDateTimeString(),
            'duration_minutes' => $appointment->duration_minutes,
            'status' => 'completed',
        ]);

        $response->assertRedirect(route('appointments.index'));

        $this->assertDatabaseHas('appointments', [
            'id' => $appointment->id,
            'status' => 'completed',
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
}
