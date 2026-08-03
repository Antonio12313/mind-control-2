<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreFinancialEntryRequest;
use App\Http\Requests\UpdateFinancialEntryRequest;
use App\Models\FinancialEntry;
use App\Models\Patient;
use App\Services\FinancialEntryService;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class FinancialEntryController extends Controller
{
    public function __construct(private readonly FinancialEntryService $entries) {}

    public function index(Request $request): Response
    {
        return Inertia::render('financial-entries/index', [
            'entries' => $this->entries->paginate($request),
            'kpis' => [
                'monthlyBalance' => $this->entries->monthlyBalance(),
                'totalReceivable' => $this->entries->totalReceivable(),
                'defaultRate' => $this->entries->defaultRate(),
            ],
            // Always string-keyed (never a sequential array) so this can
            // never accidentally serialize as a JSON array on the frontend.
            'filters' => [
                'type' => $request->input('filter.type'),
                'category' => $request->input('filter.category'),
                'payment_method' => $request->input('filter.payment_method'),
                'status' => $request->input('filter.status'),
            ],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('financial-entries/create', [
            'patients' => $this->patientOptions(),
        ]);
    }

    public function store(StoreFinancialEntryRequest $request): RedirectResponse
    {
        $this->entries->create($request->validated(), $request->user());

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Lançamento registrado.')]);

        return to_route('financial-entries.index');
    }

    public function edit(FinancialEntry $financialEntry): Response
    {
        return Inertia::render('financial-entries/edit', [
            'entry' => $financialEntry,
            'patients' => $this->patientOptions(),
        ]);
    }

    public function update(UpdateFinancialEntryRequest $request, FinancialEntry $financialEntry): RedirectResponse
    {
        $this->entries->update($financialEntry, $request->validated());

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Lançamento atualizado.')]);

        return to_route('financial-entries.index');
    }

    public function destroy(FinancialEntry $financialEntry): RedirectResponse
    {
        $this->entries->delete($financialEntry);

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Lançamento excluído.')]);

        return to_route('financial-entries.index');
    }

    /**
     * @return Collection<int, Patient>
     */
    private function patientOptions(): Collection
    {
        return Patient::query()->orderBy('name')->get(['id', 'name']);
    }
}
