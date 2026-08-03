<?php

namespace App\Http\Requests;

use App\Concerns\AppointmentValidationRules;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class UpdateAppointmentRequest extends FormRequest
{
    use AppointmentValidationRules;

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            ...$this->appointmentRules(),
            ...$this->appointmentStatusRules(),
        ];
    }
}
