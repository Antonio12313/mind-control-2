import { Head } from '@inertiajs/react';
import AppointmentController from '@/actions/App/Http/Controllers/AppointmentController';
import AppointmentForm from '@/components/appointment-form';
import Heading from '@/components/heading';
import { index } from '@/routes/appointments';
import type { Appointment, Patient } from '@/types/clinic';

type Props = {
    appointment: Appointment;
    patients: Patient[];
    professionals: { id: number; name: string }[];
};

export default function AppointmentsEdit({
    appointment,
    patients,
    professionals,
}: Props) {
    return (
        <>
            <Head title="Editar agendamento" />

            <div className="space-y-6 p-4">
                <Heading title="Editar agendamento" />

                <AppointmentForm
                    appointment={appointment}
                    patients={patients}
                    professionals={professionals}
                    form={AppointmentController.update.form(appointment.id)}
                    submitLabel="Salvar"
                />
            </div>
        </>
    );
}

AppointmentsEdit.layout = {
    breadcrumbs: [
        { title: 'Agendamentos', href: index() },
        { title: 'Editar', href: index() },
    ],
};
