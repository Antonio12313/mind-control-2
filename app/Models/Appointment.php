<?php

namespace App\Models;

use App\Enums\AppointmentStatus;
use App\Models\Concerns\ScopedToCurrentUser;
use Carbon\CarbonInterface;
use Database\Factories\AppointmentFactory;
use DateTimeInterface;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $patient_id
 * @property int $professional_id
 * @property int $created_by
 * @property Carbon $scheduled_at
 * @property int $duration_minutes
 * @property AppointmentStatus $status
 * @property string|null $notes
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable(['patient_id', 'professional_id', 'scheduled_at', 'duration_minutes', 'status', 'notes'])]
class Appointment extends Model
{
    /** @use HasFactory<AppointmentFactory> */
    use HasFactory;

    use ScopedToCurrentUser;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'scheduled_at' => 'datetime',
            'status' => AppointmentStatus::class,
        ];
    }

    /**
     * The professional responsible for the appointment is its owner —
     * not necessarily whoever happened to create it (see
     * ScopedToCurrentUser); this is a single-professional-per-appointment
     * tool, so the two are always the same in practice, but this is the
     * semantically correct column to scope by.
     */
    public function ownerColumn(): string
    {
        return 'professional_id';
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
    public function professional(): BelongsTo
    {
        return $this->belongsTo(User::class, 'professional_id');
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function createdBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /**
     * @return HasOne<FinancialEntry, $this>
     */
    public function financialEntry(): HasOne
    {
        return $this->hasOne(FinancialEntry::class);
    }

    public function endsAt(): CarbonInterface
    {
        return $this->scheduled_at->addMinutes($this->duration_minutes);
    }

    /**
     * Scheduling is clinic wall-clock time, not a UTC instant: serialize
     * without a timezone marker so the browser doesn't re-shift it.
     */
    protected function serializeDate(DateTimeInterface $date): string
    {
        return $date->format('Y-m-d\TH:i:s');
    }
}
