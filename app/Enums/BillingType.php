<?php

namespace App\Enums;

enum BillingType: string
{
    case Private = 'private';
    case Insurance = 'insurance';

    public function label(): string
    {
        return match ($this) {
            self::Private => 'Particular',
            self::Insurance => 'Plano de saúde',
        };
    }
}
