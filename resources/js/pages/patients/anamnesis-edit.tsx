import { Form, Head } from '@inertiajs/react';
import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import AnamnesisController from '@/actions/App/Http/Controllers/AnamnesisController';
import {
    FormActions,
    FormSection,
    FormSections,
} from '@/components/form-section';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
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
import {
    EDUCATION_LEVELS,
    MARITAL_STATUSES,
    RACE_COLORS,
} from '@/lib/anamnesis-options';
import { index as patientsIndex } from '@/routes/patients';
import type {
    Anamnesis,
    EducationLevel,
    FamilyMember,
    MaritalStatus,
    Patient,
    RaceColor,
} from '@/types/clinic';

type Props = {
    patient: Patient;
    anamnesis: Anamnesis | null;
};

export default function PatientsAnamnesisEdit({ patient, anamnesis }: Props) {
    const [family, setFamily] = useState<FamilyMember[]>(
        anamnesis?.family_composition ?? [],
    );
    const [hadPreviousTreatment, setHadPreviousTreatment] = useState(
        anamnesis?.had_previous_treatment ?? false,
    );
    const [educationLevel, setEducationLevel] = useState<EducationLevel | ''>(
        anamnesis?.education_level ?? '',
    );
    const [maritalStatus, setMaritalStatus] = useState<MaritalStatus | ''>(
        anamnesis?.marital_status ?? '',
    );
    const [raceColor, setRaceColor] = useState<RaceColor | ''>(
        anamnesis?.race_color ?? '',
    );

    function addFamilyMember() {
        setFamily([
            ...family,
            {
                name: '',
                age: null,
                relationship: null,
                occupation: null,
                in_psychological_treatment: false,
            },
        ]);
    }

    function removeFamilyMember(index: number) {
        setFamily(family.filter((_, i) => i !== index));
    }

    return (
        <>
            <Head title={`Anamnese — ${patient.name}`} />

            <div className="space-y-6 p-4">
                <Heading
                    title="Anamnese"
                    description={`${patient.name} · nascimento: ${patient.birth_date ?? 'não informado'}`}
                />

                <Form {...AnamnesisController.update.form(patient.id)}>
                    {({ processing, errors }) => (
                        <>
                            <FormSections>
                                <FormSection
                                    title="Identificação"
                                    description="Dados complementares aos do cadastro do paciente."
                                >
                                    <div className="grid gap-2">
                                        <Label htmlFor="social_name">
                                            Nome social
                                        </Label>
                                        <Input
                                            id="social_name"
                                            name="social_name"
                                            defaultValue={
                                                anamnesis?.social_name ?? ''
                                            }
                                        />
                                        <InputError
                                            message={errors.social_name}
                                        />
                                    </div>

                                    <div className="grid gap-2">
                                        <Label htmlFor="age">Idade</Label>
                                        <Input
                                            id="age"
                                            name="age"
                                            type="number"
                                            min={0}
                                            max={120}
                                            required
                                            defaultValue={anamnesis?.age ?? ''}
                                        />
                                        <InputError message={errors.age} />
                                    </div>

                                    <div className="grid gap-2">
                                        <Label htmlFor="gender">Gênero</Label>
                                        <Input
                                            id="gender"
                                            name="gender"
                                            defaultValue={
                                                anamnesis?.gender ?? ''
                                            }
                                        />
                                        <InputError message={errors.gender} />
                                    </div>

                                    <div className="grid gap-2">
                                        <Label htmlFor="education_level">
                                            Escolaridade
                                        </Label>
                                        <Select
                                            value={educationLevel}
                                            onValueChange={(value) =>
                                                setEducationLevel(
                                                    value as EducationLevel,
                                                )
                                            }
                                        >
                                            <SelectTrigger
                                                id="education_level"
                                                className="w-full"
                                            >
                                                <SelectValue placeholder="Selecione" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {EDUCATION_LEVELS.map(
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
                                            name="education_level"
                                            value={educationLevel}
                                        />
                                        <InputError
                                            message={errors.education_level}
                                        />
                                    </div>

                                    <div className="grid gap-2">
                                        <Label htmlFor="occupation">
                                            Profissão/ocupação
                                        </Label>
                                        <Input
                                            id="occupation"
                                            name="occupation"
                                            defaultValue={
                                                anamnesis?.occupation ?? ''
                                            }
                                        />
                                        <InputError
                                            message={errors.occupation}
                                        />
                                    </div>

                                    <div className="grid gap-2">
                                        <Label htmlFor="marital_status">
                                            Estado civil
                                        </Label>
                                        <Select
                                            value={maritalStatus}
                                            onValueChange={(value) =>
                                                setMaritalStatus(
                                                    value as MaritalStatus,
                                                )
                                            }
                                        >
                                            <SelectTrigger
                                                id="marital_status"
                                                className="w-full"
                                            >
                                                <SelectValue placeholder="Selecione" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {MARITAL_STATUSES.map(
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
                                            name="marital_status"
                                            value={maritalStatus}
                                        />
                                        <InputError
                                            message={errors.marital_status}
                                        />
                                    </div>

                                    <div className="grid gap-2">
                                        <Label htmlFor="race_color">
                                            Raça/cor
                                        </Label>
                                        <Select
                                            value={raceColor}
                                            onValueChange={(value) =>
                                                setRaceColor(value as RaceColor)
                                            }
                                        >
                                            <SelectTrigger
                                                id="race_color"
                                                className="w-full"
                                            >
                                                <SelectValue placeholder="Selecione" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {RACE_COLORS.map((item) => (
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
                                            name="race_color"
                                            value={raceColor}
                                        />
                                        <InputError
                                            message={errors.race_color}
                                        />
                                    </div>
                                </FormSection>

                                <FormSection
                                    title="Composição familiar"
                                    description="Quem mora com o paciente ou compõe seu núcleo familiar."
                                >
                                    <div className="space-y-4 sm:col-span-2">
                                        {family.map((member, index) => (
                                            <div
                                                key={index}
                                                className="grid grid-cols-1 gap-3 rounded-lg border border-border p-4 sm:grid-cols-2"
                                            >
                                                <div className="grid gap-2">
                                                    <Label>Nome</Label>
                                                    <Input
                                                        name={`family_composition[${index}][name]`}
                                                        defaultValue={
                                                            member.name
                                                        }
                                                        required
                                                    />
                                                </div>
                                                <div className="grid gap-2">
                                                    <Label>Idade</Label>
                                                    <Input
                                                        type="number"
                                                        name={`family_composition[${index}][age]`}
                                                        defaultValue={
                                                            member.age ?? ''
                                                        }
                                                    />
                                                </div>
                                                <div className="grid gap-2">
                                                    <Label>Parentesco</Label>
                                                    <Input
                                                        name={`family_composition[${index}][relationship]`}
                                                        defaultValue={
                                                            member.relationship ??
                                                            ''
                                                        }
                                                    />
                                                </div>
                                                <div className="grid gap-2">
                                                    <Label>
                                                        Profissão/ocupação
                                                    </Label>
                                                    <Input
                                                        name={`family_composition[${index}][occupation]`}
                                                        defaultValue={
                                                            member.occupation ??
                                                            ''
                                                        }
                                                    />
                                                </div>
                                                <div className="flex items-center gap-2 sm:col-span-2">
                                                    <input
                                                        type="hidden"
                                                        name={`family_composition[${index}][in_psychological_treatment]`}
                                                        value="0"
                                                    />
                                                    <Checkbox
                                                        id={`family_composition_${index}_in_psychological_treatment`}
                                                        name={`family_composition[${index}][in_psychological_treatment]`}
                                                        value="1"
                                                        defaultChecked={
                                                            member.in_psychological_treatment
                                                        }
                                                    />
                                                    <Label
                                                        htmlFor={`family_composition_${index}_in_psychological_treatment`}
                                                    >
                                                        Faz atendimento
                                                        psicológico
                                                    </Label>
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="sm"
                                                        className="ml-auto text-destructive hover:text-destructive"
                                                        onClick={() =>
                                                            removeFamilyMember(
                                                                index,
                                                            )
                                                        }
                                                    >
                                                        <Trash2 />
                                                        Remover
                                                    </Button>
                                                </div>
                                            </div>
                                        ))}

                                        <Button
                                            type="button"
                                            variant="secondary"
                                            size="sm"
                                            onClick={addFamilyMember}
                                        >
                                            + Adicionar membro
                                        </Button>
                                    </div>
                                </FormSection>

                                <FormSection
                                    title="Demandas"
                                    description="O que trouxe o paciente à terapia, expectativas e histórico."
                                >
                                    <div className="grid gap-2 sm:col-span-2">
                                        <Label htmlFor="main_complaint">
                                            Queixa principal
                                        </Label>
                                        <Textarea
                                            id="main_complaint"
                                            name="main_complaint"
                                            rows={3}
                                            defaultValue={
                                                anamnesis?.main_complaint ?? ''
                                            }
                                        />
                                        <InputError
                                            message={errors.main_complaint}
                                        />
                                    </div>

                                    <div className="grid gap-2">
                                        <Label htmlFor="complaint_since">
                                            Desde quando
                                        </Label>
                                        <Input
                                            id="complaint_since"
                                            name="complaint_since"
                                            placeholder="Ex: 6 meses"
                                            defaultValue={
                                                anamnesis?.complaint_since ?? ''
                                            }
                                        />
                                        <InputError
                                            message={errors.complaint_since}
                                        />
                                    </div>

                                    <div className="grid gap-2 sm:col-span-2">
                                        <Label htmlFor="complaint_situations">
                                            Situações onde percebe
                                        </Label>
                                        <Textarea
                                            id="complaint_situations"
                                            name="complaint_situations"
                                            rows={2}
                                            defaultValue={
                                                anamnesis?.complaint_situations ??
                                                ''
                                            }
                                        />
                                        <InputError
                                            message={
                                                errors.complaint_situations
                                            }
                                        />
                                    </div>

                                    <div className="grid gap-2 sm:col-span-2">
                                        <Label htmlFor="support_network">
                                            Rede de apoio
                                        </Label>
                                        <Textarea
                                            id="support_network"
                                            name="support_network"
                                            rows={2}
                                            defaultValue={
                                                anamnesis?.support_network ?? ''
                                            }
                                        />
                                        <InputError
                                            message={errors.support_network}
                                        />
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <input
                                            type="hidden"
                                            name="had_previous_treatment"
                                            value={
                                                hadPreviousTreatment ? '1' : '0'
                                            }
                                        />
                                        <Checkbox
                                            id="had_previous_treatment"
                                            checked={hadPreviousTreatment}
                                            onCheckedChange={(checked) =>
                                                setHadPreviousTreatment(
                                                    checked === true,
                                                )
                                            }
                                        />
                                        <Label htmlFor="had_previous_treatment">
                                            Já fez acompanhamento antes
                                        </Label>
                                    </div>

                                    {hadPreviousTreatment && (
                                        <div className="grid gap-2">
                                            <Label htmlFor="previous_treatment_duration">
                                                Por quanto tempo
                                            </Label>
                                            <Input
                                                id="previous_treatment_duration"
                                                name="previous_treatment_duration"
                                                defaultValue={
                                                    anamnesis?.previous_treatment_duration ??
                                                    ''
                                                }
                                            />
                                        </div>
                                    )}

                                    <div className="grid gap-2 sm:col-span-2">
                                        <Label htmlFor="psychotherapy_expectations">
                                            O que espera da psicoterapia
                                        </Label>
                                        <Textarea
                                            id="psychotherapy_expectations"
                                            name="psychotherapy_expectations"
                                            rows={2}
                                            defaultValue={
                                                anamnesis?.psychotherapy_expectations ??
                                                ''
                                            }
                                        />
                                    </div>

                                    <div className="grid gap-2 sm:col-span-2">
                                        <Label htmlFor="life_goals">
                                            Objetivos de vida
                                        </Label>
                                        <Textarea
                                            id="life_goals"
                                            name="life_goals"
                                            rows={2}
                                            defaultValue={
                                                anamnesis?.life_goals ?? ''
                                            }
                                        />
                                    </div>

                                    <div className="grid gap-2 sm:col-span-2">
                                        <Label htmlFor="current_treatment_medication">
                                            Tratamento/medicação em uso
                                        </Label>
                                        <Textarea
                                            id="current_treatment_medication"
                                            name="current_treatment_medication"
                                            rows={2}
                                            defaultValue={
                                                anamnesis?.current_treatment_medication ??
                                                ''
                                            }
                                        />
                                    </div>

                                    <div className="grid gap-2 sm:col-span-2">
                                        <Label htmlFor="alcohol_drug_use">
                                            Uso de álcool/drogas
                                        </Label>
                                        <Textarea
                                            id="alcohol_drug_use"
                                            name="alcohol_drug_use"
                                            rows={2}
                                            defaultValue={
                                                anamnesis?.alcohol_drug_use ??
                                                ''
                                            }
                                        />
                                    </div>
                                </FormSection>

                                <FormSection
                                    title="Percepções durante o atendimento"
                                    description="Observações clínicas do profissional."
                                >
                                    <div className="flex items-center gap-2">
                                        <input
                                            type="hidden"
                                            name="frequent_crying"
                                            value="0"
                                        />
                                        <Checkbox
                                            id="frequent_crying"
                                            name="frequent_crying"
                                            value="1"
                                            defaultChecked={
                                                anamnesis?.frequent_crying ??
                                                false
                                            }
                                        />
                                        <Label htmlFor="frequent_crying">
                                            Choro frequente
                                        </Label>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <input
                                            type="hidden"
                                            name="sadness_or_loneliness_complaint"
                                            value="0"
                                        />
                                        <Checkbox
                                            id="sadness_or_loneliness_complaint"
                                            name="sadness_or_loneliness_complaint"
                                            value="1"
                                            defaultChecked={
                                                anamnesis?.sadness_or_loneliness_complaint ??
                                                false
                                            }
                                        />
                                        <Label htmlFor="sadness_or_loneliness_complaint">
                                            Queixa de tristeza/solidão
                                        </Label>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <input
                                            type="hidden"
                                            name="organized_thinking"
                                            value="0"
                                        />
                                        <Checkbox
                                            id="organized_thinking"
                                            name="organized_thinking"
                                            value="1"
                                            defaultChecked={
                                                anamnesis?.organized_thinking ??
                                                true
                                            }
                                        />
                                        <Label htmlFor="organized_thinking">
                                            Pensamento organizado
                                        </Label>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <input
                                            type="hidden"
                                            name="coherent_language"
                                            value="0"
                                        />
                                        <Checkbox
                                            id="coherent_language"
                                            name="coherent_language"
                                            value="1"
                                            defaultChecked={
                                                anamnesis?.coherent_language ??
                                                true
                                            }
                                        />
                                        <Label htmlFor="coherent_language">
                                            Linguagem coerente
                                        </Label>
                                    </div>

                                    <div className="flex items-center gap-2 sm:col-span-2">
                                        <input
                                            type="hidden"
                                            name="suicide_risk"
                                            value="0"
                                        />
                                        <Checkbox
                                            id="suicide_risk"
                                            name="suicide_risk"
                                            value="1"
                                            defaultChecked={
                                                anamnesis?.suicide_risk ?? false
                                            }
                                        />
                                        <Label
                                            htmlFor="suicide_risk"
                                            className="text-destructive"
                                        >
                                            Risco de suicídio
                                        </Label>
                                    </div>

                                    <div className="grid gap-2 sm:col-span-2">
                                        <Label htmlFor="perception_notes">
                                            Observações
                                        </Label>
                                        <Textarea
                                            id="perception_notes"
                                            name="perception_notes"
                                            rows={3}
                                            defaultValue={
                                                anamnesis?.perception_notes ??
                                                ''
                                            }
                                        />
                                    </div>
                                </FormSection>

                                <FormActions>
                                    <Button type="submit" disabled={processing}>
                                        Salvar anamnese
                                    </Button>
                                </FormActions>
                            </FormSections>
                        </>
                    )}
                </Form>
            </div>
        </>
    );
}

PatientsAnamnesisEdit.layout = {
    breadcrumbs: [
        { title: 'Pacientes', href: patientsIndex() },
        { title: 'Anamnese', href: patientsIndex() },
    ],
};
