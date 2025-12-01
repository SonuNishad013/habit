import { useState, useCallback } from 'react';
import { HabitsService } from '../services/HabitsService';
import { Habit } from '../types';

/**
 * Hook to manage habit actions (create, update, delete, complete)
 * @param onSuccess - Optional callback to run after successful action
 * @returns Object with action functions and loading/error states
 */
export function useHabitActions(onSuccess?: () => void) {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<Error | null>(null);

    const handleAction = useCallback(
        async <T,>(action: () => Promise<T>): Promise<T | null> => {
            try {
                setLoading(true);
                setError(null);
                const result = await action();
                onSuccess?.();
                return result;
            } catch (err) {
                const error = err instanceof Error ? err : new Error('Action failed');
                setError(error);
                return null;
            } finally {
                setLoading(false);
            }
        },
        [onSuccess]
    );

    const createHabit = useCallback(
        async (habitData: Omit<Habit, 'id' | 'createdAt'>) => {
            return handleAction(() => HabitsService.createHabit(habitData));
        },
        [handleAction]
    );

    const updateHabit = useCallback(
        async (id: string, updates: Partial<Omit<Habit, 'id' | 'createdAt'>>) => {
            return handleAction(() => HabitsService.updateHabit(id, updates));
        },
        [handleAction]
    );

    const deleteHabit = useCallback(
        async (id: string) => {
            return handleAction(() => HabitsService.deleteHabit(id));
        },
        [handleAction]
    );

    const completeHabit = useCallback(
        async (habitId: string, date?: string, note?: string) => {
            return handleAction(() => HabitsService.completeHabit(habitId, date, note));
        },
        [handleAction]
    );

    const skipHabit = useCallback(
        async (habitId: string, date?: string, note?: string) => {
            return handleAction(() => HabitsService.skipHabit(habitId, date, note));
        },
        [handleAction]
    );

    const clearError = useCallback(() => {
        setError(null);
    }, []);

    return {
        createHabit,
        updateHabit,
        deleteHabit,
        completeHabit,
        skipHabit,
        loading,
        error,
        clearError,
    };
}
