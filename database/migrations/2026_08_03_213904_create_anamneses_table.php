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
        Schema::create('anamneses', function (Blueprint $table) {
            $table->id();
            $table->foreignId('patient_id')->unique()->constrained()->cascadeOnDelete();

            // Identificação (nome e data de nascimento já vêm do paciente)
            $table->string('social_name')->nullable();
            $table->unsignedTinyInteger('age');
            $table->string('gender')->nullable();
            $table->string('education_level')->nullable();
            $table->string('occupation')->nullable();
            $table->string('marital_status')->nullable();
            $table->string('race_color')->nullable();

            // Composição familiar: lista de { nome, idade, parentesco, profissao_ocupacao, faz_atendimento_psicologico }
            $table->json('family_composition')->nullable();

            // Demandas psicológicas
            $table->text('main_complaint')->nullable();
            $table->string('complaint_since')->nullable();
            $table->text('complaint_situations')->nullable();
            $table->text('support_network')->nullable();
            $table->boolean('had_previous_treatment')->default(false);
            $table->string('previous_treatment_duration')->nullable();
            $table->text('psychotherapy_expectations')->nullable();

            // Objetivos de vida
            $table->text('life_goals')->nullable();

            // Tratamento e medicação
            $table->text('current_treatment_medication')->nullable();
            $table->text('alcohol_drug_use')->nullable();

            // Percepções durante o atendimento
            $table->boolean('frequent_crying')->default(false);
            $table->boolean('sadness_or_loneliness_complaint')->default(false);
            $table->boolean('organized_thinking')->default(false);
            $table->boolean('coherent_language')->default(false);
            $table->boolean('suicide_risk')->default(false);
            $table->text('perception_notes')->nullable();

            // Campos adicionais definidos pelo profissional, sem precisar de migration
            $table->json('extra_fields')->nullable();

            $table->foreignId('created_by')->constrained('users')->cascadeOnDelete();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('anamneses');
    }
};
