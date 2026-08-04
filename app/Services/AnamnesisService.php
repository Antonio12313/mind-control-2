<?php

namespace App\Services;

use App\Models\Anamnesis;
use App\Models\Patient;
use App\Models\User;

class AnamnesisService
{
    /**
     * The anamnesis is a single record per patient, filled in gradually:
     * the first save creates it, every save after that just updates it.
     *
     * @param  array<string, mixed>  $data
     */
    public function createOrUpdate(Patient $patient, array $data, User $actor): Anamnesis
    {
        // Query fresh rather than the `anamnesis` relation property: callers
        // may reuse the same in-memory Patient instance across calls, and a
        // cached "no relation yet" result would let a second call slip past
        // this guard and violate the one-anamnesis-per-patient constraint.
        $anamnesis = $patient->anamnesis()->first();

        if ($anamnesis === null) {
            $anamnesis = new Anamnesis($data);
            $anamnesis->patient_id = $patient->id;
            $anamnesis->created_by = $actor->id;
        } else {
            $anamnesis->fill($data);
        }

        $anamnesis->save();

        return $anamnesis;
    }
}
