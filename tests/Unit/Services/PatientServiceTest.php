<?php

namespace Tests\Unit\Services;

use App\Models\Anamnesis;
use App\Models\Appointment;
use App\Models\Patient;
use App\Models\User;
use App\Services\PatientService;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Tests\TestCase;

class PatientServiceTest extends TestCase
{
    use RefreshDatabase;

    public function test_create_strips_non_digits_from_the_document(): void
    {
        $creator = User::factory()->create();

        $patient = (new PatientService)->create([
            'name' => 'João Souza',
            'document' => '123.456.789-00',
        ], $creator);

        $this->assertSame('12345678900', $patient->document);
        $this->assertSame($creator->id, $patient->created_by);
    }

    public function test_create_allows_a_null_document(): void
    {
        $creator = User::factory()->create();

        $patient = (new PatientService)->create([
            'name' => 'João Souza',
            'document' => null,
        ], $creator);

        $this->assertNull($patient->document);
    }

    public function test_update_normalizes_the_document(): void
    {
        $patient = Patient::factory()->create(['document' => '11111111111']);

        (new PatientService)->update($patient, [
            'name' => $patient->name,
            'document' => '222.222.222-22',
        ]);

        $this->assertSame('22222222222', $patient->fresh()->document);
    }

    public function test_delete_removes_the_patient(): void
    {
        $patient = Patient::factory()->create();

        (new PatientService)->delete($patient);

        $this->assertDatabaseMissing('patients', ['id' => $patient->id]);
    }

    public function test_paginate_filters_by_billing_type(): void
    {
        Patient::factory()->create(['billing_type' => 'private']);
        Patient::factory()->create(['billing_type' => 'insurance']);

        $result = $this->paginateWithFilters(['billing_type' => 'insurance']);

        $this->assertCount(1, $result->items());
        $this->assertSame('insurance', $result->items()[0]->billing_type->value);
    }

    public function test_paginate_filters_by_anamnesis_status(): void
    {
        $withAnamnesis = Patient::factory()->create();
        Anamnesis::factory()->create(['patient_id' => $withAnamnesis->id]);
        $withoutAnamnesis = Patient::factory()->create();

        $pending = $this->paginateWithFilters(['anamnesis' => 'pending']);
        $filled = $this->paginateWithFilters(['anamnesis' => 'filled']);

        $this->assertSame([$withoutAnamnesis->id], collect($pending->items())->pluck('id')->all());
        $this->assertSame([$withAnamnesis->id], collect($filled->items())->pluck('id')->all());
    }

    /**
     * @param  array<string, string>  $filters
     */
    private function paginateWithFilters(array $filters): LengthAwarePaginator
    {
        $request = Request::create('/patients', 'GET', ['filter' => $filters]);
        $this->app->instance('request', $request);

        return (new PatientService)->paginate($request);
    }

    public function test_paginate_eager_loads_the_soonest_upcoming_appointment(): void
    {
        $patient = Patient::factory()->create();

        Appointment::factory()->create([
            'patient_id' => $patient->id,
            'scheduled_at' => Carbon::now()->addDays(10),
            'status' => 'scheduled',
        ]);
        $soonest = Appointment::factory()->create([
            'patient_id' => $patient->id,
            'scheduled_at' => Carbon::now()->addDays(2),
            'status' => 'scheduled',
        ]);
        Appointment::factory()->create([
            'patient_id' => $patient->id,
            'scheduled_at' => Carbon::now()->subDays(1),
            'status' => 'completed',
        ]);

        $result = (new PatientService)->paginate(Request::create('/patients', 'GET'));

        $this->assertSame($soonest->id, $result->items()[0]->nextAppointment->id);
    }
}
