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

    public function test_a_user_only_sees_their_own_patients_in_the_index(): void
    {
        $user = User::factory()->create();
        $other = User::factory()->create();

        Patient::factory()->create(['name' => 'Mine', 'created_by' => $user->id]);
        Patient::factory()->create(['name' => 'Theirs', 'created_by' => $other->id]);

        $this->actingAs($user);

        $response = $this->get(route('patients.index'));

        $response->assertInertia(fn ($page) => $page
            ->has('patients.data', 1)
            ->where('patients.data.0.name', 'Mine')
        );
    }

    public function test_a_user_cannot_view_another_users_patient(): void
    {
        $this->actingAs(User::factory()->create());

        $patient = Patient::factory()->create();

        $this->get(route('patients.show', $patient))->assertNotFound();
        $this->get(route('patients.edit', $patient))->assertNotFound();
        $this->get(route('patients.prontuario', $patient))->assertNotFound();
    }

    public function test_a_user_cannot_update_another_users_patient(): void
    {
        $this->actingAs(User::factory()->create());

        $patient = Patient::factory()->create(['name' => 'Original']);

        $response = $this->put(route('patients.update', $patient), [
            'name' => 'Hijacked',
            'billing_type' => 'private',
        ]);

        $response->assertNotFound();
        $this->assertDatabaseHas('patients', ['id' => $patient->id, 'name' => 'Original']);
    }

    public function test_a_user_cannot_delete_another_users_patient(): void
    {
        $this->actingAs(User::factory()->create());

        $patient = Patient::factory()->create();

        $this->delete(route('patients.destroy', $patient))->assertNotFound();

        $this->assertDatabaseHas('patients', ['id' => $patient->id]);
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
        $user = User::factory()->create();
        $this->actingAs($user);

        $patient = Patient::factory()->create(['name' => 'Old Name', 'created_by' => $user->id]);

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
        $user = User::factory()->create();
        $this->actingAs($user);

        $patient = Patient::factory()->create(['created_by' => $user->id]);

        $response = $this->delete(route('patients.destroy', $patient));

        $response->assertRedirect(route('patients.index'));

        $this->assertDatabaseMissing('patients', ['id' => $patient->id]);
    }

    public function test_the_ficha_show_page_renders(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user);

        $patient = Patient::factory()->create(['created_by' => $user->id]);

        $response = $this->get(route('patients.show', $patient));

        $response->assertOk();
    }

    public function test_the_prontuario_tab_renders_with_no_anamnesis_or_checkins_yet(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user);

        $patient = Patient::factory()->create(['created_by' => $user->id]);

        $response = $this->get(route('patients.prontuario', $patient));

        $response->assertOk();
    }
}
