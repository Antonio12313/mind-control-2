import { Head } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { AnamnesisSummary } from '@/components/anamnesis-summary';
import { PatientFichaNav } from '@/components/patient-ficha-nav';
import { SessionCheckinDialog } from '@/components/session-checkin-dialog';
import { SessionCheckinTimeline } from '@/components/session-checkin-timeline';
import { Button } from '@/components/ui/button';
import { index as patientsIndex } from '@/routes/patients';
import type { Anamnesis, Patient, SessionCheckin } from '@/types/clinic';

type Props = {
    patient: Patient;
    anamnesis: Anamnesis | null;
    checkins: SessionCheckin[];
};

export default function PatientsProntuario({
    patient,
    anamnesis,
    checkins,
}: Props) {
    const [checkinDialogOpen, setCheckinDialogOpen] = useState(false);

    return (
        <>
            <Head title={`Prontuário — ${patient.name}`} />

            <div className="space-y-6 p-4">
                <PatientFichaNav
                    patient={patient}
                    active="prontuario"
                    hasAnamnesis={anamnesis !== null}
                />

                <AnamnesisSummary patient={patient} anamnesis={anamnesis} />

                <div className="flex items-center justify-between gap-4">
                    <h3 className="font-medium">Check-ins de sessão</h3>
                    <Button
                        size="sm"
                        onClick={() => setCheckinDialogOpen(true)}
                    >
                        <Plus />
                        Novo registro
                    </Button>
                </div>

                <SessionCheckinTimeline patient={patient} checkins={checkins} />
            </div>

            <SessionCheckinDialog
                patient={patient}
                open={checkinDialogOpen}
                onOpenChange={setCheckinDialogOpen}
            />
        </>
    );
}

PatientsProntuario.layout = {
    breadcrumbs: [
        { title: 'Pacientes', href: patientsIndex() },
        { title: 'Prontuário', href: patientsIndex() },
    ],
};
