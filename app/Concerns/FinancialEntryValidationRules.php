<?php

namespace App\Concerns;

use App\Enums\FinancialCategory;
use App\Enums\FinancialEntryStatus;
use App\Enums\FinancialEntryType;
use App\Enums\PaymentMethod;
use App\Models\Patient;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Validation\Rule;

trait FinancialEntryValidationRules
{
    /**
     * @return array<string, array<int, ValidationRule|array<mixed>|string>>
     */
    protected function financialEntryRules(): array
    {
        return [
            'type' => ['required', Rule::enum(FinancialEntryType::class)],
            'category' => ['required', Rule::enum(FinancialCategory::class)],
            'description' => ['required', 'string', 'max:255'],
            'amount' => ['required', 'numeric', 'min:0.01', 'max:9999999.99'],
            'payment_method' => ['nullable', Rule::enum(PaymentMethod::class)],
            'status' => ['required', Rule::enum(FinancialEntryStatus::class)],
            'due_date' => ['nullable', 'date'],
            'paid_at' => ['nullable', 'date', 'required_if:status,'.FinancialEntryStatus::Paid->value],
            'patient_id' => [
                'nullable',
                Rule::exists(Patient::class, 'id')->where('created_by', auth()->id()),
            ],
            'notes' => ['nullable', 'string', 'max:2000'],
        ];
    }
}
