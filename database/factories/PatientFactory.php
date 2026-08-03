<?php

namespace Database\Factories;

use App\Enums\BillingType;
use App\Models\Patient;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Patient>
 */
class PatientFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'created_by' => User::factory(),
            'name' => fake()->name(),
            'document' => fake()->unique()->numerify('###########'),
            'birth_date' => fake()->dateTimeBetween('-90 years', '-1 years')->format('Y-m-d'),
            'phone' => fake()->numerify('###########'),
            'email' => fake()->unique()->safeEmail(),
            'address' => fake()->address(),
            'notes' => null,
            'billing_type' => BillingType::Private,
            'insurance_name' => null,
            'session_price' => fake()->randomFloat(2, 100, 400),
        ];
    }

    public function insurance(?string $insuranceName = null): static
    {
        return $this->state(fn (array $attributes) => [
            'billing_type' => BillingType::Insurance,
            'insurance_name' => $insuranceName ?? fake()->company(),
        ]);
    }
}
