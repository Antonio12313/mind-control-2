<?php

namespace App\Services;

use App\Models\Patient;
use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Http\Request;
use Spatie\QueryBuilder\AllowedFilter;
use Spatie\QueryBuilder\QueryBuilder;

class PatientService
{
    /**
     * @return LengthAwarePaginator<int, Patient>
     */
    public function paginate(Request $request): LengthAwarePaginator
    {
        return QueryBuilder::for(Patient::class)
            ->allowedFilters(
                AllowedFilter::partial('name'),
                AllowedFilter::partial('document'),
            )
            ->allowedSorts('name', 'created_at')
            ->defaultSort('name')
            ->withExists('anamnesis')
            ->paginate(15)
            ->withQueryString();
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data, User $creator): Patient
    {
        $data['document'] = $this->normalizeDocument($data['document'] ?? null);

        $patient = new Patient($data);
        $patient->created_by = $creator->id;
        $patient->save();

        return $patient;
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(Patient $patient, array $data): Patient
    {
        $data['document'] = $this->normalizeDocument($data['document'] ?? null);

        $patient->update($data);

        return $patient;
    }

    public function delete(Patient $patient): void
    {
        $patient->delete();
    }

    private function normalizeDocument(?string $document): ?string
    {
        if ($document === null || $document === '') {
            return null;
        }

        return preg_replace('/\D/', '', $document);
    }
}
