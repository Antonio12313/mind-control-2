<?php

namespace App\Http\Controllers;

use App\Http\Requests\UpdateAnamnesisRequest;
use App\Models\Patient;
use App\Services\AnamnesisService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class AnamnesisController extends Controller
{
    public function __construct(private readonly AnamnesisService $anamneses) {}

    public function edit(Patient $patient): Response
    {
        return Inertia::render('patients/anamnesis-edit', [
            'patient' => $patient,
            'anamnesis' => $patient->anamnesis,
        ]);
    }

    public function update(UpdateAnamnesisRequest $request, Patient $patient): RedirectResponse
    {
        $this->anamneses->createOrUpdate($patient, $request->validated(), $request->user());

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Anamnese salva.')]);

        return to_route('patients.prontuario', $patient);
    }
}
