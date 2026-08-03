<?php

namespace App\Enums;

enum Role: string
{
    case Admin = 'admin';
    case Professional = 'profissional';
    case Receptionist = 'recepcionista';

    public function label(): string
    {
        return match ($this) {
            self::Admin => 'Administrador',
            self::Professional => 'Profissional',
            self::Receptionist => 'Recepcionista',
        };
    }
}
