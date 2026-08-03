<?php

namespace Database\Factories;

use App\Enums\FinancialCategory;
use App\Enums\FinancialEntryStatus;
use App\Enums\FinancialEntryType;
use App\Enums\PaymentMethod;
use App\Models\FinancialEntry;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<FinancialEntry>
 */
class FinancialEntryFactory extends Factory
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
            'type' => FinancialEntryType::Expense,
            'category' => FinancialCategory::Materials,
            'description' => fake()->sentence(3),
            'amount' => fake()->randomFloat(2, 20, 500),
            'payment_method' => PaymentMethod::Pix,
            'status' => FinancialEntryStatus::Paid,
            'due_date' => fake()->dateTimeBetween('-30 days', '+30 days')->format('Y-m-d'),
            'paid_at' => fake()->dateTimeBetween('-30 days', 'now')->format('Y-m-d'),
            'notes' => null,
        ];
    }
}
