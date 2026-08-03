<?php

namespace App\Http\Controllers;

use App\Enums\Role;
use App\Http\Requests\StoreAppointmentRequest;
use App\Http\Requests\UpdateAppointmentRequest;
use App\Models\Appointment;
use App\Models\Patient;
use App\Models\User;
use App\Services\AppointmentService;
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
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('appointments/create', $this->formOptions());
    }

    public function store(StoreAppointmentRequest $request): RedirectResponse
    {
        $this->appointments->create($request->validated(), $request->user());

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Appointment scheduled.')]);

        return to_route('appointments.index');
    }

    public function edit(Appointment $appointment): Response
    {
        return Inertia::render('appointments/edit', [
            'appointment' => $appointment,
            ...$this->formOptions(),
        ]);
    }

    public function update(UpdateAppointmentRequest $request, Appointment $appointment): RedirectResponse
    {
        $this->appointments->update($appointment, $request->validated());

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Appointment updated.')]);

        return to_route('appointments.index');
    }

    public function destroy(Appointment $appointment): RedirectResponse
    {
        $this->appointments->delete($appointment);

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Appointment deleted.')]);

        return to_route('appointments.index');
    }

    /**
     * @return array<string, mixed>
     */
    private function formOptions(): array
    {
        return [
            'patients' => Patient::query()->orderBy('name')->get(['id', 'name']),
            'professionals' => User::role(Role::Professional->value)->orderBy('name')->get(['id', 'name']),
        ];
    }
}
