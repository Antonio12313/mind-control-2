<?php

namespace App\Enums;

enum MaritalStatus: string
{
    case Single = 'single';
    case MarriedOrPartnered = 'married_or_partnered';
    case Divorced = 'divorced';
    case Widowed = 'widowed';
    case Other = 'other';

    public function label(): string
    {
        return match ($this) {
            self::Single => 'Solteiro(a)',
            self::MarriedOrPartnered => 'Casado(a)/União estável',
            self::Divorced => 'Divorciado(a)',
            self::Widowed => 'Viúvo(a)',
            self::Other => 'Outro',
        };
    }
}
