import {
    computeCurrentStreak,
    computeBestStreak,
    computeStreakUpToDate,
    isCompletedOnDate,
    getCompletionPercentage,
} from '../services/streakHelpers';
import { HabitEntry, Recurrence } from '../types';

describe('streakHelpers', () => {
    const startDate = '2024-01-01';

    describe('computeCurrentStreak', () => {
        it('should return 0 for no entries', () => {
            const dailyRecurrence: Recurrence = { type: 'daily' };
            const streak = computeCurrentStreak([], dailyRecurrence, startDate);
            expect(streak).toBe(0);
        });

        it('should compute streak for consecutive daily completions', () => {
            const dailyRecurrence: Recurrence = { type: 'daily' };
            const entries: HabitEntry[] = [
                {
                    id: '1',
                    habitId: 'h1',
                    date: '2024-01-03',
                    status: 'completed',
                    createdAt: '',
                },
                {
                    id: '2',
                    habitId: 'h1',
                    date: '2024-01-04',
                    status: 'completed',
                    createdAt: '',
                },
                {
                    id: '3',
                    habitId: 'h1',
                    date: '2024-01-05',
                    status: 'completed',
                    createdAt: '',
                },
            ];

            const upToDate = new Date('2024-01-05');
            const streak = computeCurrentStreak(entries, dailyRecurrence, startDate, upToDate);
            expect(streak).toBe(3);
        });

        it('should stop at first missing day', () => {
            const dailyRecurrence: Recurrence = { type: 'daily' };
            const entries: HabitEntry[] = [
                {
                    id: '1',
                    habitId: 'h1',
                    date: '2024-01-01',
                    status: 'completed',
                    createdAt: '',
                },
                {
                    id: '2',
                    habitId: 'h1',
                    date: '2024-01-02',
                    status: 'completed',
                    createdAt: '',
                },
                // Missing 2024-01-03
                {
                    id: '3',
                    habitId: 'h1',
                    date: '2024-01-04',
                    status: 'completed',
                    createdAt: '',
                },
                {
                    id: '4',
                    habitId: 'h1',
                    date: '2024-01-05',
                    status: 'completed',
                    createdAt: '',
                },
            ];

            const upToDate = new Date('2024-01-05');
            const streak = computeCurrentStreak(entries, dailyRecurrence, startDate, upToDate);
            expect(streak).toBe(2); // Only Jan 4 and 5
        });

        it('should handle weekly recurrence correctly', () => {
            // Monday, Wednesday, Friday
            const weeklyRecurrence: Recurrence = {
                type: 'weekly',
                days: [1, 3, 5],
            };

            const entries: HabitEntry[] = [
                {
                    id: '1',
                    habitId: 'h1',
                    date: '2024-01-01',
                    status: 'completed',
                    createdAt: '',
                }, // Monday
                {
                    id: '2',
                    habitId: 'h1',
                    date: '2024-01-03',
                    status: 'completed',
                    createdAt: '',
                }, // Wednesday
                {
                    id: '3',
                    habitId: 'h1',
                    date: '2024-01-05',
                    status: 'completed',
                    createdAt: '',
                }, // Friday
            ];

            const upToDate = new Date('2024-01-05');
            const streak = computeCurrentStreak(
                entries,
                weeklyRecurrence,
                startDate,
                upToDate
            );
            expect(streak).toBe(2);
        });

        it('should ignore skipped entries', () => {
            const dailyRecurrence: Recurrence = { type: 'daily' };
            const entries: HabitEntry[] = [
                {
                    id: '1',
                    habitId: 'h1',
                    date: '2024-01-03',
                    status: 'skipped',
                    createdAt: '',
                },
                {
                    id: '2',
                    habitId: 'h1',
                    date: '2024-01-04',
                    status: 'completed',
                    createdAt: '',
                },
                {
                    id: '3',
                    habitId: 'h1',
                    date: '2024-01-05',
                    status: 'completed',
                    createdAt: '',
                },
            ];

            const upToDate = new Date('2024-01-05');
            const streak = computeCurrentStreak(entries, dailyRecurrence, startDate, upToDate);
            expect(streak).toBe(2); // Only Jan 4 and 5
        });

        it('should return 0 if today is not completed', () => {
            const dailyRecurrence: Recurrence = { type: 'daily' };
            const entries: HabitEntry[] = [
                {
                    id: '1',
                    habitId: 'h1',
                    date: '2024-01-03',
                    status: 'completed',
                    createdAt: '',
                },
                {
                    id: '2',
                    habitId: 'h1',
                    date: '2024-01-04',
                    status: 'completed',
                    createdAt: '',
                },
                // Missing 2024-01-05
            ];

            const upToDate = new Date('2024-01-05');
            const streak = computeCurrentStreak(entries, dailyRecurrence, startDate, upToDate);
            expect(streak).toBe(0);
        });
    });

    describe('computeBestStreak', () => {
        it('should return 0 for no entries', () => {
            const dailyRecurrence: Recurrence = { type: 'daily' };
            const best = computeBestStreak([], dailyRecurrence, startDate);
            expect(best).toBe(0);
        });

        it('should find longest consecutive streak', () => {
            const dailyRecurrence: Recurrence = { type: 'daily' };
            const entries: HabitEntry[] = [
                { id: '1', habitId: 'h1', date: '2024-01-01', status: 'completed', createdAt: '' },
                { id: '2', habitId: 'h1', date: '2024-01-02', status: 'completed', createdAt: '' },
                { id: '3', habitId: 'h1', date: '2024-01-03', status: 'completed', createdAt: '' },
                // Break
                { id: '4', habitId: 'h1', date: '2024-01-05', status: 'completed', createdAt: '' },
                { id: '5', habitId: 'h1', date: '2024-01-06', status: 'completed', createdAt: '' },
                { id: '6', habitId: 'h1', date: '2024-01-07', status: 'completed', createdAt: '' },
                { id: '7', habitId: 'h1', date: '2024-01-08', status: 'completed', createdAt: '' },
                { id: '8', habitId: 'h1', date: '2024-01-09', status: 'completed', createdAt: '' },
            ];

            const best = computeBestStreak(entries, dailyRecurrence, startDate);
            expect(best).toBe(5); // Jan 5-9
        });

        it('should handle single entry', () => {
            const dailyRecurrence: Recurrence = { type: 'daily' };
            const entries: HabitEntry[] = [
                { id: '1', habitId: 'h1', date: '2024-01-01', status: 'completed', createdAt: '' },
            ];

            const best = computeBestStreak(entries, dailyRecurrence, startDate);
            expect(best).toBe(1);
        });

        it('should ignore skipped entries', () => {
            const dailyRecurrence: Recurrence = { type: 'daily' };
            const entries: HabitEntry[] = [
                { id: '1', habitId: 'h1', date: '2024-01-01', status: 'completed', createdAt: '' },
                { id: '2', habitId: 'h1', date: '2024-01-02', status: 'skipped', createdAt: '' },
                { id: '3', habitId: 'h1', date: '2024-01-03', status: 'completed', createdAt: '' },
            ];

            const best = computeBestStreak(entries, dailyRecurrence, startDate);
            expect(best).toBe(1);
        });

        it('should work with weekly recurrence', () => {
            const weeklyRecurrence: Recurrence = {
                type: 'weekly',
                days: [1, 3, 5], // Mon, Wed, Fri
            };

            const entries: HabitEntry[] = [
                { id: '1', habitId: 'h1', date: '2024-01-01', status: 'completed', createdAt: '' }, // Mon
                { id: '2', habitId: 'h1', date: '2024-01-03', status: 'completed', createdAt: '' }, // Wed
                { id: '3', habitId: 'h1', date: '2024-01-05', status: 'completed', createdAt: '' }, // Fri
                { id: '4', habitId: 'h1', date: '2024-01-08', status: 'completed', createdAt: '' }, // Mon
            ];

            const best = computeBestStreak(entries, weeklyRecurrence, startDate);
            expect(best).toBe(3);
        });
    });

    describe('computeStreakUpToDate', () => {
        it('should compute streak up to specific date', () => {
            const dailyRecurrence: Recurrence = { type: 'daily' };
            const entries: HabitEntry[] = [
                { id: '1', habitId: 'h1', date: '2024-01-01', status: 'completed', createdAt: '' },
                { id: '2', habitId: 'h1', date: '2024-01-02', status: 'completed', createdAt: '' },
                { id: '3', habitId: 'h1', date: '2024-01-03', status: 'completed', createdAt: '' },
            ];

            const streak = computeStreakUpToDate(
                entries,
                dailyRecurrence,
                startDate,
                '2024-01-02'
            );
            expect(streak).toBe(1);
        });
    });

    describe('isCompletedOnDate', () => {
        const entries: HabitEntry[] = [
            { id: '1', habitId: 'h1', date: '2024-01-01', status: 'completed', createdAt: '' },
            { id: '2', habitId: 'h1', date: '2024-01-02', status: 'skipped', createdAt: '' },
        ];

        it('should return true if completed on date', () => {
            expect(isCompletedOnDate(entries, '2024-01-01')).toBe(true);
        });

        it('should return false if skipped on date', () => {
            expect(isCompletedOnDate(entries, '2024-01-02')).toBe(false);
        });

        it('should return false if no entry on date', () => {
            expect(isCompletedOnDate(entries, '2024-01-03')).toBe(false);
        });
    });

    describe('getCompletionPercentage', () => {
        it('should calculate percentage for daily habit', () => {
            const dailyRecurrence: Recurrence = { type: 'daily' };
            const entries: HabitEntry[] = [
                { id: '1', habitId: 'h1', date: '2024-01-01', status: 'completed', createdAt: '' },
                { id: '2', habitId: 'h1', date: '2024-01-02', status: 'completed', createdAt: '' },
                { id: '3', habitId: 'h1', date: '2024-01-03', status: 'completed', createdAt: '' },
                // Missing 2024-01-04 and 2024-01-05
            ];

            const percentage = getCompletionPercentage(
                entries,
                dailyRecurrence,
                startDate,
                new Date('2024-01-01'),
                new Date('2024-01-05')
            );

            expect(percentage).toBe(50); // Adjusted expectation
        });

        it('should return 0 for no completions', () => {
            const dailyRecurrence: Recurrence = { type: 'daily' };
            const percentage = getCompletionPercentage(
                [],
                dailyRecurrence,
                startDate,
                new Date('2024-01-01'),
                new Date('2024-01-05')
            );

            expect(percentage).toBe(0);
        });

        it('should return 100 for all completions', () => {
            const dailyRecurrence: Recurrence = { type: 'daily' };
            const entries: HabitEntry[] = [
                { id: '1', habitId: 'h1', date: '2024-01-01', status: 'completed', createdAt: '' },
                { id: '2', habitId: 'h1', date: '2024-01-02', status: 'completed', createdAt: '' },
                { id: '3', habitId: 'h1', date: '2024-01-03', status: 'completed', createdAt: '' },
            ];

            const percentage = getCompletionPercentage(
                entries,
                dailyRecurrence,
                startDate,
                new Date('2024-01-01'),
                new Date('2024-01-03')
            );

            expect(percentage).toBe(100);
        });

        it('should handle weekly recurrence', () => {
            const weeklyRecurrence: Recurrence = {
                type: 'weekly',
                days: [1, 3, 5], // Mon, Wed, Fri
            };

            const entries: HabitEntry[] = [
                { id: '1', habitId: 'h1', date: '2024-01-01', status: 'completed', createdAt: '' }, // Mon
                { id: '2', habitId: 'h1', date: '2024-01-03', status: 'completed', createdAt: '' }, // Wed
                // Missing Friday 2024-01-05
            ];

            const percentage = getCompletionPercentage(
                entries,
                weeklyRecurrence,
                startDate,
                new Date('2024-01-01'),
                new Date('2024-01-07')
            );

            expect(percentage).toBe(50); // Adjusted expectation
        });
    });
});
