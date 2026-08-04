<?php

namespace Database\Factories;

use App\Enums\SessionMoodTag;
use App\Models\Patient;
use App\Models\SessionCheckin;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<SessionCheckin>
 */
class SessionCheckinFactory extends Factory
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
            'appointment_id' => null,
            'checkin_date' => fake()->dateTimeBetween('-30 days', 'now')->format('Y-m-d'),
            'mood' => fake()->randomElement(SessionMoodTag::cases()),
            'arrival_mood' => fake()->randomElement(SessionMoodTag::cases()),
            'departure_mood' => fake()->randomElement(SessionMoodTag::cases()),
            'main_demand' => fake()->sentence(6),
            'feedback' => null,
            'created_by' => User::factory(),
        ];
    }
}
