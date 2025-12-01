export interface Habit {
    id: string;
    title: string;
    emoji?: string;
    recurrence: HabitRecurrence;
    reminderTime?: string | null;
    createdAt: string;
    streak: number;
}

export interface HabitRecurrence {
    type: 'daily' | 'weekly' | 'custom';
    days?: number[]; // 0-6, Sunday = 0
}

export interface HabitEntry {
    id: string;
    habitId: string;
    completedAt: string;
    note?: string;
}
