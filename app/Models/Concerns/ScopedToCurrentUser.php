<?php

namespace App\Models\Concerns;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\Auth;

/**
 * Restricts every query (listings, aggregates, dropdown options, and
 * implicit route-model binding alike) to records owned by the
 * authenticated user, so one user's data never leaks into another's —
 * this clinic tool has no "see everything" role. Falls back to
 * unfiltered when there's no authenticated user (console/queue context),
 * since there's no one to scope by there.
 *
 * Models using this must define an `ownerColumn()` returning the column
 * that stores the owning user's id; defaults to "created_by".
 */
trait ScopedToCurrentUser
{
    protected static function bootScopedToCurrentUser(): void
    {
        static::addGlobalScope('current_user', function (Builder $query) {
            if (Auth::check()) {
                $query->where(
                    $query->getModel()->ownerColumn(),
                    Auth::id(),
                );
            }
        });
    }

    public function ownerColumn(): string
    {
        return 'created_by';
    }
}
