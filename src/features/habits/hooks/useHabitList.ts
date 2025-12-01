import { useState, useEffect, useCallback } from 'react';
import { HabitsService } from '../services/HabitsService';
import { Habit, HabitEntry } from '../types';

export interface HabitWithEntry {
    habit: Habit;
    entry?: HabitEntry;
    streak: { current: number; best: number };
}

/**
 * Hook to fetch and manage today's habits list
 * @param date - Optional date to fetch habits for (defaults to today)
 * @returns Object with habits, loading state, error, and refresh function
 */
export function useHabitList(date?: string) {
    const [habits, setHabits] = useState<HabitWithEntry[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);

    const loadHabits = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);

            const todaysHabits = await HabitsService.getTodaysHabits(date);

            // Fetch streak information for each habit
            const habitsWithStreaks = await Promise.all(
                todaysHabits.map(async ({ habit, entry }) => {
                    const streak = await HabitsService.getStreak(habit.id);
                    return { habit, entry, streak };
                })
            );

            setHabits(habitsWithStreaks);
        } catch (err) {
            setError(err instanceof Error ? err : new Error('Failed to load habits'));
        } finally {
            setLoading(false);
        }
    }, [date]);

    useEffect(() => {
        loadHabits();
    }, [loadHabits]);

    return {
        habits,
        loading,
        error,
        refresh: loadHabits,
    };
}
