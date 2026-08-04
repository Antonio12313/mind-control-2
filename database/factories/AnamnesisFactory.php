<?php

namespace Database\Factories;

use App\Enums\EducationLevel;
use App\Enums\MaritalStatus;
use App\Enums\RaceColor;
use App\Models\Anamnesis;
use App\Models\Patient;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Anamnesis>
 */
class AnamnesisFactory extends Factory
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
            'created_by' => User::factory(),
            'social_name' => null,
            'age' => fake()->numberBetween(18, 80),
            'gender' => fake()->randomElement(['Feminino', 'Masculino', 'Não-binário']),
            'education_level' => fake()->randomElement(EducationLevel::cases()),
            'occupation' => fake()->jobTitle(),
            'marital_status' => fake()->randomElement(MaritalStatus::cases()),
            'race_color' => fake()->randomElement(RaceColor::cases()),
            'family_composition' => [],
            'main_complaint' => fake()->sentence(),
            'had_previous_treatment' => false,
            'frequent_crying' => false,
            'sadness_or_loneliness_complaint' => false,
            'organized_thinking' => true,
            'coherent_language' => true,
            'suicide_risk' => false,
        ];
    }
}
