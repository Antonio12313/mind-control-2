import { Head, Link, router } from '@inertiajs/react';
import { Clock, Phone, Plus, StickyNote } from 'lucide-react';
import AppointmentController from '@/actions/App/Http/Controllers/AppointmentController';
import { AppointmentStatusMenu } from '@/components/appointment-status-menu';
import Heading from '@/components/heading';
import { Pagination } from '@/components/pagination';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { APPOINTMENT_STATUSES } from '@/lib/appointment-status';
import {
    create,
    edit,
    index as appointmentsIndex,
} from '@/routes/appointments';
import { show as showPatient } from '@/routes/patients';
import type { Appointment, AppointmentStatus, Paginated } from '@/types/clinic';

type Period = 'today' | 'upcoming' | 'past';

type Filters = {
    status?: AppointmentStatus | null;
    period?: Period | null;
};

const PERIOD_LABELS: Record<Period, string> = {
    today: 'Hoje',
    upcoming: 'Próximas',
    past: 'Passadas',
};

function relativeDayLabel(iso: string): string {
    const target = new Date(iso);
    const targetDay = new Date(target);
    targetDay.setHours(0, 0, 0, 0);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const diffDays = Math.round(
        (targetDay.getTime() - today.getTime()) / 86_400_000,
    );

    if (diffDays === 0) {
        return 'Hoje';
    }

    if (diffDays === 1) {
        return 'Amanhã';
    }

    if (diffDays === -1) {
        return 'Ontem';
    }

    return target.toLocaleDateString('pt-BR', {
        weekday: 'short',
        day: '2-digit',
        month: '2-digit',
    });
}

function DeleteAppointmentDialog({
    appointment,
}: {
    appointment: Appointment;
}) {
    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button
                    variant="ghost"
                    size="sm"
                    className="text-destructive hover:text-destructive"
                >
                    Excluir
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogTitle>Excluir agendamento?</DialogTitle>
                <DialogDescription>
                    Esta ação não pode ser desfeita.
                </DialogDescription>
                <DialogFooter className="gap-2">
                    <DialogClose asChild>
                        <Button variant="secondary">Cancelar</Button>
                    </DialogClose>
                    <Button
                        variant="destructive"
                        onClick={() =>
                            router.delete(
                                AppointmentController.destroy(appointment.id)
                                    .url,
                            )
                        }
                    >
                        Excluir
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

function AppointmentCard({ appointment }: { appointment: Appointment }) {
    const patient = appointment.patient;

    return (
        <div className="flex flex-col rounded-xl border border-sidebar-border/70 bg-card p-4 dark:border-sidebar-border">
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                    {patient ? (
                        <Link
                            href={showPatient(patient.id)}
                            className="block truncate font-medium hover:underline"
                        >
                            {patient.name}
                        </Link>
                    ) : (
                        <p className="font-medium text-muted-foreground">
                            Paciente removido
                        </p>
                    )}
                    <p className="text-xs text-muted-foreground">
                        {relativeDayLabel(appointment.scheduled_at)} ·{' '}
                        {new Date(appointment.scheduled_at).toLocaleString(
                            'pt-BR',
                            {
                                day: '2-digit',
                                month: '2-digit',
                                hour: '2-digit',
                                minute: '2-digit',
                            },
                        )}
                    </p>
                </div>
                <AppointmentStatusMenu
                    appointmentId={appointment.id}
                    status={appointment.status}
                />
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                <span className="flex items-center gap-1.5">
                    <Clock className="size-3.5 shrink-0" />
                    {appointment.duration_minutes} min
                </span>
                {patient?.phone && (
                    <a
                        href={`tel:${patient.phone}`}
                        className="flex items-center gap-1.5 hover:text-foreground"
                    >
                        <Phone className="size-3.5 shrink-0" />
                        {patient.phone}
                    </a>
                )}
            </div>

            {appointment.notes && (
                <p className="mt-2 flex items-start gap-1.5 text-sm text-muted-foreground">
                    <StickyNote className="mt-0.5 size-3.5 shrink-0" />
                    <span className="line-clamp-2">{appointment.notes}</span>
                </p>
            )}

            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-3">
                <Button asChild size="sm" variant="ghost">
                    <Link href={edit(appointment.id)}>Editar</Link>
                </Button>
                <div className="ml-auto">
                    <DeleteAppointmentDialog appointment={appointment} />
                </div>
            </div>
        </div>
    );
}

export default function AppointmentsIndex({
    appointments,
    filters,
}: {
    appointments: Paginated<Appointment>;
    filters: Filters;
}) {
    function applyFilters(next: Filters) {
        const query: Record<string, string> = {};

        if (next.status) {
            query.status = next.status;
        }

        if (next.period) {
            query.period = next.period;
        }

        router.get(
            appointmentsIndex().url,
            { filter: query },
            { preserveState: true, replace: true },
        );
    }

    return (
        <>
            <Head title="Agendamentos" />

            <div className="space-y-6 p-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <Heading
                        title="Agendamentos"
                        description="Consultas agendadas na clínica"
                    />

                    <Button asChild>
                        <Link href={create()}>
                            <Plus />
                            Novo agendamento
                        </Link>
                    </Button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <Select
                        value={filters.period ?? 'all'}
                        onValueChange={(value) =>
                            applyFilters({
                                ...filters,
                                period:
                                    value === 'all' ? null : (value as Period),
                            })
                        }
                    >
                        <SelectTrigger className="w-40">
                            <SelectValue placeholder="Período" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Todo o período</SelectItem>
                            {Object.entries(PERIOD_LABELS).map(
                                ([value, label]) => (
                                    <SelectItem key={value} value={value}>
                                        {label}
                                    </SelectItem>
                                ),
                            )}
                        </SelectContent>
                    </Select>

                    <Select
                        value={filters.status ?? 'all'}
                        onValueChange={(value) =>
                            applyFilters({
                                ...filters,
                                status:
                                    value === 'all'
                                        ? null
                                        : (value as AppointmentStatus),
                            })
                        }
                    >
                        <SelectTrigger className="w-40">
                            <SelectValue placeholder="Status" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Todos</SelectItem>
                            {APPOINTMENT_STATUSES.map((item) => (
                                <SelectItem key={item.value} value={item.value}>
                                    {item.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {appointments.data.map((appointment) => (
                        <AppointmentCard
                            key={appointment.id}
                            appointment={appointment}
                        />
                    ))}

                    {appointments.data.length === 0 && (
                        <p className="col-span-full px-4 py-8 text-center text-sm text-muted-foreground">
                            Nenhum agendamento encontrado.
                        </p>
                    )}
                </div>

                <Pagination paginator={appointments} />
            </div>
        </>
    );
}

AppointmentsIndex.layout = {
    breadcrumbs: [
        {
            title: 'Agendamentos',
            href: appointmentsIndex(),
        },
    ],
};
