<?php

namespace App\Services;

use App\Models\Patient;
use App\Models\SessionCheckin;
use App\Models\User;

class SessionCheckinService
{
    /**
     * @param  array<string, mixed>  $data
     */
    public function create(Patient $patient, array $data, User $actor): SessionCheckin
    {
        $checkin = new SessionCheckin($data);
        $checkin->patient_id = $patient->id;
        $checkin->created_by = $actor->id;
        $checkin->save();

        return $checkin;
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(SessionCheckin $checkin, array $data): SessionCheckin
    {
        $checkin->update($data);

        return $checkin;
    }

    public function delete(SessionCheckin $checkin): void
    {
        $checkin->delete();
    }
}
