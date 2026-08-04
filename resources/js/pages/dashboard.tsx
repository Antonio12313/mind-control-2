import { Head, Link } from '@inertiajs/react';
import { Calendar, CheckCircle2, Users } from 'lucide-react';
import { AppointmentStatusMenu } from '@/components/appointment-status-menu';
import { dashboard } from '@/routes';
import { index as appointmentsIndex } from '@/routes/appointments';
import { index as patientsIndex } from '@/routes/patients';
import type { Appointment } from '@/types/clinic';

type Props = {
    stats: {
        patients: number;
        appointmentsToday: number;
        appointmentsCompletedToday: number;
    };
    todayAppointments: Appointment[];
};

function initials(name: string): string {
    return name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0])
        .join('')
        .toUpperCase();
}

function formatTime(iso: string): string {
    return new Date(iso).toLocaleTimeString('pt-BR', {
        hour: '2-digit',
        minute: '2-digit',
    });
}

function TodayAgenda({ appointments }: { appointments: Appointment[] }) {
    const total = appointments.length;
    const completed = appointments.filter(
        (appointment) => appointment.status === 'completed',
    ).length;
    const now = new Date();
    const next = appointments.find(
        (appointment) =>
            appointment.status === 'scheduled' &&
            new Date(appointment.scheduled_at) >= now,
    );
    const rest = appointments.filter(
        (appointment) => appointment.id !== next?.id,
    );

    return (
        <div className="rounded-xl border border-sidebar-border/70 dark:border-sidebar-border">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sidebar-border/70 px-4 py-3 dark:border-sidebar-border">
                <h2 className="font-medium">Agenda de hoje</h2>
                {total > 0 && (
                    <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground">
                            {completed} de {total} concluídas
                        </span>
                        <div className="h-1.5 w-20 overflow-hidden rounded-full bg-muted">
                            <div
                                className="h-full rounded-full bg-primary transition-all"
                                style={{
                                    width: `${(completed / total) * 100}%`,
                                }}
                            />
                        </div>
                    </div>
                )}
            </div>

            {next && (
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sidebar-border/70 bg-primary/5 px-4 py-3 dark:border-sidebar-border">
                    <div className="flex min-w-0 items-center gap-3">
                        <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                            {initials(next.patient?.name ?? '?')}
                        </div>
                        <div className="min-w-0">
                            <p className="text-xs font-medium text-primary">
                                Próximo atendimento ·{' '}
                                {formatTime(next.scheduled_at)}
                            </p>
                            <p className="truncate font-medium">
                                {next.patient?.name}
                            </p>
                        </div>
                    </div>
                    <AppointmentStatusMenu
                        appointmentId={next.id}
                        status={next.status}
                    />
                </div>
            )}

            <ul className="divide-y divide-border">
                {rest.map((appointment) => (
                    <li
                        key={appointment.id}
                        className="flex items-center justify-between gap-3 px-4 py-2.5"
                    >
                        <div className="flex min-w-0 items-center gap-3">
                            <span className="w-12 shrink-0 text-sm text-muted-foreground tabular-nums">
                                {formatTime(appointment.scheduled_at)}
                            </span>
                            <span className="truncate text-sm font-medium">
                                {appointment.patient?.name}
                            </span>
                        </div>
                        <AppointmentStatusMenu
                            appointmentId={appointment.id}
                            status={appointment.status}
                        />
                    </li>
                ))}

                {appointments.length === 0 && (
                    <li className="px-4 py-8 text-center text-sm text-muted-foreground">
                        Nenhum agendamento para hoje.
                    </li>
                )}
            </ul>
        </div>
    );
}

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

                <TodayAgenda appointments={todayAppointments} />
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
