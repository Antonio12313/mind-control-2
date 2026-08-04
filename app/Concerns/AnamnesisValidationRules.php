<?php

namespace App\Concerns;

use App\Enums\EducationLevel;
use App\Enums\MaritalStatus;
use App\Enums\RaceColor;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Validation\Rule;

trait AnamnesisValidationRules
{
    /**
     * Only "idade" is required — everything else is filled in gradually
     * by the professional over time.
     *
     * @return array<string, array<int, ValidationRule|array<mixed>|string>>
     */
    protected function anamnesisRules(): array
    {
        return [
            'social_name' => ['nullable', 'string', 'max:255'],
            'age' => ['required', 'integer', 'min:0', 'max:120'],
            'gender' => ['nullable', 'string', 'max:255'],
            'education_level' => ['nullable', Rule::enum(EducationLevel::class)],
            'occupation' => ['nullable', 'string', 'max:255'],
            'marital_status' => ['nullable', Rule::enum(MaritalStatus::class)],
            'race_color' => ['nullable', Rule::enum(RaceColor::class)],

            'family_composition' => ['nullable', 'array'],
            'family_composition.*.name' => ['required', 'string', 'max:255'],
            'family_composition.*.age' => ['nullable', 'integer', 'min:0', 'max:120'],
            'family_composition.*.relationship' => ['nullable', 'string', 'max:255'],
            'family_composition.*.occupation' => ['nullable', 'string', 'max:255'],
            'family_composition.*.in_psychological_treatment' => ['nullable', 'boolean'],

            'main_complaint' => ['nullable', 'string', 'max:5000'],
            'complaint_since' => ['nullable', 'string', 'max:255'],
            'complaint_situations' => ['nullable', 'string', 'max:5000'],
            'support_network' => ['nullable', 'string', 'max:5000'],
            'had_previous_treatment' => ['nullable', 'boolean'],
            'previous_treatment_duration' => ['nullable', 'string', 'max:255'],
            'psychotherapy_expectations' => ['nullable', 'string', 'max:5000'],

            'life_goals' => ['nullable', 'string', 'max:5000'],

            'current_treatment_medication' => ['nullable', 'string', 'max:5000'],
            'alcohol_drug_use' => ['nullable', 'string', 'max:5000'],

            'frequent_crying' => ['nullable', 'boolean'],
            'sadness_or_loneliness_complaint' => ['nullable', 'boolean'],
            'organized_thinking' => ['nullable', 'boolean'],
            'coherent_language' => ['nullable', 'boolean'],
            'suicide_risk' => ['nullable', 'boolean'],
            'perception_notes' => ['nullable', 'string', 'max:5000'],
        ];
    }
}
