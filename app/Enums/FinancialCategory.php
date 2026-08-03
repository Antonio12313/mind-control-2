<?php

namespace App\Enums;

enum FinancialCategory: string
{
    case ConsultationFee = 'consultation_fee';
    case Rent = 'rent';
    case ClinicalSupervision = 'clinical_supervision';
    case ProfessionalBoard = 'professional_board';
    case Materials = 'materials';
    case Other = 'other';

    public function label(): string
    {
        return match ($this) {
            self::ConsultationFee => 'Consulta',
            self::Rent => 'Aluguel do consultório',
            self::ClinicalSupervision => 'Supervisão clínica',
            self::ProfessionalBoard => 'Anuidade de conselho profissional',
            self::Materials => 'Materiais',
            self::Other => 'Outro',
        };
    }
}
