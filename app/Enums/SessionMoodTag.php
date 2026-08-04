<?php

namespace App\Enums;

/**
 * Shared vocabulary for the patient's mood/state at three points captured
 * on a session check-in: how they arrived, their mood during the session,
 * and how they left.
 */
enum SessionMoodTag: string
{
    case Great = 'great';
    case Good = 'good';
    case Neutral = 'neutral';
    case Anxious = 'anxious';
    case Sad = 'sad';
    case Irritated = 'irritated';
    case Tired = 'tired';
    case Agitated = 'agitated';
    case Other = 'other';

    public function label(): string
    {
        return match ($this) {
            self::Great => 'Ótimo',
            self::Good => 'Bem',
            self::Neutral => 'Neutro',
            self::Anxious => 'Ansioso',
            self::Sad => 'Triste',
            self::Irritated => 'Irritado',
            self::Tired => 'Cansado',
            self::Agitated => 'Agitado',
            self::Other => 'Outro',
        };
    }
}
