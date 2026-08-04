<?php

namespace App\Http\Controllers;

use App\Http\Requests\StorePatientRequest;
use App\Http\Requests\UpdatePatientRequest;
use App\Models\Patient;
use App\Services\PatientService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PatientController extends Controller
{
    public function __construct(private readonly PatientService $patients) {}

    public function index(Request $request): Response
    {
        return Inertia::render('patients/index', [
            'patients' => $this->patients->paginate($request),
            'filters' => [
                'name' => (string) $request->input('filter.name', ''),
                'billing_type' => $request->input('filter.billing_type'),
                'anamnesis' => $request->input('filter.anamnesis'),
            ],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('patients/create');
    }

    public function show(Patient $patient): Response
    {
        $patient->loadExists('anamnesis');

        return Inertia::render('patients/show', [
            'patient' => $patient,
        ]);
    }

    public function prontuario(Patient $patient): Response
    {
        $patient->load([
            'anamnesis',
            'sessionCheckins' => fn ($query) => $query->latest('checkin_date')->latest('id'),
        ]);

        return Inertia::render('patients/prontuario', [
            'patient' => $patient,
            'anamnesis' => $patient->anamnesis,
            'checkins' => $patient->sessionCheckins,
        ]);
    }

    public function store(StorePatientRequest $request): RedirectResponse
    {
        $this->patients->create($request->validated(), $request->user());

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Paciente cadastrado.')]);

        return to_route('patients.index');
    }

    public function edit(Patient $patient): Response
    {
        return Inertia::render('patients/edit', [
            'patient' => $patient,
        ]);
    }

    public function update(UpdatePatientRequest $request, Patient $patient): RedirectResponse
    {
        $this->patients->update($patient, $request->validated());

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Paciente atualizado.')]);

        return to_route('patients.index');
    }

    public function destroy(Patient $patient): RedirectResponse
    {
        $this->patients->delete($patient);

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Paciente excluído.')]);

        return to_route('patients.index');
    }
}
