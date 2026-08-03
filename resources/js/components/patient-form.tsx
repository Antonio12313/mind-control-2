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
import type { BillingType, Patient } from '@/types/clinic';
import type { RouteFormDefinition } from '@/wayfinder';

type Props = {
    patient?: Patient;
    form: RouteFormDefinition<'post' | 'put' | 'patch'>;
    submitLabel: string;
};

export default function PatientForm({ patient, form, submitLabel }: Props) {
    const [billingType, setBillingType] = useState<BillingType>(
        patient?.billing_type ?? 'private',
    );

    return (
        <Form {...form}>
            {({ processing, errors }) => (
                <>
                    <FormSections>
                        <FormSection
                            title="Dados pessoais"
                            description="Identificação do paciente."
                        >
                            <div className="grid gap-2 sm:col-span-2">
                                <Label htmlFor="name">Nome</Label>
                                <Input
                                    id="name"
                                    name="name"
                                    required
                                    autoFocus
                                    defaultValue={patient?.name}
                                    placeholder="Nome completo"
                                />
                                <InputError message={errors.name} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="document">
                                    Documento (CPF)
                                </Label>
                                <Input
                                    id="document"
                                    name="document"
                                    defaultValue={patient?.document ?? ''}
                                    placeholder="000.000.000-00"
                                />
                                <InputError message={errors.document} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="birth_date">
                                    Data de nascimento
                                </Label>
                                <Input
                                    id="birth_date"
                                    name="birth_date"
                                    type="date"
                                    defaultValue={patient?.birth_date ?? ''}
                                />
                                <InputError message={errors.birth_date} />
                            </div>
                        </FormSection>

                        <FormSection
                            title="Contato"
                            description="Como falar com o paciente."
                        >
                            <div className="grid gap-2">
                                <Label htmlFor="phone">Telefone</Label>
                                <Input
                                    id="phone"
                                    name="phone"
                                    defaultValue={patient?.phone ?? ''}
                                    placeholder="(00) 00000-0000"
                                />
                                <InputError message={errors.phone} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="email">Email</Label>
                                <Input
                                    id="email"
                                    name="email"
                                    type="email"
                                    defaultValue={patient?.email ?? ''}
                                    placeholder="paciente@email.com"
                                />
                                <InputError message={errors.email} />
                            </div>

                            <div className="grid gap-2 sm:col-span-2">
                                <Label htmlFor="address">Endereço</Label>
                                <Input
                                    id="address"
                                    name="address"
                                    defaultValue={patient?.address ?? ''}
                                />
                                <InputError message={errors.address} />
                            </div>
                        </FormSection>

                        <FormSection
                            title="Convênio e valor"
                            description="De onde vem o pagamento e quanto custa a sessão. Isso define como a consulta entra no financeiro quando for concluída."
                        >
                            <div className="grid gap-2 sm:col-span-2">
                                <Label htmlFor="billing_type">
                                    Tipo de atendimento
                                </Label>
                                <Select
                                    value={billingType}
                                    onValueChange={(value) =>
                                        setBillingType(value as BillingType)
                                    }
                                >
                                    <SelectTrigger
                                        id="billing_type"
                                        className="w-full"
                                    >
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="private">
                                            Particular
                                        </SelectItem>
                                        <SelectItem value="insurance">
                                            Plano de saúde
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                                <input
                                    type="hidden"
                                    name="billing_type"
                                    value={billingType}
                                />
                                <InputError message={errors.billing_type} />
                            </div>

                            {billingType === 'insurance' && (
                                <div className="grid gap-2 sm:col-span-2">
                                    <Label htmlFor="insurance_name">
                                        Nome do convênio
                                    </Label>
                                    <Input
                                        id="insurance_name"
                                        name="insurance_name"
                                        defaultValue={
                                            patient?.insurance_name ?? ''
                                        }
                                        placeholder="Ex: Bradesco Saúde"
                                    />
                                    <InputError
                                        message={errors.insurance_name}
                                    />
                                </div>
                            )}

                            <div className="grid gap-2">
                                <Label htmlFor="session_price">
                                    Valor da sessão (R$)
                                </Label>
                                <Input
                                    id="session_price"
                                    name="session_price"
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    defaultValue={patient?.session_price ?? ''}
                                    placeholder="200.00"
                                />
                                <InputError message={errors.session_price} />
                            </div>
                        </FormSection>

                        <FormSection
                            title="Observações"
                            description="Anotações gerais sobre o paciente."
                        >
                            <div className="grid gap-2 sm:col-span-2">
                                <Textarea
                                    id="notes"
                                    name="notes"
                                    defaultValue={patient?.notes ?? ''}
                                    rows={4}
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
