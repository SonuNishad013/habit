export type Recurrence =
    | { type: 'daily' }
    | { type: 'weekly'; days: number[] } // 0=Sun
    | { type: 'custom'; rule: string }; // reserved for future

export interface Habit {
    id: string;
    title: string;
    emoji?: string;
    recurrence: Recurrence;
    reminderTime?: string | null; // 'HH:mm'
    startDate: string; // ISO
    createdAt: string;
}

export interface HabitEntry {
    id: string;
    habitId: string;
    date: string; // ISO 'yyyy-MM-dd'
    status: 'completed' | 'skipped';
    note?: string;
    createdAt: string;
}
