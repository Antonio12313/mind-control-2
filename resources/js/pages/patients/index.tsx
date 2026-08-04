import { Head, Link, router } from '@inertiajs/react';
import { Plus } from 'lucide-react';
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
    create,
    edit,
    index as patientsIndex,
    prontuario,
    show,
} from '@/routes/patients';
import { edit as editAnamnesis } from '@/routes/patients/anamnesis';
import type { Paginated, Patient } from '@/types/clinic';

type Props = {
    patients: Paginated<Patient>;
    filters: { name: string };
};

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
                    className="text-destructive hover:text-destructive"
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

export default function PatientsIndex({ patients, filters }: Props) {
    const [search, setSearch] = useState(filters.name);

    function submitSearch(event: React.FormEvent) {
        event.preventDefault();

        router.get(
            patientsIndex().url,
            search ? { filter: { name: search } } : {},
            { preserveState: true, replace: true },
        );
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

                <form
                    onSubmit={submitSearch}
                    className="flex max-w-sm items-center gap-2"
                >
                    <Input
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Buscar por nome..."
                    />
                    <Button type="submit" variant="secondary">
                        Buscar
                    </Button>
                </form>

                {/* Table: sm and up. Below sm, a table can't fit this many
                    columns without squeezing text unreadably, so mobile gets
                    cards instead (below). */}
                <div className="hidden overflow-hidden rounded-xl border border-sidebar-border/70 sm:block dark:border-sidebar-border">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/50 text-left text-muted-foreground">
                            <tr>
                                <th className="px-4 py-3 font-medium">Nome</th>
                                <th className="px-4 py-3 font-medium">
                                    Documento
                                </th>
                                <th className="px-4 py-3 font-medium">Tipo</th>
                                <th className="px-4 py-3 font-medium">
                                    Telefone
                                </th>
                                <th className="px-4 py-3 font-medium">Email</th>
                                <th className="px-4 py-3 font-medium">
                                    Anamnese
                                </th>
                                <th className="px-4 py-3" />
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {patients.data.map((patient) => (
                                <tr key={patient.id}>
                                    <td className="px-4 py-3 font-medium">
                                        <Link
                                            href={show(patient.id)}
                                            className="hover:underline"
                                        >
                                            {patient.name}
                                        </Link>
                                    </td>
                                    <td className="px-4 py-3 text-muted-foreground">
                                        {patient.document ?? '—'}
                                    </td>
                                    <td className="px-4 py-3">
                                        <Badge
                                            variant={
                                                patient.billing_type ===
                                                'insurance'
                                                    ? 'secondary'
                                                    : 'outline'
                                            }
                                        >
                                            {patient.billing_type ===
                                            'insurance'
                                                ? 'Convênio'
                                                : 'Particular'}
                                        </Badge>
                                    </td>
                                    <td className="px-4 py-3 text-muted-foreground">
                                        {patient.phone ?? '—'}
                                    </td>
                                    <td className="px-4 py-3 text-muted-foreground">
                                        {patient.email ?? '—'}
                                    </td>
                                    <td className="px-4 py-3">
                                        <AnamnesisBadge patient={patient} />
                                    </td>
                                    <td className="px-4 py-3 text-right">
                                        <div className="flex justify-end gap-2">
                                            <Button
                                                asChild
                                                variant="ghost"
                                                size="sm"
                                            >
                                                <Link href={edit(patient.id)}>
                                                    Editar
                                                </Link>
                                            </Button>

                                            <DeletePatientDialog
                                                patient={patient}
                                            />
                                        </div>
                                    </td>
                                </tr>
                            ))}

                            {patients.data.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={7}
                                        className="px-4 py-8 text-center text-muted-foreground"
                                    >
                                        Nenhum paciente encontrado.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Cards: below sm only. */}
                <div className="space-y-3 sm:hidden">
                    {patients.data.map((patient) => (
                        <div
                            key={patient.id}
                            className="rounded-xl border border-sidebar-border/70 bg-card p-4 dark:border-sidebar-border"
                        >
                            <div className="flex items-start justify-between gap-3">
                                <Link
                                    href={show(patient.id)}
                                    className="font-medium hover:underline"
                                >
                                    {patient.name}
                                </Link>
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
                            </div>

                            <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
                                <div>
                                    <dt className="text-muted-foreground">
                                        Documento
                                    </dt>
                                    <dd>{patient.document ?? '—'}</dd>
                                </div>
                                <div>
                                    <dt className="text-muted-foreground">
                                        Telefone
                                    </dt>
                                    <dd>{patient.phone ?? '—'}</dd>
                                </div>
                                <div className="col-span-2">
                                    <dt className="text-muted-foreground">
                                        Email
                                    </dt>
                                    <dd className="truncate">
                                        {patient.email ?? '—'}
                                    </dd>
                                </div>
                            </dl>

                            <div className="mt-3">
                                <AnamnesisBadge patient={patient} />
                            </div>

                            <div className="mt-4 flex justify-end gap-2 border-t border-border pt-3">
                                <Button asChild variant="ghost" size="sm">
                                    <Link href={edit(patient.id)}>Editar</Link>
                                </Button>
                                <DeletePatientDialog patient={patient} />
                            </div>
                        </div>
                    ))}

                    {patients.data.length === 0 && (
                        <p className="px-4 py-8 text-center text-sm text-muted-foreground">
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
