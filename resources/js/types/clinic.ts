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

export type Paginated<T> = {
    data: T[];
    links: { url: string | null; label: string; active: boolean }[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
};
