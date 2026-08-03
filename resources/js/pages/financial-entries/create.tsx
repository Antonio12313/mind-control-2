import { Head } from '@inertiajs/react';
import FinancialEntryController from '@/actions/App/Http/Controllers/FinancialEntryController';
import FinancialEntryForm from '@/components/financial-entry-form';
import Heading from '@/components/heading';
import { index } from '@/routes/financial-entries';
import type { Patient } from '@/types/clinic';

export default function FinancialEntriesCreate({
    patients,
}: {
    patients: Patient[];
}) {
    return (
        <>
            <Head title="Novo lançamento" />

            <div className="space-y-6 p-4">
                <Heading
                    title="Novo lançamento"
                    description="Registre uma receita ou despesa"
                />

                <FinancialEntryForm
                    patients={patients}
                    form={FinancialEntryController.store.form()}
                    submitLabel="Salvar"
                />
            </div>
        </>
    );
}

FinancialEntriesCreate.layout = {
    breadcrumbs: [
        { title: 'Financeiro', href: index() },
        { title: 'Novo lançamento', href: index() },
    ],
};
