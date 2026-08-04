<?php

namespace App\Models;

use App\Enums\EducationLevel;
use App\Enums\MaritalStatus;
use App\Enums\RaceColor;
use App\Models\Concerns\ScopedToCurrentUser;
use Database\Factories\AnamnesisFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $patient_id
 * @property string|null $social_name
 * @property int $age
 * @property string|null $gender
 * @property EducationLevel|null $education_level
 * @property string|null $occupation
 * @property MaritalStatus|null $marital_status
 * @property RaceColor|null $race_color
 * @property array<int, array{name: string, age: int|null, relationship: string|null, occupation: string|null, in_psychological_treatment: bool}>|null $family_composition
 * @property string|null $main_complaint
 * @property string|null $complaint_since
 * @property string|null $complaint_situations
 * @property string|null $support_network
 * @property bool $had_previous_treatment
 * @property string|null $previous_treatment_duration
 * @property string|null $psychotherapy_expectations
 * @property string|null $life_goals
 * @property string|null $current_treatment_medication
 * @property string|null $alcohol_drug_use
 * @property bool $frequent_crying
 * @property bool $sadness_or_loneliness_complaint
 * @property bool $organized_thinking
 * @property bool $coherent_language
 * @property bool $suicide_risk
 * @property string|null $perception_notes
 * @property array<string, mixed>|null $extra_fields
 * @property int $created_by
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable([
    'social_name', 'age', 'gender', 'education_level', 'occupation', 'marital_status', 'race_color',
    'family_composition', 'main_complaint', 'complaint_since', 'complaint_situations', 'support_network',
    'had_previous_treatment', 'previous_treatment_duration', 'psychotherapy_expectations', 'life_goals',
    'current_treatment_medication', 'alcohol_drug_use', 'frequent_crying', 'sadness_or_loneliness_complaint',
    'organized_thinking', 'coherent_language', 'suicide_risk', 'perception_notes', 'extra_fields',
])]
class Anamnesis extends Model
{
    /** @use HasFactory<AnamnesisFactory> */
    use HasFactory;

    use ScopedToCurrentUser;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'education_level' => EducationLevel::class,
            'marital_status' => MaritalStatus::class,
            'race_color' => RaceColor::class,
            'family_composition' => 'array',
            'extra_fields' => 'array',
            'had_previous_treatment' => 'boolean',
            'frequent_crying' => 'boolean',
            'sadness_or_loneliness_complaint' => 'boolean',
            'organized_thinking' => 'boolean',
            'coherent_language' => 'boolean',
            'suicide_risk' => 'boolean',
        ];
    }

    /**
     * @return BelongsTo<Patient, $this>
     */
    public function patient(): BelongsTo
    {
        return $this->belongsTo(Patient::class);
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function createdBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}
