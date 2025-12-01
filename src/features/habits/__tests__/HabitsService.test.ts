import { HabitsService } from '../services/HabitsService';
import { storage } from '@services/storage';
import { notificationsService } from '@services/notifications';
import { Habit, HabitEntry } from '../types';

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
                startDate: '2024-01-01',
            };

            const habit = await HabitsService.createHabit(habitData);

            expect(habit.id).toBeDefined();
            expect(habit.createdAt).toBeDefined();
            expect(habit.title).toBe('Morning Run');
            expect(habit.startDate).toBe('2024-01-01');
            expect(storage.setObject).toHaveBeenCalledWith('habits', [habit]);
        });

        it('should schedule notification if reminder time is set', async () => {
            const habitData = {
                title: 'Evening Yoga',
                recurrence: { type: 'daily' as const },
                reminderTime: '18:00',
                startDate: '2024-01-01',
            };

            await HabitsService.createHabit(habitData);

            expect(notificationsService.scheduleNotification).toHaveBeenCalled();
        });

        it('should not schedule notification if no reminder time', async () => {
            const habitData = {
                title: 'Reading',
                recurrence: { type: 'daily' as const },
                startDate: '2024-01-01',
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
            const mockHabits: Habit[] = [
                {
                    id: '1',
                    title: 'Habit 1',
                    recurrence: { type: 'daily' },
                    createdAt: '',
                    startDate: '2024-01-01',
                },
                {
                    id: '2',
                    title: 'Habit 2',
                    recurrence: { type: 'daily' },
                    createdAt: '',
                    startDate: '2024-01-01',
                },
            ];
            (storage.getObject as jest.Mock).mockReturnValue(mockHabits);

            const habits = HabitsService.getHabits();
            expect(habits).toEqual(mockHabits);
        });
    });

    describe('getTodaysHabits', () => {
        it('should return habits active on specified date', async () => {
            const mockHabits: Habit[] = [
                {
                    id: '1',
                    title: 'Daily Habit',
                    recurrence: { type: 'daily' },
                    createdAt: '',
                    startDate: '2024-01-01',
                },
                {
                    id: '2',
                    title: 'Weekly Habit',
                    recurrence: { type: 'weekly', days: [1] }, // Monday only
                    createdAt: '',
                    startDate: '2024-01-01',
                },
            ];

            (storage.getObject as jest.Mock).mockImplementation((key: string) => {
                if (key === 'habits') return mockHabits;
                if (key === 'habit_entries') return [];
                return [];
            });

            // 2024-01-01 is Monday
            const todaysHabits = await HabitsService.getTodaysHabits('2024-01-01');

            expect(todaysHabits).toHaveLength(2); // Both should be active
            expect(todaysHabits[0].habit.id).toBe('1');
            expect(todaysHabits[1].habit.id).toBe('2');
        });

        it('should include entry if habit was completed today', async () => {
            const mockHabits: Habit[] = [
                {
                    id: '1',
                    title: 'Daily Habit',
                    recurrence: { type: 'daily' },
                    createdAt: '',
                    startDate: '2024-01-01',
                },
            ];

            const mockEntries: HabitEntry[] = [
                {
                    id: 'e1',
                    habitId: '1',
                    date: '2024-01-05',
                    status: 'completed',
                    createdAt: '',
                },
            ];

            (storage.getObject as jest.Mock).mockImplementation((key: string) => {
                if (key === 'habits') return mockHabits;
                if (key === 'habit_entries') return mockEntries;
                return [];
            });

            const todaysHabits = await HabitsService.getTodaysHabits('2024-01-05');

            expect(todaysHabits).toHaveLength(1);
            expect(todaysHabits[0].entry).toBeDefined();
            expect(todaysHabits[0].entry?.status).toBe('completed');
        });
    });

    describe('completeHabit', () => {
        it('should create a habit entry for today', async () => {
            const today = new Date().toISOString().split('T')[0];
            const mockHabit: Habit = {
                id: 'h1',
                title: 'Test Habit',
                recurrence: { type: 'daily' },
                createdAt: '',
                startDate: '2024-01-01',
            };

            (storage.getObject as jest.Mock).mockImplementation((key: string) => {
                if (key === 'habits') return [mockHabit];
                if (key === 'habit_entries') return [];
                return [];
            });

            const entry = await HabitsService.completeHabit('h1', today, 'Felt great!');

            expect(entry.id).toBeDefined();
            expect(entry.habitId).toBe('h1');
            expect(entry.date).toBe(today);
            expect(entry.status).toBe('completed');
            expect(entry.note).toBe('Felt great!');
            expect(storage.setObject).toHaveBeenCalledWith(
                'habit_entries',
                expect.arrayContaining([entry])
            );
        });

        it('should throw error if habit not found', async () => {
            (storage.getObject as jest.Mock).mockReturnValue([]);

            await expect(HabitsService.completeHabit('nonexistent')).rejects.toThrow(
                'Habit with id nonexistent not found'
            );
        });

        it('should throw error for future date', async () => {
            const mockHabit: Habit = {
                id: 'h1',
                title: 'Test Habit',
                recurrence: { type: 'daily' },
                createdAt: '',
                startDate: '2024-01-01',
            };

            (storage.getObject as jest.Mock).mockImplementation((key: string) => {
                if (key === 'habits') return [mockHabit];
                return [];
            });

            const futureDate = new Date();
            futureDate.setDate(futureDate.getDate() + 1);
            const futureDateStr = futureDate.toISOString().split('T')[0];

            await expect(HabitsService.completeHabit('h1', futureDateStr)).rejects.toThrow(
                'Cannot complete habit for future date'
            );
        });

        it('should throw error for date more than 7 days in past', async () => {
            const mockHabit: Habit = {
                id: 'h1',
                title: 'Test Habit',
                recurrence: { type: 'daily' },
                createdAt: '',
                startDate: '2024-01-01',
            };

            (storage.getObject as jest.Mock).mockImplementation((key: string) => {
                if (key === 'habits') return [mockHabit];
                return [];
            });

            const pastDate = new Date();
            pastDate.setDate(pastDate.getDate() - 8);
            const pastDateStr = pastDate.toISOString().split('T')[0];

            await expect(HabitsService.completeHabit('h1', pastDateStr)).rejects.toThrow(
                'Cannot complete habit more than 7 days in the past'
            );
        });

        it('should update existing entry if already exists', async () => {
            const today = new Date().toISOString().split('T')[0];
            const mockHabit: Habit = {
                id: 'h1',
                title: 'Test Habit',
                recurrence: { type: 'daily' },
                createdAt: '',
                startDate: '2024-01-01',
            };

            const existingEntry: HabitEntry = {
                id: 'e1',
                habitId: 'h1',
                date: today,
                status: 'skipped',
                createdAt: '',
            };

            (storage.getObject as jest.Mock).mockImplementation((key: string) => {
                if (key === 'habits') return [mockHabit];
                if (key === 'habit_entries') return [existingEntry];
                return [];
            });

            const entry = await HabitsService.completeHabit('h1', today, 'Changed my mind');

            expect(entry.id).toBe('e1');
            expect(entry.status).toBe('completed');
            expect(entry.note).toBe('Changed my mind');
        });
    });

    describe('getStreak', () => {
        it('should return current and best streak', async () => {
            const mockHabit: Habit = {
                id: 'h1',
                title: 'Test Habit',
                recurrence: { type: 'daily' },
                createdAt: '',
                startDate: '2024-01-01',
            };

            const mockEntries: HabitEntry[] = [
                { id: 'e1', habitId: 'h1', date: '2024-01-01', status: 'completed', createdAt: '' },
                { id: 'e2', habitId: 'h1', date: '2024-01-02', status: 'completed', createdAt: '' },
                { id: 'e3', habitId: 'h1', date: '2024-01-03', status: 'completed', createdAt: '' },
            ];

            (storage.getObject as jest.Mock).mockImplementation((key: string) => {
                if (key === 'habits') return [mockHabit];
                if (key === 'habit_entries') return mockEntries;
                return [];
            });

            const streak = await HabitsService.getStreak('h1');

            expect(streak.current).toBeGreaterThanOrEqual(0);
            expect(streak.best).toBeGreaterThanOrEqual(0);
        });

        it('should throw error if habit not found', async () => {
            (storage.getObject as jest.Mock).mockReturnValue([]);

            await expect(HabitsService.getStreak('nonexistent')).rejects.toThrow(
                'Habit with id nonexistent not found'
            );
        });
    });

    describe('deleteHabit', () => {
        it('should remove habit and cancel notification', async () => {
            const mockHabits: Habit[] = [
                {
                    id: '1',
                    title: 'Habit 1',
                    recurrence: { type: 'daily' },
                    createdAt: '',
                    startDate: '2024-01-01',
                },
                {
                    id: '2',
                    title: 'Habit 2',
                    recurrence: { type: 'daily' },
                    createdAt: '',
                    startDate: '2024-01-01',
                },
            ];

            const mockEntries: HabitEntry[] = [
                { id: 'e1', habitId: '1', date: '2024-01-01', status: 'completed', createdAt: '' },
                { id: 'e2', habitId: '2', date: '2024-01-01', status: 'completed', createdAt: '' },
            ];

            (storage.getObject as jest.Mock).mockImplementation((key: string) => {
                if (key === 'habits') return mockHabits;
                if (key === 'habit_entries') return mockEntries;
                return [];
            });

            await HabitsService.deleteHabit('1');

            expect(storage.setObject).toHaveBeenCalledWith('habits', [mockHabits[1]]);
            expect(storage.setObject).toHaveBeenCalledWith('habit_entries', [mockEntries[1]]);
            expect(notificationsService.cancelNotification).toHaveBeenCalledWith('habit_1');
        });
    });
});
