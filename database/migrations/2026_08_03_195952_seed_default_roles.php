<?php

use App\Enums\Role;
use Illuminate\Database\Migrations\Migration;
use Spatie\Permission\Models\Role as RoleModel;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * These are fixed, application-defined roles (see App\Enums\Role), not
     * user data, so they're seeded here rather than relying on `--seed`
     * having been run.
     */
    public function up(): void
    {
        foreach (Role::cases() as $role) {
            RoleModel::findOrCreate($role->value);
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        RoleModel::whereIn('name', array_map(fn (Role $role) => $role->value, Role::cases()))->delete();
    }
};
