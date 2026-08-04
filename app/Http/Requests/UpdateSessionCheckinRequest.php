<?php

namespace App\Http\Requests;

use App\Concerns\SessionCheckinValidationRules;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class UpdateSessionCheckinRequest extends FormRequest
{
    use SessionCheckinValidationRules;

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return $this->sessionCheckinRules();
    }
}
