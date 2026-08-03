export type Patient = {
    id: number;
    name: string;
    document: string | null;
    birth_date: string | null;
    phone: string | null;
    email: string | null;
    address: string | null;
    notes: string | null;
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

export type Paginated<T> = {
    data: T[];
    links: { url: string | null; label: string; active: boolean }[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
};
