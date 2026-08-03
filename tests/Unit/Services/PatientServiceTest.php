<?php

namespace Tests\Unit\Services;

use App\Models\Patient;
use App\Models\User;
use App\Services\PatientService;
use Illuminate\Foundation\Testing\RefreshDatabase;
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
}
