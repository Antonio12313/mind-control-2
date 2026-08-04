<?php

namespace App\Enums;

enum EducationLevel: string
{
    case ElementaryIncomplete = 'elementary_incomplete';
    case ElementaryComplete = 'elementary_complete';
    case HighSchoolIncomplete = 'high_school_incomplete';
    case HighSchoolComplete = 'high_school_complete';
    case HigherEducationIncomplete = 'higher_education_incomplete';
    case HigherEducationComplete = 'higher_education_complete';
    case Postgraduate = 'postgraduate';

    public function label(): string
    {
        return match ($this) {
            self::ElementaryIncomplete => 'Fundamental incompleto',
            self::ElementaryComplete => 'Fundamental completo',
            self::HighSchoolIncomplete => 'Médio incompleto',
            self::HighSchoolComplete => 'Médio completo',
            self::HigherEducationIncomplete => 'Superior incompleto',
            self::HigherEducationComplete => 'Superior completo',
            self::Postgraduate => 'Pós-graduação',
        };
    }
}
