import { Link } from '@inertiajs/react';
import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { index as financialEntriesIndex } from '@/routes/financial-entries';
import { prontuario, show } from '@/routes/patients';
import type { Patient } from '@/types/clinic';

type Props = {
    patient: Patient;
    active: 'cadastro' | 'prontuario';
    hasAnamnesis?: boolean;
};

/**
 * Shared header for every tab of the patient ficha. Modeled after
 * SettingsLayout's nav pattern: plain links, active tab highlighted by
 * comparing the current path — one route per tab, no client tab state.
 * "Financeiro" isn't a tab of its own; it jumps to the existing financial
 * module pre-filtered to this patient instead of duplicating that page.
 */
export function PatientFichaNav({ patient, active, hasAnamnesis }: Props) {
    return (
        <div className="space-y-6">
            <Heading title={patient.name} description="Ficha do paciente" />

            <nav className="flex gap-1 overflow-x-auto border-b border-border">
                <Link
                    href={show(patient.id)}
                    className={cn(
                        'border-b-2 px-3 py-2 text-sm font-medium whitespace-nowrap',
                        active === 'cadastro'
                            ? 'border-primary text-foreground'
                            : 'border-transparent text-muted-foreground hover:text-foreground',
                    )}
                >
                    Dados cadastrais
                </Link>

                <Link
                    href={prontuario(patient.id)}
                    className={cn(
                        'flex items-center gap-1.5 border-b-2 px-3 py-2 text-sm font-medium whitespace-nowrap',
                        active === 'prontuario'
                            ? 'border-primary text-foreground'
                            : 'border-transparent text-muted-foreground hover:text-foreground',
                    )}
                >
                    Prontuário e anamnese
                    {hasAnamnesis === false && (
                        <span
                            className="size-1.5 shrink-0 rounded-full bg-amber-500"
                            title="Anamnese pendente"
                        />
                    )}
                </Link>

                <Button asChild variant="ghost" size="sm" className="ml-auto">
                    <Link
                        href={financialEntriesIndex({
                            query: { filter: { patient_id: patient.id } },
                        })}
                    >
                        Financeiro
                    </Link>
                </Button>
            </nav>
        </div>
    );
}
