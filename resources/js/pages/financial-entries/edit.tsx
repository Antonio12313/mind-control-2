import { Head } from '@inertiajs/react';
import FinancialEntryController from '@/actions/App/Http/Controllers/FinancialEntryController';
import FinancialEntryForm from '@/components/financial-entry-form';
import Heading from '@/components/heading';
import { index } from '@/routes/financial-entries';
import type { FinancialEntry, Patient } from '@/types/clinic';

export default function FinancialEntriesEdit({
    entry,
    patients,
}: {
    entry: FinancialEntry;
    patients: Patient[];
}) {
    return (
        <>
            <Head title="Editar lançamento" />

            <div className="space-y-6 p-4">
                <Heading
                    title="Editar lançamento"
                    description={entry.description}
                />

                <FinancialEntryForm
                    entry={entry}
                    patients={patients}
                    form={FinancialEntryController.update.form(entry.id)}
                    submitLabel="Salvar"
                />
            </div>
        </>
    );
}

FinancialEntriesEdit.layout = {
    breadcrumbs: [
        { title: 'Financeiro', href: index() },
        { title: 'Editar', href: index() },
    ],
};
