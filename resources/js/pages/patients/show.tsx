import { Head, Link } from '@inertiajs/react';
import { ClipboardList, Pencil } from 'lucide-react';
import { PatientFichaNav } from '@/components/patient-ficha-nav';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { edit, index as patientsIndex } from '@/routes/patients';
import { edit as editAnamnesis } from '@/routes/patients/anamnesis';
import type { Patient } from '@/types/clinic';

function Field({ label, value }: { label: string; value: string }) {
    return (
        <div>
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="font-medium">{value || '—'}</dd>
        </div>
    );
}

export default function PatientsShow({ patient }: { patient: Patient }) {
    return (
        <>
            <Head title={patient.name} />

            <div className="space-y-6 p-4">
                <PatientFichaNav
                    patient={patient}
                    active="cadastro"
                    hasAnamnesis={patient.anamnesis_exists}
                />

                <div className="flex justify-end">
                    <Button asChild size="sm">
                        <Link href={edit(patient.id)}>
                            <Pencil />
                            Editar
                        </Link>
                    </Button>
                </div>

                {patient.anamnesis_exists === false && (
                    <div className="flex flex-col items-start justify-between gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 sm:flex-row sm:items-center">
                        <div className="flex items-center gap-3">
                            <ClipboardList className="size-5 shrink-0 text-amber-600 dark:text-amber-500" />
                            <div>
                                <p className="text-sm font-medium">
                                    Anamnese ainda não cadastrada
                                </p>
                                <p className="text-sm text-muted-foreground">
                                    Preencha a anamnese deste paciente no
                                    prontuário.
                                </p>
                            </div>
                        </div>
                        <Button asChild size="sm" className="w-full sm:w-auto">
                            <Link href={editAnamnesis(patient.id)}>
                                Preencher anamnese
                            </Link>
                        </Button>
                    </div>
                )}

                <div className="rounded-xl border border-sidebar-border/70 bg-card p-6 sm:p-8 dark:border-sidebar-border">
                    <dl className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                        <Field label="Nome" value={patient.name} />
                        <Field
                            label="Documento (CPF)"
                            value={patient.document ?? ''}
                        />
                        <Field
                            label="Data de nascimento"
                            value={
                                patient.birth_date
                                    ? new Date(
                                          `${patient.birth_date}T00:00:00`,
                                      ).toLocaleDateString('pt-BR')
                                    : ''
                            }
                        />
                        <Field label="Telefone" value={patient.phone ?? ''} />
                        <Field label="Email" value={patient.email ?? ''} />
                        <Field label="Endereço" value={patient.address ?? ''} />

                        <div>
                            <dt className="text-sm text-muted-foreground">
                                Tipo de atendimento
                            </dt>
                            <dd className="mt-1">
                                <Badge
                                    variant={
                                        patient.billing_type === 'insurance'
                                            ? 'secondary'
                                            : 'outline'
                                    }
                                >
                                    {patient.billing_type === 'insurance'
                                        ? 'Convênio'
                                        : 'Particular'}
                                </Badge>
                            </dd>
                        </div>

                        {patient.billing_type === 'insurance' && (
                            <Field
                                label="Convênio"
                                value={patient.insurance_name ?? ''}
                            />
                        )}

                        <Field
                            label="Valor da sessão"
                            value={
                                patient.session_price
                                    ? new Intl.NumberFormat('pt-BR', {
                                          style: 'currency',
                                          currency: 'BRL',
                                      }).format(Number(patient.session_price))
                                    : ''
                            }
                        />

                        {patient.notes && (
                            <div className="sm:col-span-2">
                                <dt className="text-sm text-muted-foreground">
                                    Observações
                                </dt>
                                <dd className="mt-1 whitespace-pre-line">
                                    {patient.notes}
                                </dd>
                            </div>
                        )}
                    </dl>
                </div>
            </div>
        </>
    );
}

PatientsShow.layout = {
    breadcrumbs: [
        { title: 'Pacientes', href: patientsIndex() },
        { title: 'Ficha do paciente', href: patientsIndex() },
    ],
};
