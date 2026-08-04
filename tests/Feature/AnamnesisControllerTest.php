<?php

namespace Tests\Feature;

use App\Models\Patient;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AnamnesisControllerTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_are_redirected_to_the_login_page(): void
    {
        $patient = Patient::factory()->create();

        $response = $this->get(route('patients.anamnesis.edit', $patient));

        $response->assertRedirect(route('login'));
    }

    public function test_the_edit_page_renders_for_a_patient_without_an_anamnesis_yet(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user);

        $patient = Patient::factory()->create(['created_by' => $user->id]);

        $response = $this->get(route('patients.anamnesis.edit', $patient));

        $response->assertOk();
    }

    public function test_age_is_required_to_save_an_anamnesis(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user);

        $patient = Patient::factory()->create(['created_by' => $user->id]);

        $response = $this->put(route('patients.anamnesis.update', $patient), []);

        $response->assertSessionHasErrors('age');
    }

    public function test_an_anamnesis_can_be_created_and_then_updated(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user);

        $patient = Patient::factory()->create(['created_by' => $user->id]);

        $this->put(route('patients.anamnesis.update', $patient), [
            'age' => 28,
            'suicide_risk' => true,
        ]);

        $this->assertDatabaseHas('anamneses', [
            'patient_id' => $patient->id,
            'age' => 28,
            'suicide_risk' => true,
        ]);

        $response = $this->put(route('patients.anamnesis.update', $patient), [
            'age' => 29,
        ]);

        $response->assertRedirect(route('patients.prontuario', $patient));

        $this->assertDatabaseCount('anamneses', 1);
        $this->assertDatabaseHas('anamneses', [
            'patient_id' => $patient->id,
            'age' => 29,
        ]);
    }

    public function test_a_user_cannot_view_or_edit_another_users_patient_anamnesis(): void
    {
        $this->actingAs(User::factory()->create());

        $patient = Patient::factory()->create();

        $this->get(route('patients.anamnesis.edit', $patient))->assertNotFound();
        $this->put(route('patients.anamnesis.update', $patient), ['age' => 30])->assertNotFound();
        $this->assertDatabaseCount('anamneses', 0);
    }

    public function test_family_composition_members_require_a_name(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user);

        $patient = Patient::factory()->create(['created_by' => $user->id]);

        $response = $this->put(route('patients.anamnesis.update', $patient), [
            'age' => 30,
            'family_composition' => [
                ['name' => '', 'age' => 10],
            ],
        ]);

        $response->assertSessionHasErrors('family_composition.0.name');
    }
}
