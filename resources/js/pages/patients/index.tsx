import { Head, Link, router } from '@inertiajs/react';
import {
    CalendarClock,
    CalendarPlus,
    Mail,
    Phone,
    Plus,
    Wallet,
} from 'lucide-react';
import { useState } from 'react';
import PatientController from '@/actions/App/Http/Controllers/PatientController';
import Heading from '@/components/heading';
import { Pagination } from '@/components/pagination';
import { Badge } from '@/components/ui/badge';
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
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { create as createAppointment } from '@/routes/appointments';
import { index as financialEntriesIndex } from '@/routes/financial-entries';
import {
    create,
    edit,
    index as patientsIndex,
    prontuario,
    show,
} from '@/routes/patients';
import { edit as editAnamnesis } from '@/routes/patients/anamnesis';
import type { BillingType, Paginated, Patient } from '@/types/clinic';

type Filters = {
    name: string;
    billing_type?: BillingType | null;
    anamnesis?: 'pending' | 'filled' | null;
};

type Props = {
    patients: Paginated<Patient>;
    filters: Filters;
};

const BILLING_TYPE_LABELS: Record<BillingType, string> = {
    private: 'Particular',
    insurance: 'Convênio',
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

function AnamnesisBadge({ patient }: { patient: Patient }) {
    if (patient.anamnesis_exists) {
        return (
            <Badge asChild variant="outline">
                <Link href={prontuario(patient.id)}>Anamnese preenchida</Link>
            </Badge>
        );
    }

    return (
        <Badge asChild variant="destructive">
            <Link href={editAnamnesis(patient.id)}>Anamnese pendente</Link>
        </Badge>
    );
}

function DeletePatientDialog({ patient }: { patient: Patient }) {
    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button
                    variant="ghost"
                    size="sm"
                    className="w-full text-destructive hover:text-destructive"
                >
                    Excluir
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogTitle>Excluir {patient.name}?</DialogTitle>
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
                                PatientController.destroy(patient.id).url,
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

function PatientCard({ patient }: { patient: Patient }) {
    return (
        <div className="flex flex-col rounded-xl border border-sidebar-border/70 bg-card p-4 dark:border-sidebar-border">
            <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                        {initials(patient.name)}
                    </div>
                    <div className="min-w-0">
                        <Link
                            href={show(patient.id)}
                            className="block truncate font-medium hover:underline"
                        >
                            {patient.name}
                        </Link>
                        <p className="text-xs text-muted-foreground">
                            {patient.document ?? 'Sem documento'}
                        </p>
                    </div>
                </div>
                <Badge
                    variant={
                        patient.billing_type === 'insurance'
                            ? 'secondary'
                            : 'outline'
                    }
                    className="shrink-0"
                >
                    {BILLING_TYPE_LABELS[patient.billing_type]}
                </Badge>
            </div>

            <div className="mt-4 space-y-1.5 text-sm">
                {patient.phone && (
                    <a
                        href={`tel:${patient.phone}`}
                        className="flex items-center gap-2 text-muted-foreground hover:text-foreground"
                    >
                        <Phone className="size-3.5 shrink-0" />
                        {patient.phone}
                    </a>
                )}
                {patient.email && (
                    <a
                        href={`mailto:${patient.email}`}
                        className="flex items-center gap-2 text-muted-foreground hover:text-foreground"
                    >
                        <Mail className="size-3.5 shrink-0" />
                        <span className="truncate">{patient.email}</span>
                    </a>
                )}
                {!patient.phone && !patient.email && (
                    <p className="text-muted-foreground">
                        Sem telefone ou email cadastrado.
                    </p>
                )}
                <div className="flex items-center gap-2 text-muted-foreground">
                    <CalendarClock className="size-3.5 shrink-0" />
                    {patient.next_appointment ? (
                        <span>
                            Próxima consulta:{' '}
                            {new Date(
                                patient.next_appointment.scheduled_at,
                            ).toLocaleString('pt-BR', {
                                day: '2-digit',
                                month: '2-digit',
                                hour: '2-digit',
                                minute: '2-digit',
                            })}
                        </span>
                    ) : (
                        <span>Sem consulta agendada</span>
                    )}
                </div>
            </div>

            <div className="mt-3">
                <AnamnesisBadge patient={patient} />
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2 border-t border-border pt-3">
                <Button
                    asChild
                    size="sm"
                    variant="secondary"
                    className="w-full"
                >
                    <Link
                        href={createAppointment({
                            query: { patient_id: patient.id },
                        })}
                    >
                        <CalendarPlus />
                        Agendar
                    </Link>
                </Button>
                <Button asChild size="sm" variant="ghost" className="w-full">
                    <Link
                        href={financialEntriesIndex({
                            query: { filter: { patient_id: patient.id } },
                        })}
                    >
                        <Wallet />
                        Financeiro
                    </Link>
                </Button>
                <Button asChild size="sm" variant="ghost" className="w-full">
                    <Link href={edit(patient.id)}>Editar</Link>
                </Button>
                <DeletePatientDialog patient={patient} />
            </div>
        </div>
    );
}

export default function PatientsIndex({ patients, filters }: Props) {
    const [search, setSearch] = useState(filters.name);

    function applyFilters(next: Filters) {
        const query: Record<string, string> = {};

        if (next.name) {
            query.name = next.name;
        }

        if (next.billing_type) {
            query.billing_type = next.billing_type;
        }

        if (next.anamnesis) {
            query.anamnesis = next.anamnesis;
        }

        router.get(
            patientsIndex().url,
            { filter: query },
            { preserveState: true, replace: true },
        );
    }

    function submitSearch(event: React.FormEvent) {
        event.preventDefault();

        applyFilters({ ...filters, name: search });
    }

    return (
        <>
            <Head title="Pacientes" />

            <div className="space-y-6 p-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <Heading
                        title="Pacientes"
                        description="Gerencie o cadastro de pacientes da clínica"
                    />

                    <Button asChild>
                        <Link href={create()}>
                            <Plus />
                            Novo paciente
                        </Link>
                    </Button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <form
                        onSubmit={submitSearch}
                        className="flex items-center gap-2"
                    >
                        <Input
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Buscar por nome..."
                            className="w-56"
                        />
                        <Button type="submit" variant="secondary">
                            Buscar
                        </Button>
                    </form>

                    <Select
                        value={filters.billing_type ?? 'all'}
                        onValueChange={(value) =>
                            applyFilters({
                                ...filters,
                                billing_type:
                                    value === 'all'
                                        ? null
                                        : (value as BillingType),
                            })
                        }
                    >
                        <SelectTrigger className="w-44">
                            <SelectValue placeholder="Tipo de atendimento" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Todos os tipos</SelectItem>
                            {Object.entries(BILLING_TYPE_LABELS).map(
                                ([value, label]) => (
                                    <SelectItem key={value} value={value}>
                                        {label}
                                    </SelectItem>
                                ),
                            )}
                        </SelectContent>
                    </Select>

                    <Select
                        value={filters.anamnesis ?? 'all'}
                        onValueChange={(value) =>
                            applyFilters({
                                ...filters,
                                anamnesis:
                                    value === 'all'
                                        ? null
                                        : (value as 'pending' | 'filled'),
                            })
                        }
                    >
                        <SelectTrigger className="w-44">
                            <SelectValue placeholder="Anamnese" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Anamnese: todas</SelectItem>
                            <SelectItem value="pending">Pendente</SelectItem>
                            <SelectItem value="filled">Preenchida</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {patients.data.map((patient) => (
                        <PatientCard key={patient.id} patient={patient} />
                    ))}

                    {patients.data.length === 0 && (
                        <p className="col-span-full px-4 py-8 text-center text-sm text-muted-foreground">
                            Nenhum paciente encontrado.
                        </p>
                    )}
                </div>

                <Pagination paginator={patients} />
            </div>
        </>
    );
}

PatientsIndex.layout = {
    breadcrumbs: [
        {
            title: 'Pacientes',
            href: patientsIndex(),
        },
    ],
};
