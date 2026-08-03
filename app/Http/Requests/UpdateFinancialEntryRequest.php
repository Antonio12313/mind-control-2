<?php

namespace App\Http\Requests;

use App\Concerns\FinancialEntryValidationRules;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class UpdateFinancialEntryRequest extends FormRequest
{
    use FinancialEntryValidationRules;

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return $this->financialEntryRules();
    }
}
