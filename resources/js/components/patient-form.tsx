import { Form } from '@inertiajs/react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { Patient } from '@/types/clinic';
import type { RouteFormDefinition } from '@/wayfinder';

type Props = {
    patient?: Patient;
    form: RouteFormDefinition<'post' | 'put' | 'patch'>;
    submitLabel: string;
};

export default function PatientForm({ patient, form, submitLabel }: Props) {
    return (
        <Form {...form} className="max-w-2xl">
            {({ processing, errors }) => (
                <Card>
                    <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
                            <Label htmlFor="document">Documento (CPF)</Label>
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

                        <div className="grid gap-2 sm:col-span-2">
                            <Label htmlFor="notes">Observações</Label>
                            <Textarea
                                id="notes"
                                name="notes"
                                defaultValue={patient?.notes ?? ''}
                                rows={4}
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
