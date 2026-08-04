<?php

namespace App\Models;

use App\Enums\FinancialCategory;
use App\Enums\FinancialEntryStatus;
use App\Enums\FinancialEntryType;
use App\Enums\PaymentMethod;
use App\Models\Concerns\ScopedToCurrentUser;
use Database\Factories\FinancialEntryFactory;
use DateTimeInterface;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property FinancialEntryType $type
 * @property FinancialCategory $category
 * @property string $description
 * @property string $amount
 * @property PaymentMethod|null $payment_method
 * @property FinancialEntryStatus $status
 * @property Carbon|null $due_date
 * @property Carbon|null $paid_at
 * @property int|null $patient_id
 * @property int|null $appointment_id
 * @property int $created_by
 * @property string|null $notes
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable(['type', 'category', 'description', 'amount', 'payment_method', 'status', 'due_date', 'paid_at', 'patient_id', 'notes'])]
class FinancialEntry extends Model
{
    /** @use HasFactory<FinancialEntryFactory> */
    use HasFactory;

    use ScopedToCurrentUser;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'type' => FinancialEntryType::class,
            'category' => FinancialCategory::class,
            'payment_method' => PaymentMethod::class,
            'status' => FinancialEntryStatus::class,
            'amount' => 'decimal:2',
            'due_date' => 'date',
            'paid_at' => 'date',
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
     * due_date/paid_at are dates, not instants — serialize as a plain
     * "Y-m-d" so the frontend's <input type="date"> can bind them
     * directly, instead of the default ISO instant (with a time and "Z").
     */
    protected function serializeDate(DateTimeInterface $date): string
    {
        return $date->format('Y-m-d');
    }
}
