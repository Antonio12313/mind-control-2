<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('patients', function (Blueprint $table) {
            $table->string('billing_type')->default('private')->after('notes');
            $table->string('insurance_name')->nullable()->after('billing_type');
            $table->decimal('session_price', 8, 2)->nullable()->after('insurance_name');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('patients', function (Blueprint $table) {
            $table->dropColumn(['billing_type', 'insurance_name', 'session_price']);
        });
    }
};
