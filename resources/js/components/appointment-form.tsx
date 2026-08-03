import { Form } from '@inertiajs/react';
import { useState } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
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
import type { Appointment, AppointmentStatus, Patient } from '@/types/clinic';
import type { RouteFormDefinition } from '@/wayfinder';

const STATUSES: { value: AppointmentStatus; label: string }[] = [
    { value: 'scheduled', label: 'Agendado' },
    { value: 'completed', label: 'Concluído' },
    { value: 'cancelled', label: 'Cancelado' },
    { value: 'no_show', label: 'Faltou' },
];

function toDatetimeLocal(value: string): string {
    return value.slice(0, 16);
}

type Props = {
    appointment?: Appointment;
    patients: Patient[];
    form: RouteFormDefinition<'post' | 'put' | 'patch'>;
    submitLabel: string;
};

export default function AppointmentForm({
    appointment,
    patients,
    form,
    submitLabel,
}: Props) {
    const [patientId, setPatientId] = useState(
        appointment ? String(appointment.patient_id) : '',
    );
    const [status, setStatus] = useState<AppointmentStatus>(
        appointment?.status ?? 'scheduled',
    );

    return (
        <Form {...form} className="max-w-2xl">
            {({ processing, errors }) => (
                <Card>
                    <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="grid gap-2 sm:col-span-2">
                            <Label htmlFor="patient_id">Paciente</Label>
                            <Select
                                value={patientId}
                                onValueChange={setPatientId}
                            >
                                <SelectTrigger
                                    id="patient_id"
                                    className="w-full"
                                >
                                    <SelectValue placeholder="Selecione um paciente" />
                                </SelectTrigger>
                                <SelectContent>
                                    {patients.map((patient) => (
                                        <SelectItem
                                            key={patient.id}
                                            value={String(patient.id)}
                                        >
                                            {patient.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <input
                                type="hidden"
                                name="patient_id"
                                value={patientId}
                            />
                            <InputError message={errors.patient_id} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="scheduled_at">Data e hora</Label>
                            <Input
                                id="scheduled_at"
                                name="scheduled_at"
                                type="datetime-local"
                                required
                                defaultValue={
                                    appointment
                                        ? toDatetimeLocal(
                                              appointment.scheduled_at,
                                          )
                                        : ''
                                }
                            />
                            <InputError message={errors.scheduled_at} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="duration_minutes">
                                Duração (minutos)
                            </Label>
                            <Input
                                id="duration_minutes"
                                name="duration_minutes"
                                type="number"
                                min={5}
                                max={480}
                                required
                                defaultValue={
                                    appointment?.duration_minutes ?? 30
                                }
                            />
                            <InputError message={errors.duration_minutes} />
                        </div>

                        {appointment && (
                            <div className="grid gap-2 sm:col-span-2">
                                <Label htmlFor="status">Status</Label>
                                <Select
                                    value={status}
                                    onValueChange={(value) =>
                                        setStatus(value as AppointmentStatus)
                                    }
                                >
                                    <SelectTrigger
                                        id="status"
                                        className="w-full"
                                    >
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {STATUSES.map((item) => (
                                            <SelectItem
                                                key={item.value}
                                                value={item.value}
                                            >
                                                {item.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <input
                                    type="hidden"
                                    name="status"
                                    value={status}
                                />
                                <InputError message={errors.status} />
                            </div>
                        )}

                        <div className="grid gap-2 sm:col-span-2">
                            <Label htmlFor="notes">Observações</Label>
                            <Textarea
                                id="notes"
                                name="notes"
                                rows={4}
                                defaultValue={appointment?.notes ?? ''}
                            />
                            <InputError message={errors.notes} />
                        </div>
                    </CardContent>

                    <CardFooter className="justify-end gap-2 border-t pt-6">
                        <Button type="submit" disabled={processing}>
                            {submitLabel}
                        </Button>
                    </CardFooter>
                </Card>
            )}
        </Form>
    );
}
