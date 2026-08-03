<?php

namespace Tests\Unit\Services;

use App\Enums\AppointmentStatus;
use App\Models\Appointment;
use App\Models\Patient;
use App\Models\User;
use App\Services\AppointmentService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Illuminate\Validation\ValidationException;
use Tests\TestCase;

class AppointmentServiceTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_detects_an_overlapping_appointment_for_the_same_professional(): void
    {
        $professional = User::factory()->create();

        Appointment::factory()->create([
            'professional_id' => $professional->id,
            'scheduled_at' => Carbon::parse('2026-01-10 10:00:00'),
            'duration_minutes' => 30,
        ]);

        $hasConflict = (new AppointmentService)->hasConflict(
            $professional->id,
            Carbon::parse('2026-01-10 10:15:00'),
            30,
        );

        $this->assertTrue($hasConflict);
    }

    public function test_it_allows_back_to_back_appointments(): void
    {
        $professional = User::factory()->create();

        Appointment::factory()->create([
            'professional_id' => $professional->id,
            'scheduled_at' => Carbon::parse('2026-01-10 10:00:00'),
            'duration_minutes' => 30,
        ]);

        $hasConflict = (new AppointmentService)->hasConflict(
            $professional->id,
            Carbon::parse('2026-01-10 10:30:00'),
            30,
        );

        $this->assertFalse($hasConflict);
    }

    public function test_it_ignores_cancelled_appointments_when_checking_conflicts(): void
    {
        $professional = User::factory()->create();

        Appointment::factory()->create([
            'professional_id' => $professional->id,
            'scheduled_at' => Carbon::parse('2026-01-10 10:00:00'),
            'duration_minutes' => 30,
            'status' => AppointmentStatus::Cancelled,
        ]);

        $hasConflict = (new AppointmentService)->hasConflict(
            $professional->id,
            Carbon::parse('2026-01-10 10:15:00'),
            30,
        );

        $this->assertFalse($hasConflict);
    }

    public function test_it_excludes_the_given_appointment_id_when_checking_conflicts(): void
    {
        $professional = User::factory()->create();

        $appointment = Appointment::factory()->create([
            'professional_id' => $professional->id,
            'scheduled_at' => Carbon::parse('2026-01-10 10:00:00'),
            'duration_minutes' => 30,
        ]);

        $hasConflict = (new AppointmentService)->hasConflict(
            $professional->id,
            Carbon::parse('2026-01-10 10:00:00'),
            30,
            $appointment->id,
        );

        $this->assertFalse($hasConflict);
    }

    public function test_create_throws_a_validation_exception_on_conflict(): void
    {
        $professional = User::factory()->create();
        $patient = Patient::factory()->create();

        Appointment::factory()->create([
            'professional_id' => $professional->id,
            'scheduled_at' => Carbon::parse('2026-01-10 10:00:00'),
            'duration_minutes' => 30,
        ]);

        $this->expectException(ValidationException::class);

        (new AppointmentService)->create([
            'patient_id' => $patient->id,
            'scheduled_at' => '2026-01-10 10:15:00',
            'duration_minutes' => 30,
        ], $professional);
    }

    public function test_create_assigns_the_acting_user_as_the_professional(): void
    {
        $professional = User::factory()->create();
        $patient = Patient::factory()->create();

        $appointment = (new AppointmentService)->create([
            'patient_id' => $patient->id,
            'scheduled_at' => '2026-01-10 10:00:00',
            'duration_minutes' => 30,
        ], $professional);

        $this->assertSame($professional->id, $appointment->professional_id);
        $this->assertSame($professional->id, $appointment->created_by);
    }
}
