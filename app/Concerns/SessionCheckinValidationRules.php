<?php

namespace App\Concerns;

use App\Enums\SessionMoodTag;
use App\Models\Appointment;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Validation\Rule;

trait SessionCheckinValidationRules
{
    /**
     * @return array<string, array<int, ValidationRule|array<mixed>|string>>
     */
    protected function sessionCheckinRules(): array
    {
        return [
            'appointment_id' => [
                'nullable',
                Rule::exists(Appointment::class, 'id')->where('professional_id', auth()->id()),
            ],
            'checkin_date' => ['required', 'date'],
            'mood' => ['required', Rule::enum(SessionMoodTag::class)],
            'arrival_mood' => ['required', Rule::enum(SessionMoodTag::class)],
            'departure_mood' => ['required', Rule::enum(SessionMoodTag::class)],
            'main_demand' => ['required', 'string', 'max:255'],
            'feedback' => ['nullable', 'string', 'max:2000'],
        ];
    }
}
