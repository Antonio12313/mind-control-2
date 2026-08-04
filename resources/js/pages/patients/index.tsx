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
import { create, edit, index as patientsIndex, show } from '@/routes/patients';
import type { Paginated, Patient } from '@/types/clinic';

type Props = {
    patients: Paginated<Patient>;
    filters: { name: string };
};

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
                <div className="flex items-center justify-between gap-4">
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

                <div className="overflow-hidden rounded-xl border border-sidebar-border/70 dark:border-sidebar-border">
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
                                                        Excluir {patient.name}?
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
                                                                    PatientController.destroy(
                                                                        patient.id,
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

                            {patients.data.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={6}
                                        className="px-4 py-8 text-center text-muted-foreground"
                                    >
                                        Nenhum paciente encontrado.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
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
