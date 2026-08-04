import type { SessionMoodTag } from '@/types/clinic';

export const SESSION_MOOD_TAGS: { value: SessionMoodTag; label: string }[] = [
    { value: 'great', label: 'Ótimo' },
    { value: 'good', label: 'Bem' },
    { value: 'neutral', label: 'Neutro' },
    { value: 'anxious', label: 'Ansioso' },
    { value: 'sad', label: 'Triste' },
    { value: 'irritated', label: 'Irritado' },
    { value: 'tired', label: 'Cansado' },
    { value: 'agitated', label: 'Agitado' },
    { value: 'other', label: 'Outro' },
];

export const SESSION_MOOD_LABELS: Record<SessionMoodTag, string> =
    Object.fromEntries(
        SESSION_MOOD_TAGS.map((tag) => [tag.value, tag.label]),
    ) as Record<SessionMoodTag, string>;
