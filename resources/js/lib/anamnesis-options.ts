import type { EducationLevel, MaritalStatus, RaceColor } from '@/types/clinic';

export const EDUCATION_LEVELS: { value: EducationLevel; label: string }[] = [
    { value: 'elementary_incomplete', label: 'Fundamental incompleto' },
    { value: 'elementary_complete', label: 'Fundamental completo' },
    { value: 'high_school_incomplete', label: 'Médio incompleto' },
    { value: 'high_school_complete', label: 'Médio completo' },
    { value: 'higher_education_incomplete', label: 'Superior incompleto' },
    { value: 'higher_education_complete', label: 'Superior completo' },
    { value: 'postgraduate', label: 'Pós-graduação' },
];

export const MARITAL_STATUSES: { value: MaritalStatus; label: string }[] = [
    { value: 'single', label: 'Solteiro(a)' },
    { value: 'married_or_partnered', label: 'Casado(a)/União estável' },
    { value: 'divorced', label: 'Divorciado(a)' },
    { value: 'widowed', label: 'Viúvo(a)' },
    { value: 'other', label: 'Outro' },
];

export const RACE_COLORS: { value: RaceColor; label: string }[] = [
    { value: 'white', label: 'Branca' },
    { value: 'black', label: 'Preta' },
    { value: 'brown', label: 'Parda' },
    { value: 'yellow', label: 'Amarela' },
    { value: 'indigenous', label: 'Indígena' },
    { value: 'prefer_not_to_say', label: 'Prefere não informar' },
];
