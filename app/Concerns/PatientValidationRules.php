<?php

namespace App\Concerns;

use App\Models\Patient;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Validation\Rule;

trait PatientValidationRules
{
    /**
     * Get the validation rules used to validate patients.
     *
     * @return array<string, array<int, ValidationRule|array<mixed>|string>>
     */
    protected function patientRules(?int $patientId = null): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'document' => [
                'nullable',
                'string',
                'max:20',
                $patientId === null
                    ? Rule::unique(Patient::class)
                    : Rule::unique(Patient::class)->ignore($patientId),
            ],
            'birth_date' => ['nullable', 'date', 'before:today'],
            'phone' => ['nullable', 'string', 'max:20'],
            'email' => ['nullable', 'email', 'max:255'],
            'address' => ['nullable', 'string', 'max:255'],
            'notes' => ['nullable', 'string', 'max:2000'],
        ];
    }
}
