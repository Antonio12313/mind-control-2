import type { AppointmentStatus } from '@/types/clinic';

export const APPOINTMENT_STATUSES: {
    value: AppointmentStatus;
    label: string;
}[] = [
    { value: 'scheduled', label: 'Agendado' },
    { value: 'completed', label: 'Concluído' },
    { value: 'cancelled', label: 'Cancelado' },
    { value: 'no_show', label: 'Faltou' },
];

export const STATUS_LABELS: Record<AppointmentStatus, string> = {
    scheduled: 'Agendado',
    completed: 'Concluído',
    cancelled: 'Cancelado',
    no_show: 'Faltou',
};

export const STATUS_VARIANTS: Record<
    AppointmentStatus,
    'default' | 'secondary' | 'destructive' | 'outline'
> = {
    scheduled: 'default',
    completed: 'secondary',
    cancelled: 'destructive',
    no_show: 'outline',
};
