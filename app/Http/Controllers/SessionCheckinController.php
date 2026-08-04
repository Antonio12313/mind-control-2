<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreSessionCheckinRequest;
use App\Http\Requests\UpdateSessionCheckinRequest;
use App\Models\Patient;
use App\Models\SessionCheckin;
use App\Services\SessionCheckinService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;

class SessionCheckinController extends Controller
{
    public function __construct(private readonly SessionCheckinService $checkins) {}

    public function store(StoreSessionCheckinRequest $request, Patient $patient): RedirectResponse
    {
        $this->checkins->create($patient, $request->validated(), $request->user());

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Check-in registrado.')]);

        return to_route('patients.prontuario', $patient);
    }

    public function update(UpdateSessionCheckinRequest $request, Patient $patient, SessionCheckin $sessionCheckin): RedirectResponse
    {
        $this->checkins->update($sessionCheckin, $request->validated());

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Check-in atualizado.')]);

        return to_route('patients.prontuario', $patient);
    }

    public function destroy(Patient $patient, SessionCheckin $sessionCheckin): RedirectResponse
    {
        $this->checkins->delete($sessionCheckin);

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Check-in excluído.')]);

        return to_route('patients.prontuario', $patient);
    }
}
