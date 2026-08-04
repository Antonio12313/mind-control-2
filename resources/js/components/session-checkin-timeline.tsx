import { router } from '@inertiajs/react';
import { useState } from 'react';
import SessionCheckinController from '@/actions/App/Http/Controllers/SessionCheckinController';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { SESSION_MOOD_LABELS } from '@/lib/session-mood';
import type { Patient, SessionCheckin } from '@/types/clinic';

function CheckinCard({
    checkin,
    patient,
}: {
    checkin: SessionCheckin;
    patient: Patient;
}) {
    const [open, setOpen] = useState(false);

    return (
        <Collapsible
            open={open}
            onOpenChange={setOpen}
            className="rounded-lg border border-border p-4"
        >
            <div className="flex items-start justify-between gap-4">
                <div>
                    <p className="text-sm text-muted-foreground">
                        {new Date(
                            `${checkin.checkin_date}T00:00:00`,
                        ).toLocaleDateString('pt-BR')}
                    </p>
                    <p className="font-medium">{checkin.main_demand}</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                        <Badge variant="outline">
                            Chegou: {SESSION_MOOD_LABELS[checkin.arrival_mood]}
                        </Badge>
                        <Badge variant="secondary">
                            Humor: {SESSION_MOOD_LABELS[checkin.mood]}
                        </Badge>
                        <Badge variant="outline">
                            Saiu: {SESSION_MOOD_LABELS[checkin.departure_mood]}
                        </Badge>
                    </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                    {checkin.feedback && (
                        <CollapsibleTrigger asChild>
                            <Button variant="ghost" size="sm">
                                {open ? 'Ver menos' : 'Ver mais'}
                            </Button>
                        </CollapsibleTrigger>
                    )}
                    <Button
                        variant="ghost"
                        size="sm"
                        className="text-destructive hover:text-destructive"
                        onClick={() =>
                            router.delete(
                                SessionCheckinController.destroy({
                                    patient: patient.id,
                                    sessionCheckin: checkin.id,
                                }).url,
                            )
                        }
                    >
                        Excluir
                    </Button>
                </div>
            </div>

            {checkin.feedback && (
                <CollapsibleContent className="mt-3 border-t border-border pt-3 text-sm whitespace-pre-line text-muted-foreground">
                    {checkin.feedback}
                </CollapsibleContent>
            )}
        </Collapsible>
    );
}

export function SessionCheckinTimeline({
    patient,
    checkins,
}: {
    patient: Patient;
    checkins: SessionCheckin[];
}) {
    if (checkins.length === 0) {
        return (
            <p className="rounded-xl border border-sidebar-border/70 bg-card p-6 text-center text-sm text-muted-foreground dark:border-sidebar-border">
                Nenhum check-in de sessão registrado ainda.
            </p>
        );
    }

    return (
        <div className="space-y-3">
            {checkins.map((checkin) => (
                <CheckinCard
                    key={checkin.id}
                    checkin={checkin}
                    patient={patient}
                />
            ))}
        </div>
    );
}
