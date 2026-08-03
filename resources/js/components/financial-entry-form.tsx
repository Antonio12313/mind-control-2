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
import type {
    FinancialCategory,
    FinancialEntry,
    FinancialEntryStatus,
    FinancialEntryType,
    Patient,
    PaymentMethod,
} from '@/types/clinic';
import type { RouteFormDefinition } from '@/wayfinder';

const TYPES: { value: FinancialEntryType; label: string }[] = [
    { value: 'income', label: 'Receita' },
    { value: 'expense', label: 'Despesa' },
];

const CATEGORIES: { value: FinancialCategory; label: string }[] = [
    { value: 'consultation_fee', label: 'Consulta' },
    { value: 'rent', label: 'Aluguel do consultório' },
    { value: 'clinical_supervision', label: 'Supervisão clínica' },
    {
        value: 'professional_board',
        label: 'Anuidade de conselho profissional',
    },
    { value: 'materials', label: 'Materiais' },
    { value: 'other', label: 'Outro' },
];

const PAYMENT_METHODS: { value: PaymentMethod; label: string }[] = [
    { value: 'cash', label: 'Dinheiro' },
    { value: 'pix', label: 'Pix' },
    { value: 'card', label: 'Cartão' },
    { value: 'bank_transfer', label: 'Transferência' },
    { value: 'boleto', label: 'Boleto' },
    { value: 'other', label: 'Outro' },
];

const STATUSES: { value: FinancialEntryStatus; label: string }[] = [
    { value: 'pending', label: 'Pendente' },
    { value: 'paid', label: 'Pago' },
    { value: 'cancelled', label: 'Cancelado' },
];

type Props = {
    entry?: FinancialEntry;
    patients: Patient[];
    form: RouteFormDefinition<'post' | 'put' | 'patch'>;
    submitLabel: string;
};

export default function FinancialEntryForm({
    entry,
    patients,
    form,
    submitLabel,
}: Props) {
    const [type, setType] = useState<FinancialEntryType>(
        entry?.type ?? 'expense',
    );
    const [category, setCategory] = useState<FinancialCategory>(
        entry?.category ?? 'materials',
    );
    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | ''>(
        entry?.payment_method ?? '',
    );
    const [status, setStatus] = useState<FinancialEntryStatus>(
        entry?.status ?? 'pending',
    );
    const [patientId, setPatientId] = useState(
        entry?.patient_id ? String(entry.patient_id) : '',
    );

    return (
        <Form {...form}>
            {({ processing, errors }) => (
                <>
                    <FormSections>
                        <FormSection
                            title="Lançamento"
                            description="O que é e quanto vale."
                        >
                            <div className="grid gap-2">
                                <Label htmlFor="type">Tipo</Label>
                                <Select
                                    value={type}
                                    onValueChange={(value) =>
                                        setType(value as FinancialEntryType)
                                    }
                                >
                                    <SelectTrigger id="type" className="w-full">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {TYPES.map((item) => (
                                            <SelectItem
                                                key={item.value}
                                                value={item.value}
                                            >
                                                {item.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <input type="hidden" name="type" value={type} />
                                <InputError message={errors.type} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="category">Categoria</Label>
                                <Select
                                    value={category}
                                    onValueChange={(value) =>
                                        setCategory(value as FinancialCategory)
                                    }
                                >
                                    <SelectTrigger
                                        id="category"
                                        className="w-full"
                                    >
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {CATEGORIES.map((item) => (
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
                                    name="category"
                                    value={category}
                                />
                                <InputError message={errors.category} />
                            </div>

                            <div className="grid gap-2 sm:col-span-2">
                                <Label htmlFor="description">Descrição</Label>
                                <Input
                                    id="description"
                                    name="description"
                                    required
                                    autoFocus
                                    defaultValue={entry?.description}
                                    placeholder="Ex: Aluguel do consultório - agosto"
                                />
                                <InputError message={errors.description} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="amount">Valor (R$)</Label>
                                <Input
                                    id="amount"
                                    name="amount"
                                    type="number"
                                    step="0.01"
                                    min="0.01"
                                    required
                                    defaultValue={entry?.amount ?? ''}
                                    placeholder="200.00"
                                />
                                <InputError message={errors.amount} />
                            </div>
                        </FormSection>

                        <FormSection
                            title="Pagamento"
                            description="Forma, situação e datas do pagamento."
                        >
                            <div className="grid gap-2">
                                <Label htmlFor="payment_method">
                                    Forma de pagamento
                                </Label>
                                <Select
                                    value={paymentMethod || undefined}
                                    onValueChange={(value) =>
                                        setPaymentMethod(value as PaymentMethod)
                                    }
                                >
                                    <SelectTrigger
                                        id="payment_method"
                                        className="w-full"
                                    >
                                        <SelectValue placeholder="Não definida" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {PAYMENT_METHODS.map((item) => (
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
                                    name="payment_method"
                                    value={paymentMethod}
                                />
                                <InputError message={errors.payment_method} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="status">Status</Label>
                                <Select
                                    value={status}
                                    onValueChange={(value) =>
                                        setStatus(value as FinancialEntryStatus)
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

                            <div className="grid gap-2">
                                <Label htmlFor="due_date">Vencimento</Label>
                                <Input
                                    id="due_date"
                                    name="due_date"
                                    type="date"
                                    defaultValue={entry?.due_date ?? ''}
                                />
                                <InputError message={errors.due_date} />
                            </div>

                            {status === 'paid' && (
                                <div className="grid gap-2">
                                    <Label htmlFor="paid_at">
                                        Data do pagamento
                                    </Label>
                                    <Input
                                        id="paid_at"
                                        name="paid_at"
                                        type="date"
                                        defaultValue={entry?.paid_at ?? ''}
                                    />
                                    <InputError message={errors.paid_at} />
                                </div>
                            )}
                        </FormSection>

                        <FormSection
                            title="Paciente"
                            description="Vincule a um paciente quando for receita de consulta."
                        >
                            <div className="grid gap-2 sm:col-span-2">
                                <Label htmlFor="patient_id">Paciente</Label>
                                <Select
                                    value={patientId || 'none'}
                                    onValueChange={(value) =>
                                        setPatientId(
                                            value === 'none' ? '' : value,
                                        )
                                    }
                                >
                                    <SelectTrigger
                                        id="patient_id"
                                        className="w-full"
                                    >
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="none">
                                            Nenhum
                                        </SelectItem>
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
                        </FormSection>

                        <FormSection
                            title="Observações"
                            description="Anotações adicionais sobre o lançamento."
                        >
                            <div className="grid gap-2 sm:col-span-2">
                                <Textarea
                                    id="notes"
                                    name="notes"
                                    rows={4}
                                    defaultValue={entry?.notes ?? ''}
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
