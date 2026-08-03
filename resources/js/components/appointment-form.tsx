import { Form } from '@inertiajs/react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
    professionals: { id: number; name: string }[];
    form: RouteFormDefinition<'post' | 'put' | 'patch'>;
    submitLabel: string;
};

export default function AppointmentForm({
    appointment,
    patients,
    professionals,
    form,
    submitLabel,
}: Props) {
    return (
        <Form {...form} className="max-w-xl space-y-6">
            {({ processing, errors }) => (
                <>
                    <div className="grid gap-2">
                        <Label htmlFor="patient_id">Paciente</Label>
                        <select
                            id="patient_id"
                            name="patient_id"
                            required
                            defaultValue={appointment?.patient_id ?? ''}
                            className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 md:text-sm"
                        >
                            <option value="" disabled>
                                Selecione um paciente
                            </option>
                            {patients.map((patient) => (
                                <option key={patient.id} value={patient.id}>
                                    {patient.name}
                                </option>
                            ))}
                        </select>
                        <InputError message={errors.patient_id} />
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="professional_id">Profissional</Label>
                        <select
                            id="professional_id"
                            name="professional_id"
                            required
                            defaultValue={appointment?.professional_id ?? ''}
                            className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 md:text-sm"
                        >
                            <option value="" disabled>
                                Selecione um profissional
                            </option>
                            {professionals.map((professional) => (
                                <option
                                    key={professional.id}
                                    value={professional.id}
                                >
                                    {professional.name}
                                </option>
                            ))}
                        </select>
                        <InputError message={errors.professional_id} />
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
                                    ? toDatetimeLocal(appointment.scheduled_at)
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
                            defaultValue={appointment?.duration_minutes ?? 30}
                        />
                        <InputError message={errors.duration_minutes} />
                    </div>

                    {appointment && (
                        <div className="grid gap-2">
                            <Label htmlFor="status">Status</Label>
                            <select
                                id="status"
                                name="status"
                                required
                                defaultValue={appointment.status}
                                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 md:text-sm"
                            >
                                {STATUSES.map((status) => (
                                    <option
                                        key={status.value}
                                        value={status.value}
                                    >
                                        {status.label}
                                    </option>
                                ))}
                            </select>
                            <InputError message={errors.status} />
                        </div>
                    )}

                    <div className="grid gap-2">
                        <Label htmlFor="notes">Observações</Label>
                        <textarea
                            id="notes"
                            name="notes"
                            rows={4}
                            defaultValue={appointment?.notes ?? ''}
                            className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-base shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 md:text-sm"
                        />
                        <InputError message={errors.notes} />
                    </div>

                    <Button type="submit" disabled={processing}>
                        {submitLabel}
                    </Button>
                </>
            )}
        </Form>
    );
}
