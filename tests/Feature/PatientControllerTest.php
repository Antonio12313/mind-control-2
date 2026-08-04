<?php

namespace Tests\Feature;

use App\Models\Patient;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PatientControllerTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_are_redirected_to_the_login_page(): void
    {
        $response = $this->get(route('patients.index'));

        $response->assertRedirect(route('login'));
    }

    public function test_authenticated_users_can_list_patients(): void
    {
        $this->actingAs(User::factory()->create());

        Patient::factory()->count(3)->create();

        $response = $this->get(route('patients.index'));

        $response->assertOk();
    }

    public function test_a_patient_can_be_created(): void
    {
        $this->actingAs(User::factory()->create());

        $response = $this->post(route('patients.store'), [
            'name' => 'Maria Silva',
            'document' => '123.456.789-00',
            'phone' => '(11) 91234-5678',
            'email' => 'maria@example.com',
            'billing_type' => 'private',
        ]);

        $response->assertRedirect(route('patients.index'));

        $this->assertDatabaseHas('patients', [
            'name' => 'Maria Silva',
            'document' => '12345678900',
        ]);
    }

    public function test_creating_a_patient_requires_a_name(): void
    {
        $this->actingAs(User::factory()->create());

        $response = $this->post(route('patients.store'), [
            'name' => '',
        ]);

        $response->assertSessionHasErrors('name');
    }

    public function test_a_patient_can_be_updated(): void
    {
        $this->actingAs(User::factory()->create());

        $patient = Patient::factory()->create(['name' => 'Old Name']);

        $response = $this->put(route('patients.update', $patient), [
            'name' => 'New Name',
            'billing_type' => 'private',
        ]);

        $response->assertRedirect(route('patients.index'));

        $this->assertDatabaseHas('patients', [
            'id' => $patient->id,
            'name' => 'New Name',
        ]);
    }

    public function test_a_patient_can_be_deleted(): void
    {
        $this->actingAs(User::factory()->create());

        $patient = Patient::factory()->create();

        $response = $this->delete(route('patients.destroy', $patient));

        $response->assertRedirect(route('patients.index'));

        $this->assertDatabaseMissing('patients', ['id' => $patient->id]);
    }

    public function test_the_ficha_show_page_renders(): void
    {
        $this->actingAs(User::factory()->create());

        $patient = Patient::factory()->create();

        $response = $this->get(route('patients.show', $patient));

        $response->assertOk();
    }

    public function test_the_prontuario_tab_renders_with_no_anamnesis_or_checkins_yet(): void
    {
        $this->actingAs(User::factory()->create());

        $patient = Patient::factory()->create();

        $response = $this->get(route('patients.prontuario', $patient));

        $response->assertOk();
    }
}
