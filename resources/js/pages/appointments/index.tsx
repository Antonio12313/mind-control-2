import { Head, Link, router } from '@inertiajs/react';
import { Plus } from 'lucide-react';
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
    create,
    edit,
    index as appointmentsIndex,
} from '@/routes/appointments';
import type { Appointment, Paginated } from '@/types/clinic';

export default function AppointmentsIndex({
    appointments,
}: {
    appointments: Paginated<Appointment>;
}) {
    return (
        <>
            <Head title="Agendamentos" />

            <div className="space-y-6 p-4">
                <div className="flex items-center justify-between gap-4">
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

                <div className="overflow-hidden rounded-xl border border-sidebar-border/70 dark:border-sidebar-border">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/50 text-left text-muted-foreground">
                            <tr>
                                <th className="px-4 py-3 font-medium">
                                    Paciente
                                </th>
                                <th className="px-4 py-3 font-medium">
                                    Data e hora
                                </th>
                                <th className="px-4 py-3 font-medium">
                                    Status
                                </th>
                                <th className="px-4 py-3" />
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {appointments.data.map((appointment) => (
                                <tr key={appointment.id}>
                                    <td className="px-4 py-3 font-medium">
                                        {appointment.patient?.name}
                                    </td>
                                    <td className="px-4 py-3 text-muted-foreground">
                                        {new Date(
                                            appointment.scheduled_at,
                                        ).toLocaleString('pt-BR')}
                                    </td>
                                    <td className="px-4 py-3">
                                        <AppointmentStatusMenu
                                            appointmentId={appointment.id}
                                            status={appointment.status}
                                        />
                                    </td>
                                    <td className="px-4 py-3 text-right">
                                        <div className="flex justify-end gap-2">
                                            <Button
                                                asChild
                                                variant="ghost"
                                                size="sm"
                                            >
                                                <Link
                                                    href={edit(appointment.id)}
                                                >
                                                    Editar
                                                </Link>
                                            </Button>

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
                                                    <DialogTitle>
                                                        Excluir agendamento?
                                                    </DialogTitle>
                                                    <DialogDescription>
                                                        Esta ação não pode ser
                                                        desfeita.
                                                    </DialogDescription>
                                                    <DialogFooter className="gap-2">
                                                        <DialogClose asChild>
                                                            <Button variant="secondary">
                                                                Cancelar
                                                            </Button>
                                                        </DialogClose>
                                                        <Button
                                                            variant="destructive"
                                                            onClick={() =>
                                                                router.delete(
                                                                    AppointmentController.destroy(
                                                                        appointment.id,
                                                                    ).url,
                                                                )
                                                            }
                                                        >
                                                            Excluir
                                                        </Button>
                                                    </DialogFooter>
                                                </DialogContent>
                                            </Dialog>
                                        </div>
                                    </td>
                                </tr>
                            ))}

                            {appointments.data.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={4}
                                        className="px-4 py-8 text-center text-muted-foreground"
                                    >
                                        Nenhum agendamento encontrado.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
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
