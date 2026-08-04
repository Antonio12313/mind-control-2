export type BillingType = 'private' | 'insurance';

export type Patient = {
    id: number;
    name: string;
    document: string | null;
    birth_date: string | null;
    phone: string | null;
    email: string | null;
    address: string | null;
    notes: string | null;
    billing_type: BillingType;
    insurance_name: string | null;
    session_price: string | null;
    anamnesis_exists?: boolean;
    next_appointment?: Appointment | null;
    created_at: string;
    updated_at: string;
};

export type AppointmentStatus =
    'scheduled' | 'completed' | 'cancelled' | 'no_show';

export type Appointment = {
    id: number;
    patient_id: number;
    professional_id: number;
    scheduled_at: string;
    duration_minutes: number;
    status: AppointmentStatus;
    notes: string | null;
    patient?: Patient;
    professional?: { id: number; name: string };
    created_at: string;
    updated_at: string;
};

export type FinancialEntryType = 'income' | 'expense';

export type FinancialEntryStatus = 'paid' | 'pending' | 'cancelled';

export type FinancialCategory =
    | 'consultation_fee'
    | 'rent'
    | 'clinical_supervision'
    | 'professional_board'
    | 'materials'
    | 'other';

export type PaymentMethod =
    'cash' | 'pix' | 'card' | 'bank_transfer' | 'boleto' | 'other';

export type FinancialEntry = {
    id: number;
    type: FinancialEntryType;
    category: FinancialCategory;
    description: string;
    amount: string;
    payment_method: PaymentMethod | null;
    status: FinancialEntryStatus;
    due_date: string | null;
    paid_at: string | null;
    patient_id: number | null;
    appointment_id: number | null;
    notes: string | null;
    patient?: Patient;
    created_at: string;
    updated_at: string;
};

export type FinancialKpis = {
    monthlyBalance: string;
    totalReceivable: string;
    defaultRate: number;
};

export type EducationLevel =
    | 'elementary_incomplete'
    | 'elementary_complete'
    | 'high_school_incomplete'
    | 'high_school_complete'
    | 'higher_education_incomplete'
    | 'higher_education_complete'
    | 'postgraduate';

export type MaritalStatus =
    'single' | 'married_or_partnered' | 'divorced' | 'widowed' | 'other';

export type RaceColor =
    'white' | 'black' | 'brown' | 'yellow' | 'indigenous' | 'prefer_not_to_say';

export type SessionMoodTag =
    | 'great'
    | 'good'
    | 'neutral'
    | 'anxious'
    | 'sad'
    | 'irritated'
    | 'tired'
    | 'agitated'
    | 'other';

export type FamilyMember = {
    name: string;
    age: number | null;
    relationship: string | null;
    occupation: string | null;
    in_psychological_treatment: boolean;
};

export type Anamnesis = {
    id: number;
    patient_id: number;
    social_name: string | null;
    age: number;
    gender: string | null;
    education_level: EducationLevel | null;
    occupation: string | null;
    marital_status: MaritalStatus | null;
    race_color: RaceColor | null;
    family_composition: FamilyMember[] | null;
    main_complaint: string | null;
    complaint_since: string | null;
    complaint_situations: string | null;
    support_network: string | null;
    had_previous_treatment: boolean;
    previous_treatment_duration: string | null;
    psychotherapy_expectations: string | null;
    life_goals: string | null;
    current_treatment_medication: string | null;
    alcohol_drug_use: string | null;
    frequent_crying: boolean;
    sadness_or_loneliness_complaint: boolean;
    organized_thinking: boolean;
    coherent_language: boolean;
    suicide_risk: boolean;
    perception_notes: string | null;
    created_at: string;
    updated_at: string;
};

export type SessionCheckin = {
    id: number;
    patient_id: number;
    appointment_id: number | null;
    checkin_date: string;
    mood: SessionMoodTag;
    arrival_mood: SessionMoodTag;
    departure_mood: SessionMoodTag;
    main_demand: string;
    feedback: string | null;
    created_at: string;
    updated_at: string;
};

export type Paginated<T> = {
    data: T[];
    links: { url: string | null; label: string; active: boolean }[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
};
