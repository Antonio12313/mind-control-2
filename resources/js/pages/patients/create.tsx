import { Head } from '@inertiajs/react';
import PatientController from '@/actions/App/Http/Controllers/PatientController';
import Heading from '@/components/heading';
import PatientForm from '@/components/patient-form';
import { index } from '@/routes/patients';

export default function PatientsCreate() {
    return (
        <>
            <Head title="Novo paciente" />

            <div className="space-y-6 p-4">
                <Heading
                    title="Novo paciente"
                    description="Cadastre um novo paciente da clínica"
                />

                <PatientForm
                    form={PatientController.store.form()}
                    submitLabel="Cadastrar"
                />
            </div>
        </>
    );
}

PatientsCreate.layout = {
    breadcrumbs: [
        { title: 'Pacientes', href: index() },
        { title: 'Novo paciente', href: index() },
    ],
};
