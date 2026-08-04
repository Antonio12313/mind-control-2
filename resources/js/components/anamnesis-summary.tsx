import { Link } from '@inertiajs/react';
import { AlertTriangle, ChevronDown, Pencil, Plus } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { MARITAL_STATUSES } from '@/lib/anamnesis-options';
import { edit } from '@/routes/patients/anamnesis';
import type { Anamnesis, Patient } from '@/types/clinic';

function maritalStatusLabel(value: string | null): string | null {
    return (
        MARITAL_STATUSES.find((item) => item.value === value)?.label ?? value
    );
}

export function AnamnesisSummary({
    patient,
    anamnesis,
}: {
    patient: Patient;
    anamnesis: Anamnesis | null;
}) {
    const [open, setOpen] = useState(false);

    if (anamnesis === null) {
        return (
            <div className="flex items-center justify-between rounded-xl border border-sidebar-border/70 bg-card p-6 dark:border-sidebar-border">
                <div>
                    <h3 className="font-medium">Anamnese</h3>
                    <p className="text-sm text-muted-foreground">
                        Nenhuma anamnese preenchida ainda.
                    </p>
                </div>
                <Button asChild size="sm">
                    <Link href={edit(patient.id)}>
                        <Plus />
                        Preencher anamnese
                    </Link>
                </Button>
            </div>
        );
    }

    return (
        <Collapsible
            open={open}
            onOpenChange={setOpen}
            className="rounded-xl border border-sidebar-border/70 bg-card dark:border-sidebar-border"
        >
            <CollapsibleTrigger className="flex w-full items-center justify-between gap-4 p-6 text-left">
                <div className="flex flex-wrap items-center gap-3">
                    <h3 className="font-medium">Anamnese</h3>
                    <span className="text-sm text-muted-foreground">
                        {anamnesis.age} anos
                        {anamnesis.occupation
                            ? ` · ${anamnesis.occupation}`
                            : ''}
                    </span>
                    {anamnesis.suicide_risk && (
                        <Badge
                            variant="destructive"
                            className="items-center gap-1"
                        >
                            <AlertTriangle className="size-3" />
                            Risco de suicídio
                        </Badge>
                    )}
                </div>
                <ChevronDown
                    className={`size-4 shrink-0 text-muted-foreground transition-transform ${open ? 'rotate-180' : ''}`}
                />
            </CollapsibleTrigger>

            <CollapsibleContent className="border-t border-border p-6">
                <dl className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    {anamnesis.social_name && (
                        <div>
                            <dt className="text-sm text-muted-foreground">
                                Nome social
                            </dt>
                            <dd className="font-medium">
                                {anamnesis.social_name}
                            </dd>
                        </div>
                    )}
                    {anamnesis.gender && (
                        <div>
                            <dt className="text-sm text-muted-foreground">
                                Gênero
                            </dt>
                            <dd className="font-medium">{anamnesis.gender}</dd>
                        </div>
                    )}
                    {anamnesis.marital_status && (
                        <div>
                            <dt className="text-sm text-muted-foreground">
                                Estado civil
                            </dt>
                            <dd className="font-medium">
                                {maritalStatusLabel(anamnesis.marital_status)}
                            </dd>
                        </div>
                    )}
                    {anamnesis.main_complaint && (
                        <div className="sm:col-span-2">
                            <dt className="text-sm text-muted-foreground">
                                Queixa principal
                            </dt>
                            <dd className="whitespace-pre-line">
                                {anamnesis.main_complaint}
                            </dd>
                        </div>
                    )}
                    {anamnesis.psychotherapy_expectations && (
                        <div className="sm:col-span-2">
                            <dt className="text-sm text-muted-foreground">
                                Expectativa da psicoterapia
                            </dt>
                            <dd className="whitespace-pre-line">
                                {anamnesis.psychotherapy_expectations}
                            </dd>
                        </div>
                    )}
                </dl>

                <div className="mt-6 flex flex-wrap gap-2">
                    {anamnesis.frequent_crying && (
                        <Badge variant="outline">Choro frequente</Badge>
                    )}
                    {anamnesis.sadness_or_loneliness_complaint && (
                        <Badge variant="outline">
                            Queixa de tristeza/solidão
                        </Badge>
                    )}
                    {!anamnesis.organized_thinking && (
                        <Badge variant="outline">
                            Pensamento desorganizado
                        </Badge>
                    )}
                    {!anamnesis.coherent_language && (
                        <Badge variant="outline">Linguagem incoerente</Badge>
                    )}
                </div>

                <div className="mt-6">
                    <Button asChild variant="secondary" size="sm">
                        <Link href={edit(patient.id)}>
                            <Pencil />
                            Editar anamnese
                        </Link>
                    </Button>
                </div>
            </CollapsibleContent>
        </Collapsible>
    );
}
