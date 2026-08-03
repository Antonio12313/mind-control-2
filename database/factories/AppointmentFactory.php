<?php

namespace Database\Factories;

use App\Enums\AppointmentStatus;
use App\Models\Appointment;
use App\Models\Patient;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Appointment>
 */
class AppointmentFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'patient_id' => Patient::factory(),
            'professional_id' => User::factory(),
            'created_by' => User::factory(),
            'scheduled_at' => fake()->dateTimeBetween('now', '+30 days'),
            'duration_minutes' => 30,
            'status' => AppointmentStatus::Scheduled,
            'notes' => null,
        ];
    }
}
