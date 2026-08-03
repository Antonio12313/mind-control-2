import { Head, Link } from '@inertiajs/react';
import { Calendar, CheckCircle2, Users } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { dashboard } from '@/routes';
import { index as appointmentsIndex } from '@/routes/appointments';
import { index as patientsIndex } from '@/routes/patients';
import type { Appointment } from '@/types/clinic';

const STATUS_LABELS: Record<Appointment['status'], string> = {
    scheduled: 'Agendado',
    completed: 'Concluído',
    cancelled: 'Cancelado',
    no_show: 'Faltou',
};

type Props = {
    stats: {
        patients: number;
        appointmentsToday: number;
        appointmentsCompletedToday: number;
    };
    todayAppointments: Appointment[];
};

export default function Dashboard({ stats, todayAppointments }: Props) {
    return (
        <>
            <Head title="Dashboard" />
            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="grid auto-rows-min gap-4 md:grid-cols-3">
                    <Link
                        href={patientsIndex()}
                        className="flex items-center gap-4 rounded-xl border border-sidebar-border/70 p-4 transition-colors hover:bg-accent/50 dark:border-sidebar-border"
                    >
                        <Users className="size-8 text-primary" />
                        <div>
                            <p className="text-2xl font-semibold">
                                {stats.patients}
                            </p>
                            <p className="text-sm text-muted-foreground">
                                Pacientes cadastrados
                            </p>
                        </div>
                    </Link>

                    <Link
                        href={appointmentsIndex()}
                        className="flex items-center gap-4 rounded-xl border border-sidebar-border/70 p-4 transition-colors hover:bg-accent/50 dark:border-sidebar-border"
                    >
                        <Calendar className="size-8 text-primary" />
                        <div>
                            <p className="text-2xl font-semibold">
                                {stats.appointmentsToday}
                            </p>
                            <p className="text-sm text-muted-foreground">
                                Agendamentos hoje
                            </p>
                        </div>
                    </Link>

                    <div className="flex items-center gap-4 rounded-xl border border-sidebar-border/70 p-4 dark:border-sidebar-border">
                        <CheckCircle2 className="size-8 text-primary" />
                        <div>
                            <p className="text-2xl font-semibold">
                                {stats.appointmentsCompletedToday}
                            </p>
                            <p className="text-sm text-muted-foreground">
                                Consultas concluídas hoje
                            </p>
                        </div>
                    </div>
                </div>

                <div className="flex-1 overflow-hidden rounded-xl border border-sidebar-border/70 dark:border-sidebar-border">
                    <div className="border-b border-sidebar-border/70 px-4 py-3 dark:border-sidebar-border">
                        <h2 className="font-medium">Agenda de hoje</h2>
                    </div>

                    <ul className="divide-y divide-border">
                        {todayAppointments.map((appointment) => (
                            <li
                                key={appointment.id}
                                className="flex items-center justify-between gap-4 px-4 py-3"
                            >
                                <div>
                                    <p className="font-medium">
                                        {appointment.patient?.name}
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        {new Date(
                                            appointment.scheduled_at,
                                        ).toLocaleTimeString('pt-BR', {
                                            hour: '2-digit',
                                            minute: '2-digit',
                                        })}{' '}
                                        · {appointment.professional?.name}
                                    </p>
                                </div>
                                <Badge variant="secondary">
                                    {STATUS_LABELS[appointment.status]}
                                </Badge>
                            </li>
                        ))}

                        {todayAppointments.length === 0 && (
                            <li className="px-4 py-8 text-center text-sm text-muted-foreground">
                                Nenhum agendamento para hoje.
                            </li>
                        )}
                    </ul>
                </div>
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: dashboard(),
        },
    ],
};
