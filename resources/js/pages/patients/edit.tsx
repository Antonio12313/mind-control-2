import { Head } from '@inertiajs/react';
import PatientController from '@/actions/App/Http/Controllers/PatientController';
import Heading from '@/components/heading';
import PatientForm from '@/components/patient-form';
import { index } from '@/routes/patients';
import type { Patient } from '@/types/clinic';

export default function PatientsEdit({ patient }: { patient: Patient }) {
    return (
        <>
            <Head title={`Editar ${patient.name}`} />

            <div className="space-y-6 p-4">
                <Heading title="Editar paciente" description={patient.name} />

                <PatientForm
                    patient={patient}
                    form={PatientController.update.form(patient.id)}
                    submitLabel="Salvar"
                />
            </div>
        </>
    );
}

PatientsEdit.layout = {
    breadcrumbs: [
        { title: 'Pacientes', href: index() },
        { title: 'Editar', href: index() },
    ],
};
