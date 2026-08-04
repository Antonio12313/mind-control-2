import { Form } from '@inertiajs/react';
import { useState } from 'react';
import SessionCheckinController from '@/actions/App/Http/Controllers/SessionCheckinController';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { SESSION_MOOD_TAGS } from '@/lib/session-mood';
import type { Patient, SessionMoodTag } from '@/types/clinic';

type Props = {
    patient: Patient;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    defaultDate?: string;
    defaultAppointmentId?: number;
};

function MoodSelect({
    id,
    label,
    value,
    onChange,
}: {
    id: string;
    label: string;
    value: SessionMoodTag;
    onChange: (value: SessionMoodTag) => void;
}) {
    return (
        <div className="grid gap-2">
            <Label htmlFor={id}>{label}</Label>
            <Select
                value={value}
                onValueChange={(next) => onChange(next as SessionMoodTag)}
            >
                <SelectTrigger id={id} className="w-full">
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    {SESSION_MOOD_TAGS.map((tag) => (
                        <SelectItem key={tag.value} value={tag.value}>
                            {tag.label}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </div>
    );
}

export function SessionCheckinDialog({
    patient,
    open,
    onOpenChange,
    defaultDate,
    defaultAppointmentId,
}: Props) {
    const [mood, setMood] = useState<SessionMoodTag>('good');
    const [arrivalMood, setArrivalMood] = useState<SessionMoodTag>('good');
    const [departureMood, setDepartureMood] = useState<SessionMoodTag>('good');

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-lg">
                <DialogTitle>Novo check-in de sessão</DialogTitle>
                <DialogDescription>{patient.name}</DialogDescription>

                <Form
                    {...SessionCheckinController.store.form(patient.id)}
                    onSuccess={() => onOpenChange(false)}
                    className="space-y-4"
                >
                    {({ processing, errors }) => (
                        <>
                            {defaultAppointmentId && (
                                <input
                                    type="hidden"
                                    name="appointment_id"
                                    value={defaultAppointmentId}
                                />
                            )}

                            <div className="grid gap-2">
                                <Label htmlFor="checkin_date">Data</Label>
                                <Input
                                    id="checkin_date"
                                    name="checkin_date"
                                    type="date"
                                    required
                                    defaultValue={
                                        defaultDate ??
                                        new Date().toISOString().slice(0, 10)
                                    }
                                />
                                <InputError message={errors.checkin_date} />
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                                <MoodSelect
                                    id="arrival_mood"
                                    label="Como chegou"
                                    value={arrivalMood}
                                    onChange={setArrivalMood}
                                />
                                <MoodSelect
                                    id="mood"
                                    label="Humor na sessão"
                                    value={mood}
                                    onChange={setMood}
                                />
                                <MoodSelect
                                    id="departure_mood"
                                    label="Como saiu"
                                    value={departureMood}
                                    onChange={setDepartureMood}
                                />
                            </div>
                            <input
                                type="hidden"
                                name="arrival_mood"
                                value={arrivalMood}
                            />
                            <input type="hidden" name="mood" value={mood} />
                            <input
                                type="hidden"
                                name="departure_mood"
                                value={departureMood}
                            />

                            <div className="grid gap-2">
                                <Label htmlFor="main_demand">
                                    Principal demanda da sessão
                                </Label>
                                <Input
                                    id="main_demand"
                                    name="main_demand"
                                    required
                                    placeholder="Ex: Ansiedade relacionada ao trabalho"
                                />
                                <InputError message={errors.main_demand} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="feedback">
                                    Feedback/observações
                                </Label>
                                <Textarea
                                    id="feedback"
                                    name="feedback"
                                    rows={3}
                                />
                                <InputError message={errors.feedback} />
                            </div>

                            <DialogFooter>
                                <Button type="submit" disabled={processing}>
                                    Registrar
                                </Button>
                            </DialogFooter>
                        </>
                    )}
                </Form>
            </DialogContent>
        </Dialog>
    );
}
