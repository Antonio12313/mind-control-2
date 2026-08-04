<?php

namespace App\Models;

use App\Enums\AppointmentStatus;
use App\Enums\BillingType;
use App\Models\Concerns\ScopedToCurrentUser;
use Database\Factories\PatientFactory;
use DateTimeInterface;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $created_by
 * @property string $name
 * @property string|null $document
 * @property Carbon|null $birth_date
 * @property string|null $phone
 * @property string|null $email
 * @property string|null $address
 * @property string|null $notes
 * @property BillingType $billing_type
 * @property string|null $insurance_name
 * @property string|null $session_price
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable(['name', 'document', 'birth_date', 'phone', 'email', 'address', 'notes', 'billing_type', 'insurance_name', 'session_price'])]
class Patient extends Model
{
    /** @use HasFactory<PatientFactory> */
    use HasFactory;

    use ScopedToCurrentUser;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'birth_date' => 'date',
            'billing_type' => BillingType::class,
            'session_price' => 'decimal:2',
        ];
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function createdBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /**
     * @return HasMany<Appointment, $this>
     */
    public function appointments(): HasMany
    {
        return $this->hasMany(Appointment::class);
    }

    /**
     * @return HasMany<FinancialEntry, $this>
     */
    public function financialEntries(): HasMany
    {
        return $this->hasMany(FinancialEntry::class);
    }

    /**
     * @return HasOne<Anamnesis, $this>
     */
    public function anamnesis(): HasOne
    {
        return $this->hasOne(Anamnesis::class);
    }

    /**
     * @return HasMany<SessionCheckin, $this>
     */
    public function sessionCheckins(): HasMany
    {
        return $this->hasMany(SessionCheckin::class);
    }

    /**
     * The soonest upcoming, non-cancelled appointment — surfaced on the
     * patients list so a receptionist can see "when are they coming back"
     * without opening the ficha.
     *
     * @return HasOne<Appointment, $this>
     */
    public function nextAppointment(): HasOne
    {
        return $this->hasOne(Appointment::class)->ofMany(
            ['scheduled_at' => 'min'],
            function ($query) {
                $query->where('scheduled_at', '>=', Carbon::now())
                    ->where('status', AppointmentStatus::Scheduled);
            },
        );
    }

    /**
     * birth_date is a date, not an instant — serialize as a plain "Y-m-d"
     * so the frontend's <input type="date"> can bind it directly, instead
     * of the default ISO instant (with a time and "Z") that field can't
     * parse as a date-only value.
     */
    protected function serializeDate(DateTimeInterface $date): string
    {
        return $date->format('Y-m-d');
    }
}
