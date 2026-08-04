<?php

namespace Tests\Unit\Services;

use App\Models\Patient;
use App\Models\User;
use App\Services\AnamnesisService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AnamnesisServiceTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_creates_the_anamnesis_on_first_save(): void
    {
        $patient = Patient::factory()->create();
        $professional = User::factory()->create();

        $anamnesis = (new AnamnesisService)->createOrUpdate($patient, [
            'age' => 30,
            'suicide_risk' => true,
        ], $professional);

        $this->assertSame($patient->id, $anamnesis->patient_id);
        $this->assertSame($professional->id, $anamnesis->created_by);
        $this->assertSame(30, $anamnesis->age);
        $this->assertTrue($anamnesis->suicide_risk);
    }

    public function test_it_updates_the_existing_anamnesis_instead_of_duplicating(): void
    {
        $patient = Patient::factory()->create();
        $professional = User::factory()->create();
        $service = new AnamnesisService;

        $first = $service->createOrUpdate($patient, ['age' => 30], $professional);
        $second = $service->createOrUpdate($patient, ['age' => 31, 'occupation' => 'Engenheira'], $professional);

        $this->assertSame($first->id, $second->id);
        $this->assertSame(1, $patient->fresh()->anamnesis()->count());
        $this->assertSame(31, $second->age);
        $this->assertSame('Engenheira', $second->occupation);
    }

    public function test_it_stores_the_family_composition_as_an_array(): void
    {
        $patient = Patient::factory()->create();
        $professional = User::factory()->create();

        $anamnesis = (new AnamnesisService)->createOrUpdate($patient, [
            'age' => 40,
            'family_composition' => [
                [
                    'name' => 'João',
                    'age' => 45,
                    'relationship' => 'Cônjuge',
                    'occupation' => 'Professor',
                    'in_psychological_treatment' => false,
                ],
            ],
        ], $professional);

        $this->assertCount(1, $anamnesis->family_composition);
        $this->assertSame('João', $anamnesis->family_composition[0]['name']);
    }
}
