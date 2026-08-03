<?php

namespace App\Http\Controllers;

use App\Enums\AppointmentStatus;
use App\Models\Patient;
use App\Services\AppointmentService;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __construct(private readonly AppointmentService $appointments) {}

    public function __invoke(): Response
    {
        $todayAppointments = $this->appointments->todayFor();

        return Inertia::render('dashboard', [
            'stats' => [
                'patients' => Patient::count(),
                'appointmentsToday' => $todayAppointments->count(),
                'appointmentsCompletedToday' => $todayAppointments
                    ->where('status', AppointmentStatus::Completed)
                    ->count(),
            ],
            'todayAppointments' => $todayAppointments->values(),
        ]);
    }
}
