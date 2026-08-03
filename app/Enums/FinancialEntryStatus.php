<?php

namespace App\Enums;

enum FinancialEntryStatus: string
{
    case Paid = 'paid';
    case Pending = 'pending';
    case Cancelled = 'cancelled';

    public function label(): string
    {
        return match ($this) {
            self::Paid => 'Pago',
            self::Pending => 'Pendente',
            self::Cancelled => 'Cancelado',
        };
    }
}
