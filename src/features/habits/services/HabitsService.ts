import { storage } from '@services/storage';
import { Habit, HabitEntry } from '../types';
import { notificationsService } from '@services/notifications';

const HABITS_KEY = 'habits';
const ENTRIES_KEY = 'habit_entries';

class HabitsServiceClass {
    async createHabit(habit: Omit<Habit, 'id' | 'createdAt' | 'streak'>): Promise<Habit> {
        const habits = this.getHabits();
        const newHabit: Habit = {
            ...habit,
            id: Date.now().toString(),
            createdAt: new Date().toISOString(),
            streak: 0,
        };

        habits.push(newHabit);
        storage.setObject(HABITS_KEY, habits);

        // Schedule notification if reminder time is set
        if (habit.reminderTime) {
            await this.scheduleReminder(newHabit);
        }

        return newHabit;
    }

    getHabits(): Habit[] {
        return storage.getObject<Habit[]>(HABITS_KEY) || [];
    }

    getHabitById(id: string): Habit | undefined {
        const habits = this.getHabits();
        return habits.find(h => h.id === id);
    }

    async updateHabit(id: string, updates: Partial<Habit>): Promise<Habit | undefined> {
        const habits = this.getHabits();
        const index = habits.findIndex(h => h.id === id);

        if (index === -1) return undefined;

        const updatedHabit = { ...habits[index], ...updates };
        habits[index] = updatedHabit;
        storage.setObject(HABITS_KEY, habits);

        // Update notification if reminder time changed
        if (updates.reminderTime !== undefined) {
            await notificationsService.cancelNotification(`habit_${id}`);
            if (updates.reminderTime) {
                await this.scheduleReminder(updatedHabit);
            }
        }

        return updatedHabit;
    }

    async deleteHabit(id: string): Promise<void> {
        const habits = this.getHabits();
        const filtered = habits.filter(h => h.id !== id);
        storage.setObject(HABITS_KEY, filtered);

        // Cancel notification
        await notificationsService.cancelNotification(`habit_${id}`);

        // Delete associated entries
        const entries = this.getHabitEntries(id);
        const allEntries = storage.getObject<HabitEntry[]>(ENTRIES_KEY) || [];
        const filteredEntries = allEntries.filter(e => e.habitId !== id);
        storage.setObject(ENTRIES_KEY, filteredEntries);
    }

    logHabitEntry(habitId: string, note?: string): HabitEntry {
        const entries = storage.getObject<HabitEntry[]>(ENTRIES_KEY) || [];
        const newEntry: HabitEntry = {
            id: Date.now().toString(),
            habitId,
            completedAt: new Date().toISOString(),
            note,
        };

        entries.push(newEntry);
        storage.setObject(ENTRIES_KEY, entries);

        // Update streak
        this.updateStreak(habitId);

        return newEntry;
    }

    getHabitEntries(habitId: string): HabitEntry[] {
        const entries = storage.getObject<HabitEntry[]>(ENTRIES_KEY) || [];
        return entries.filter(e => e.habitId === habitId);
    }

    private updateStreak(habitId: string): void {
        const habit = this.getHabitById(habitId);
        if (!habit) return;

        const entries = this.getHabitEntries(habitId);
        const sortedEntries = entries.sort((a, b) =>
            new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
        );

        let streak = 0;
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        for (const entry of sortedEntries) {
            const entryDate = new Date(entry.completedAt);
            entryDate.setHours(0, 0, 0, 0);

            const daysDiff = Math.floor((today.getTime() - entryDate.getTime()) / (1000 * 60 * 60 * 24));

            if (daysDiff === streak) {
                streak++;
            } else {
                break;
            }
        }

        this.updateHabit(habitId, { streak });
    }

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
