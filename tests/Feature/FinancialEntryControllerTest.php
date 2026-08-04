<?php

namespace Tests\Feature;

use App\Models\FinancialEntry;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class FinancialEntryControllerTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_are_redirected_to_the_login_page(): void
    {
        $response = $this->get(route('financial-entries.index'));

        $response->assertRedirect(route('login'));
    }

    public function test_authenticated_users_can_list_entries(): void
    {
        $this->actingAs(User::factory()->create());

        FinancialEntry::factory()->count(3)->create();

        $response = $this->get(route('financial-entries.index'));

        $response->assertOk();
    }

    public function test_a_user_only_sees_their_own_entries_in_the_index(): void
    {
        $user = User::factory()->create();
        $other = User::factory()->create();

        $mine = FinancialEntry::factory()->create(['created_by' => $user->id]);
        FinancialEntry::factory()->create(['created_by' => $other->id]);

        $this->actingAs($user);

        $response = $this->get(route('financial-entries.index'));

        $response->assertInertia(fn (Assert $page) => $page
            ->has('entries.data', 1)
            ->where('entries.data.0.id', $mine->id)
        );
    }

    public function test_a_user_cannot_update_another_users_entry(): void
    {
        $this->actingAs(User::factory()->create());

        $entry = FinancialEntry::factory()->create(['status' => 'pending', 'paid_at' => null]);

        $response = $this->put(route('financial-entries.update', $entry), [
            'type' => $entry->type->value,
            'category' => $entry->category->value,
            'description' => $entry->description,
            'amount' => $entry->amount,
            'status' => 'paid',
            'paid_at' => '2026-08-05',
        ]);

        $response->assertNotFound();
        $this->assertDatabaseHas('financial_entries', ['id' => $entry->id, 'status' => 'pending']);
    }

    public function test_a_user_cannot_delete_another_users_entry(): void
    {
        $this->actingAs(User::factory()->create());

        $entry = FinancialEntry::factory()->create();

        $this->delete(route('financial-entries.destroy', $entry))->assertNotFound();

        $this->assertDatabaseHas('financial_entries', ['id' => $entry->id]);
    }

    public function test_an_expense_entry_can_be_created(): void
    {
        $this->actingAs(User::factory()->create());

        $response = $this->post(route('financial-entries.store'), [
            'type' => 'expense',
            'category' => 'rent',
            'description' => 'Aluguel do consultório - agosto',
            'amount' => 1500,
            'payment_method' => 'pix',
            'status' => 'paid',
            'paid_at' => '2026-08-05',
        ]);

        $response->assertRedirect(route('financial-entries.index'));

        $this->assertDatabaseHas('financial_entries', [
            'description' => 'Aluguel do consultório - agosto',
            'type' => 'expense',
            'category' => 'rent',
            'amount' => '1500.00',
        ]);
    }

    public function test_paid_status_requires_a_paid_at_date(): void
    {
        $this->actingAs(User::factory()->create());

        $response = $this->post(route('financial-entries.store'), [
            'type' => 'expense',
            'category' => 'materials',
            'description' => 'Material de escritório',
            'amount' => 50,
            'status' => 'paid',
        ]);

        $response->assertSessionHasErrors('paid_at');
    }

    public function test_an_entry_can_be_updated(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user);

        $entry = FinancialEntry::factory()->create([
            'status' => 'pending',
            'paid_at' => null,
            'created_by' => $user->id,
        ]);

        $response = $this->put(route('financial-entries.update', $entry), [
            'type' => $entry->type->value,
            'category' => $entry->category->value,
            'description' => $entry->description,
            'amount' => $entry->amount,
            'status' => 'paid',
            'paid_at' => '2026-08-05',
        ]);

        $response->assertRedirect(route('financial-entries.index'));

        $this->assertDatabaseHas('financial_entries', [
            'id' => $entry->id,
            'status' => 'paid',
        ]);
    }

    public function test_an_entry_can_be_deleted(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user);

        $entry = FinancialEntry::factory()->create(['created_by' => $user->id]);

        $response = $this->delete(route('financial-entries.destroy', $entry));

        $response->assertRedirect(route('financial-entries.index'));

        $this->assertDatabaseMissing('financial_entries', ['id' => $entry->id]);
    }

    public function test_entries_can_be_filtered_by_category(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user);

        FinancialEntry::factory()->create(['category' => 'rent', 'description' => 'Aluguel', 'created_by' => $user->id]);
        FinancialEntry::factory()->create(['category' => 'materials', 'description' => 'Materiais', 'created_by' => $user->id]);

        $response = $this->get(route('financial-entries.index', ['filter' => ['category' => 'rent']]));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->has('entries.data', 1)
            ->where('entries.data.0.category', 'rent')
        );
    }
}
