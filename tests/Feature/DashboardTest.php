<?php

namespace Tests\Feature;

use App\Models\Appointment;
use App\Models\Patient;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Tests\TestCase;

class DashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_are_redirected_to_the_login_page()
    {
        $response = $this->get(route('dashboard'));
        $response->assertRedirect(route('login'));
    }

    public function test_authenticated_users_can_visit_the_dashboard()
    {
        $user = User::factory()->create();
        $this->actingAs($user);

        $response = $this->get(route('dashboard'));
        $response->assertOk();
    }

    public function test_stats_and_todays_agenda_only_count_the_current_users_data()
    {
        $user = User::factory()->create();
        $other = User::factory()->create();

        Patient::factory()->create(['created_by' => $user->id]);
        Patient::factory()->count(2)->create(['created_by' => $other->id]);

        Appointment::factory()->create([
            'professional_id' => $user->id,
            'scheduled_at' => Carbon::today()->addHours(10),
        ]);
        Appointment::factory()->count(2)->create([
            'professional_id' => $other->id,
            'scheduled_at' => Carbon::today()->addHours(11),
        ]);

        $this->actingAs($user);

        $response = $this->get(route('dashboard'));

        $response->assertInertia(fn ($page) => $page
            ->where('stats.patients', 1)
            ->where('stats.appointmentsToday', 1)
            ->has('todayAppointments', 1)
        );
    }
}
