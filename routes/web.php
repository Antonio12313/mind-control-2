<?php

use App\Http\Controllers\AnamnesisController;
use App\Http\Controllers\AppointmentController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\FinancialEntryController;
use App\Http\Controllers\PatientController;
use App\Http\Controllers\SessionCheckinController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/', function (Request $request) {
    return $request->user()
        ? to_route('dashboard')
        : to_route('login');
})->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', DashboardController::class)->name('dashboard');

    Route::resource('patients', PatientController::class)->except('show');
    Route::get('patients/{patient}', [PatientController::class, 'show'])->name('patients.show');
    Route::get('patients/{patient}/prontuario', [PatientController::class, 'prontuario'])->name('patients.prontuario');

    Route::get('patients/{patient}/anamnesis/edit', [AnamnesisController::class, 'edit'])->name('patients.anamnesis.edit');
    Route::put('patients/{patient}/anamnesis', [AnamnesisController::class, 'update'])->name('patients.anamnesis.update');

    Route::post('patients/{patient}/session-checkins', [SessionCheckinController::class, 'store'])->name('patients.session-checkins.store');
    Route::put('patients/{patient}/session-checkins/{sessionCheckin}', [SessionCheckinController::class, 'update'])->name('patients.session-checkins.update');
    Route::delete('patients/{patient}/session-checkins/{sessionCheckin}', [SessionCheckinController::class, 'destroy'])->name('patients.session-checkins.destroy');

    Route::patch('appointments/{appointment}/status', [AppointmentController::class, 'updateStatus'])
        ->name('appointments.update-status');
    Route::resource('appointments', AppointmentController::class)->except('show');

    Route::resource('financial-entries', FinancialEntryController::class)->except('show');
});

require __DIR__.'/settings.php';
