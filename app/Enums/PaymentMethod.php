<?php

namespace App\Enums;

enum PaymentMethod: string
{
    case Cash = 'cash';
    case Pix = 'pix';
    case Card = 'card';
    case BankTransfer = 'bank_transfer';
    case Boleto = 'boleto';
    case Other = 'other';

    public function label(): string
    {
        return match ($this) {
            self::Cash => 'Dinheiro',
            self::Pix => 'Pix',
            self::Card => 'Cartão',
            self::BankTransfer => 'Transferência',
            self::Boleto => 'Boleto',
            self::Other => 'Outro',
        };
    }
}
