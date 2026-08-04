<?php

namespace App\Enums;

/**
 * Matches the standard IBGE race/color categories used in Brazilian
 * demographic and health intake forms.
 */
enum RaceColor: string
{
    case White = 'white';
    case Black = 'black';
    case Brown = 'brown';
    case Yellow = 'yellow';
    case Indigenous = 'indigenous';
    case PreferNotToSay = 'prefer_not_to_say';

    public function label(): string
    {
        return match ($this) {
            self::White => 'Branca',
            self::Black => 'Preta',
            self::Brown => 'Parda',
            self::Yellow => 'Amarela',
            self::Indigenous => 'Indígena',
            self::PreferNotToSay => 'Prefere não informar',
        };
    }
}
