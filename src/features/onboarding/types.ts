export type OnboardingPayload = {
    name?: string;
    prefersNotifications?: boolean;
    defaultReminderTime?: string | null;
    firstHabit?: {
        title: string;
        recurrence: { type: 'daily' | 'weekly' | 'custom'; days?: number[] };
        reminderTime?: string | null;
        emoji?: string;
    } | null;
    firstMood?: {
        tag?: string;
        intensity?: number;
        note?: string;
    } | null;
};
