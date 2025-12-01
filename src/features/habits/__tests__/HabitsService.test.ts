import { HabitsService } from '../HabitsService';
import { storage } from '@services/storage';
import { notificationsService } from '@services/notifications';

jest.mock('@services/storage');
jest.mock('@services/notifications');

describe('HabitsService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        (storage.getObject as jest.Mock).mockReturnValue([]);
    });

    describe('createHabit', () => {
        it('should create a habit with generated id and timestamp', async () => {
            const habitData = {
                title: 'Morning Run',
                emoji: '🏃',
                recurrence: { type: 'daily' as const },
            };

            const habit = await HabitsService.createHabit(habitData);

            expect(habit.id).toBeDefined();
            expect(habit.createdAt).toBeDefined();
            expect(habit.streak).toBe(0);
            expect(habit.title).toBe('Morning Run');
            expect(storage.setObject).toHaveBeenCalledWith('habits', [habit]);
        });

        it('should schedule notification if reminder time is set', async () => {
            const habitData = {
                title: 'Evening Yoga',
                recurrence: { type: 'daily' as const },
                reminderTime: '18:00',
            };

            await HabitsService.createHabit(habitData);

            expect(notificationsService.scheduleNotification).toHaveBeenCalled();
        });

        it('should not schedule notification if no reminder time', async () => {
            const habitData = {
                title: 'Reading',
                recurrence: { type: 'daily' as const },
            };

            await HabitsService.createHabit(habitData);

            expect(notificationsService.scheduleNotification).not.toHaveBeenCalled();
        });
    });

    describe('getHabits', () => {
        it('should return empty array when no habits exist', () => {
            const habits = HabitsService.getHabits();
            expect(habits).toEqual([]);
        });

        it('should return all habits from storage', () => {
            const mockHabits = [
                { id: '1', title: 'Habit 1', recurrence: { type: 'daily' }, createdAt: '', streak: 0 },
                { id: '2', title: 'Habit 2', recurrence: { type: 'daily' }, createdAt: '', streak: 0 },
            ];
            (storage.getObject as jest.Mock).mockReturnValue(mockHabits);

            const habits = HabitsService.getHabits();
            expect(habits).toEqual(mockHabits);
        });
    });

    describe('logHabitEntry', () => {
        it('should create a habit entry', () => {
            const entry = HabitsService.logHabitEntry('habit-1', 'Felt great!');

            expect(entry.id).toBeDefined();
            expect(entry.habitId).toBe('habit-1');
            expect(entry.completedAt).toBeDefined();
            expect(entry.note).toBe('Felt great!');
            expect(storage.setObject).toHaveBeenCalledWith('habit_entries', [entry]);
        });
    });

    describe('deleteHabit', () => {
        it('should remove habit and cancel notification', async () => {
            const mockHabits = [
                { id: '1', title: 'Habit 1', recurrence: { type: 'daily' }, createdAt: '', streak: 0 },
                { id: '2', title: 'Habit 2', recurrence: { type: 'daily' }, createdAt: '', streak: 0 },
            ];
            (storage.getObject as jest.Mock).mockReturnValue(mockHabits);

            await HabitsService.deleteHabit('1');

            expect(storage.setObject).toHaveBeenCalledWith('habits', [mockHabits[1]]);
            expect(notificationsService.cancelNotification).toHaveBeenCalledWith('habit_1');
        });
    });
});
