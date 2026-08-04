import { Form } from '@inertiajs/react';
import { useState } from 'react';
import {
    FormActions,
    FormSection,
    FormSections,
} from '@/components/form-section';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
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
import { APPOINTMENT_STATUSES } from '@/lib/appointment-status';
import type { Appointment, AppointmentStatus, Patient } from '@/types/clinic';
import type { RouteFormDefinition } from '@/wayfinder';

function toDatetimeLocal(value: string): string {
    return value.slice(0, 16);
}

type Props = {
    appointment?: Appointment;
    patients: Patient[];
    defaultPatientId?: number | null;
    form: RouteFormDefinition<'post' | 'put' | 'patch'>;
    submitLabel: string;
};

export default function AppointmentForm({
    appointment,
    patients,
    defaultPatientId,
    form,
    submitLabel,
}: Props) {
    const [patientId, setPatientId] = useState(
        appointment
            ? String(appointment.patient_id)
            : (defaultPatientId?.toString() ?? ''),
    );
    const [status, setStatus] = useState<AppointmentStatus>(
        appointment?.status ?? 'scheduled',
    );

    return (
        <Form {...form}>
            {({ processing, errors }) => (
                <>
                    <FormSections>
                        <FormSection
                            title="Consulta"
                            description="Paciente, data e duração do atendimento."
                        >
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
                                <Label htmlFor="scheduled_at">
                                    Data e hora
                                </Label>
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
                        </FormSection>

                        {appointment && (
                            <FormSection
                                title="Status"
                                description="Marcar como concluída lança o valor da sessão no financeiro."
                            >
                                <div className="grid gap-2 sm:col-span-2">
                                    <Select
                                        value={status}
                                        onValueChange={(value) =>
                                            setStatus(
                                                value as AppointmentStatus,
                                            )
                                        }
                                    >
                                        <SelectTrigger
                                            id="status"
                                            className="w-full"
                                        >
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {APPOINTMENT_STATUSES.map(
                                                (item) => (
                                                    <SelectItem
                                                        key={item.value}
                                                        value={item.value}
                                                    >
                                                        {item.label}
                                                    </SelectItem>
                                                ),
                                            )}
                                        </SelectContent>
                                    </Select>
                                    <input
                                        type="hidden"
                                        name="status"
                                        value={status}
                                    />
                                    <InputError message={errors.status} />
                                </div>
                            </FormSection>
                        )}

                        <FormSection
                            title="Observações"
                            description="Anotações sobre a consulta."
                        >
                            <div className="grid gap-2 sm:col-span-2">
                                <Textarea
                                    id="notes"
                                    name="notes"
                                    rows={4}
                                    defaultValue={appointment?.notes ?? ''}
                                    aria-label="Observações"
                                />
                                <InputError message={errors.notes} />
                            </div>
                        </FormSection>

                        <FormActions>
                            <Button type="submit" disabled={processing}>
                                {submitLabel}
                            </Button>
                        </FormActions>
                    </FormSections>
                </>
            )}
        </Form>
    );
}
