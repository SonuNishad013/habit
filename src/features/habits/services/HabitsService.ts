import { storage } from '@services/storage';
import { Habit, HabitEntry } from '../types';
import { notificationsService } from '@services/notifications';
import {
    formatDateToISO,
    getTodayISO,
    isHabitActiveOnDate,
} from './recurrenceHelpers';
import { computeCurrentStreak, computeBestStreak } from './streakHelpers';

const HABITS_KEY = 'habits';
const ENTRIES_KEY = 'habit_entries';

class HabitsServiceClass {
    /**
     * Create a new habit
     */
    async createHabit(
        input: Omit<Habit, 'id' | 'createdAt'>
    ): Promise<Habit> {
        const habits = this.getHabits();
        const newHabit: Habit = {
            ...input,
            id: Date.now().toString(),
            createdAt: new Date().toISOString(),
        };

        habits.push(newHabit);
        storage.setObject(HABITS_KEY, habits);

        // Schedule notification if reminder time is set
        if (input.reminderTime) {
            await this.scheduleReminder(newHabit);
        }

        return newHabit;
    }

    /**
     * Get all habits
     */
    getHabits(): Habit[] {
        return storage.getObject<Habit[]>(HABITS_KEY) || [];
    }

    /**
     * Get a single habit by ID
     */
    getHabitById(id: string): Habit | undefined {
        const habits = this.getHabits();
        return habits.find(h => h.id === id);
    }

    /**
     * Update a habit
     */
    async updateHabit(
        id: string,
        patch: Partial<Omit<Habit, 'id' | 'createdAt'>>
    ): Promise<Habit | undefined> {
        const habits = this.getHabits();
        const index = habits.findIndex(h => h.id === id);

        if (index === -1) return undefined;

        const updatedHabit = { ...habits[index], ...patch };
        habits[index] = updatedHabit;
        storage.setObject(HABITS_KEY, habits);

        // Update notification if reminder time changed
        if (patch.reminderTime !== undefined) {
            await notificationsService.cancelNotification(`habit_${id}`);
            if (patch.reminderTime) {
                await this.scheduleReminder(updatedHabit);
            }
        }

        return updatedHabit;
    }

    /**
     * Delete a habit and all associated entries
     */
    async deleteHabit(id: string): Promise<void> {
        const habits = this.getHabits();
        const filtered = habits.filter(h => h.id !== id);
        storage.setObject(HABITS_KEY, filtered);

        // Cancel notification
        await notificationsService.cancelNotification(`habit_${id}`);

        // Delete associated entries
        const allEntries = storage.getObject<HabitEntry[]>(ENTRIES_KEY) || [];
        const filteredEntries = allEntries.filter(e => e.habitId !== id);
        storage.setObject(ENTRIES_KEY, filteredEntries);
    }

    /**
     * Get today's habits with their completion status
     * Returns habits that should be active today along with today's entry if it exists
     */
    async getTodaysHabits(
        date?: string
    ): Promise<Array<{ habit: Habit; entry?: HabitEntry }>> {
        const targetDate = date || getTodayISO();
        const habits = this.getHabits();
        const allEntries = storage.getObject<HabitEntry[]>(ENTRIES_KEY) || [];

        const todaysHabits = habits
            .filter(habit =>
                isHabitActiveOnDate(habit.recurrence, targetDate, habit.startDate)
            )
            .map(habit => {
                const entry = allEntries.find(
                    e => e.habitId === habit.id && e.date === targetDate
                );
                return { habit, entry };
            });

        return todaysHabits;
    }

    /**
     * Mark a habit as complete for a specific date
     * @param habitId - The habit ID
     * @param date - The date to mark complete (defaults to today)
     * @param note - Optional note
     * @returns The created habit entry
     */
    async completeHabit(
        habitId: string,
        date?: string,
        note?: string
    ): Promise<HabitEntry> {
        const targetDate = date || getTodayISO();
        const habit = this.getHabitById(habitId);

        if (!habit) {
            throw new Error(`Habit with id ${habitId} not found`);
        }

        // Validate that the date is not in the future
        const today = getTodayISO();
        if (targetDate > today) {
            throw new Error('Cannot complete habit for future date');
        }

        // Validate that the date is not more than 7 days in the past
        const targetDateObj = new Date(targetDate);
        const todayObj = new Date(today);
        const daysDiff = Math.floor(
            (todayObj.getTime() - targetDateObj.getTime()) / (1000 * 60 * 60 * 24)
        );
        if (daysDiff > 7) {
            throw new Error('Cannot complete habit more than 7 days in the past');
        }

        // Check if already completed for this date
        const allEntries = storage.getObject<HabitEntry[]>(ENTRIES_KEY) || [];
        const existingEntry = allEntries.find(
            e => e.habitId === habitId && e.date === targetDate
        );

        if (existingEntry) {
            // Update existing entry
            existingEntry.status = 'completed';
            if (note !== undefined) {
                existingEntry.note = note;
            }
            storage.setObject(ENTRIES_KEY, allEntries);
            return existingEntry;
        }

        // Create new entry
        const newEntry: HabitEntry = {
            id: `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            habitId,
            date: targetDate,
            status: 'completed',
            note,
            createdAt: new Date().toISOString(),
        };

        allEntries.push(newEntry);
        storage.setObject(ENTRIES_KEY, allEntries);

        return newEntry;
    }

    /**
     * Get all entries for a specific habit
     */
    getHabitEntries(habitId: string): HabitEntry[] {
        const entries = storage.getObject<HabitEntry[]>(ENTRIES_KEY) || [];
        return entries.filter(e => e.habitId === habitId);
    }

    /**
     * Get streak information for a habit
     * @returns Object with current and best streak counts
     */
    async getStreak(habitId: string): Promise<{ current: number; best: number }> {
        const habit = this.getHabitById(habitId);
        if (!habit) {
            throw new Error(`Habit with id ${habitId} not found`);
        }

        const entries = this.getHabitEntries(habitId);

        const current = computeCurrentStreak(
            entries,
            habit.recurrence,
            habit.startDate
        );

        const best = computeBestStreak(
            entries,
            habit.recurrence,
            habit.startDate
        );

        return { current, best };
    }

    /**
     * Skip a habit for a specific date
     */
    async skipHabit(habitId: string, date?: string, note?: string): Promise<HabitEntry> {
        const targetDate = date || getTodayISO();
        const habit = this.getHabitById(habitId);

        if (!habit) {
            throw new Error(`Habit with id ${habitId} not found`);
        }

        const allEntries = storage.getObject<HabitEntry[]>(ENTRIES_KEY) || [];
        const existingEntry = allEntries.find(
            e => e.habitId === habitId && e.date === targetDate
        );

        if (existingEntry) {
            existingEntry.status = 'skipped';
            if (note !== undefined) {
                existingEntry.note = note;
            }
            storage.setObject(ENTRIES_KEY, allEntries);
            return existingEntry;
        }

        const newEntry: HabitEntry = {
            id: `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            habitId,
            date: targetDate,
            status: 'skipped',
            note,
            createdAt: new Date().toISOString(),
        };

        allEntries.push(newEntry);
        storage.setObject(ENTRIES_KEY, allEntries);

        return newEntry;
    }

    /**
     * Schedule a reminder notification for a habit
     */
    private async scheduleReminder(habit: Habit): Promise<void> {
        if (!habit.reminderTime) return;

        const [hours, minutes] = habit.reminderTime.split(':').map(Number);
        const now = new Date();
        const reminderDate = new Date();
        reminderDate.setHours(hours, minutes, 0, 0);

        // If time has passed today, schedule for tomorrow
        if (reminderDate <= now) {
            reminderDate.setDate(reminderDate.getDate() + 1);
        }

        await notificationsService.scheduleNotification({
            id: `habit_${habit.id}`,
            title: habit.emoji ? `${habit.emoji} ${habit.title}` : habit.title,
            body: 'Time to complete your habit!',
            trigger: reminderDate,
            data: { habitId: habit.id },
        });
    }
}

export const HabitsService = new HabitsServiceClass();
