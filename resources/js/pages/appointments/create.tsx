import { Head } from '@inertiajs/react';
import AppointmentController from '@/actions/App/Http/Controllers/AppointmentController';
import AppointmentForm from '@/components/appointment-form';
import Heading from '@/components/heading';
import { index } from '@/routes/appointments';
import type { Patient } from '@/types/clinic';

type Props = {
    patients: Patient[];
    professionals: { id: number; name: string }[];
};

export default function AppointmentsCreate({ patients, professionals }: Props) {
    return (
        <>
            <Head title="Novo agendamento" />

            <div className="space-y-6 p-4">
                <Heading
                    title="Novo agendamento"
                    description="Agende uma consulta para um paciente"
                />

                <AppointmentForm
                    patients={patients}
                    professionals={professionals}
                    form={AppointmentController.store.form()}
                    submitLabel="Agendar"
                />
            </div>
        </>
    );
}

AppointmentsCreate.layout = {
    breadcrumbs: [
        { title: 'Agendamentos', href: index() },
        { title: 'Novo agendamento', href: index() },
    ],
};
