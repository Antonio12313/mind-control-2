<?php

namespace App\Http\Controllers;

use App\Enums\AppointmentStatus;
use App\Http\Requests\StoreAppointmentRequest;
use App\Http\Requests\UpdateAppointmentRequest;
use App\Http\Requests\UpdateAppointmentStatusRequest;
use App\Models\Appointment;
use App\Models\Patient;
use App\Services\AppointmentService;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AppointmentController extends Controller
{
    public function __construct(private readonly AppointmentService $appointments) {}

    public function index(Request $request): Response
    {
        return Inertia::render('appointments/index', [
            'appointments' => $this->appointments->paginate($request),
            'filters' => [
                'status' => $request->input('filter.status'),
                'period' => $request->input('filter.period'),
            ],
        ]);
    }

    public function create(Request $request): Response
    {
        return Inertia::render('appointments/create', [
            'patients' => $this->patientOptions(),
            'selectedPatientId' => $request->integer('patient_id') ?: null,
        ]);
    }

    public function store(StoreAppointmentRequest $request): RedirectResponse
    {
        $this->appointments->create($request->validated(), $request->user());

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Consulta agendada.')]);

        return to_route('appointments.index');
    }

    public function edit(Appointment $appointment): Response
    {
        return Inertia::render('appointments/edit', [
            'appointment' => $appointment,
            'patients' => $this->patientOptions(),
        ]);
    }

    public function update(UpdateAppointmentRequest $request, Appointment $appointment): RedirectResponse
    {
        $this->appointments->update($appointment, $request->validated(), $request->user());

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Consulta atualizada.')]);

        return to_route('appointments.index');
    }

    public function destroy(Appointment $appointment): RedirectResponse
    {
        $this->appointments->delete($appointment);

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Consulta excluída.')]);

        return to_route('appointments.index');
    }

    public function updateStatus(UpdateAppointmentStatusRequest $request, Appointment $appointment): RedirectResponse
    {
        $status = AppointmentStatus::from($request->validated('status'));

        $this->appointments->updateStatus($appointment, $status, $request->user());

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Status da consulta atualizado.')]);

        return back();
    }

    /**
     * @return Collection<int, Patient>
     */
    private function patientOptions(): Collection
    {
        return Patient::query()->orderBy('name')->get(['id', 'name']);
    }
}
