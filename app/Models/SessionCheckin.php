<?php

namespace App\Models;

use App\Enums\SessionMoodTag;
use App\Models\Concerns\ScopedToCurrentUser;
use Database\Factories\SessionCheckinFactory;
use DateTimeInterface;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $patient_id
 * @property int|null $appointment_id
 * @property Carbon $checkin_date
 * @property SessionMoodTag $mood
 * @property SessionMoodTag $arrival_mood
 * @property SessionMoodTag $departure_mood
 * @property string $main_demand
 * @property string|null $feedback
 * @property int $created_by
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable(['patient_id', 'appointment_id', 'checkin_date', 'mood', 'arrival_mood', 'departure_mood', 'main_demand', 'feedback'])]
class SessionCheckin extends Model
{
    /** @use HasFactory<SessionCheckinFactory> */
    use HasFactory;

    use ScopedToCurrentUser;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'checkin_date' => 'date',
            'mood' => SessionMoodTag::class,
            'arrival_mood' => SessionMoodTag::class,
            'departure_mood' => SessionMoodTag::class,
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
     * @return BelongsTo<Appointment, $this>
     */
    public function appointment(): BelongsTo
    {
        return $this->belongsTo(Appointment::class);
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function createdBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /**
     * checkin_date is a date, not an instant — serialize as a plain
     * "Y-m-d" so the frontend's <input type="date"> can bind it directly,
     * instead of the default ISO instant (with a time and "Z").
     */
    protected function serializeDate(DateTimeInterface $date): string
    {
        return $date->format('Y-m-d');
    }
}
