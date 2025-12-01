import {
    isHabitActiveOnDate,
    getNextActiveDate,
    getPreviousActiveDate,
    formatDateToISO,
    parseISODate,
    getTodayISO,
} from '../services/recurrenceHelpers';
import { Recurrence } from '../types';

describe('recurrenceHelpers', () => {
    describe('formatDateToISO', () => {
        it('should format date to yyyy-MM-dd', () => {
            const date = new Date(2024, 0, 5); // Jan 5, 2024
            expect(formatDateToISO(date)).toBe('2024-01-05');
        });

        it('should pad single digit months and days', () => {
            const date = new Date(2024, 0, 1); // Jan 1, 2024
            expect(formatDateToISO(date)).toBe('2024-01-01');
        });
    });

    describe('parseISODate', () => {
        it('should parse ISO date string to Date', () => {
            const date = parseISODate('2024-01-05');
            expect(date.getFullYear()).toBe(2024);
            expect(date.getMonth()).toBe(0); // January
            expect(date.getDate()).toBe(5);
        });
    });

    describe('getTodayISO', () => {
        it('should return today as ISO string', () => {
            const today = getTodayISO();
            expect(today).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        });
    });

    describe('isHabitActiveOnDate', () => {
        const startDate = '2024-01-01';

        describe('daily recurrence', () => {
            const dailyRecurrence: Recurrence = { type: 'daily' };

            it('should be active on any date after start', () => {
                expect(isHabitActiveOnDate(dailyRecurrence, '2024-01-01', startDate)).toBe(true);
                expect(isHabitActiveOnDate(dailyRecurrence, '2024-01-15', startDate)).toBe(true);
                expect(isHabitActiveOnDate(dailyRecurrence, '2024-12-31', startDate)).toBe(true);
            });

            it('should not be active before start date', () => {
                expect(isHabitActiveOnDate(dailyRecurrence, '2023-12-31', startDate)).toBe(false);
            });

            it('should be active on start date', () => {
                expect(isHabitActiveOnDate(dailyRecurrence, startDate, startDate)).toBe(true);
            });
        });

        describe('weekly recurrence', () => {
            it('should be active on specified weekdays', () => {
                // Monday, Wednesday, Friday (1, 3, 5)
                const weeklyRecurrence: Recurrence = {
                    type: 'weekly',
                    days: [1, 3, 5],
                };

                // 2024-01-01 is Monday
                expect(isHabitActiveOnDate(weeklyRecurrence, '2024-01-01', startDate)).toBe(true);
                // 2024-01-02 is Tuesday
                expect(isHabitActiveOnDate(weeklyRecurrence, '2024-01-02', startDate)).toBe(false);
                // 2024-01-03 is Wednesday
                expect(isHabitActiveOnDate(weeklyRecurrence, '2024-01-03', startDate)).toBe(true);
                // 2024-01-05 is Friday
                expect(isHabitActiveOnDate(weeklyRecurrence, '2024-01-05', startDate)).toBe(true);
            });

            it('should handle Sunday (0) correctly', () => {
                const sundayRecurrence: Recurrence = {
                    type: 'weekly',
                    days: [0], // Sunday
                };

                // 2024-01-07 is Sunday
                expect(isHabitActiveOnDate(sundayRecurrence, '2024-01-07', startDate)).toBe(true);
                // 2024-01-08 is Monday
                expect(isHabitActiveOnDate(sundayRecurrence, '2024-01-08', startDate)).toBe(false);
            });

            it('should return false if no days specified', () => {
                const emptyRecurrence: Recurrence = {
                    type: 'weekly',
                    days: [],
                };

                expect(isHabitActiveOnDate(emptyRecurrence, '2024-01-01', startDate)).toBe(false);
            });

            it('should not be active before start date even on correct weekday', () => {
                const weeklyRecurrence: Recurrence = {
                    type: 'weekly',
                    days: [1], // Monday
                };

                // 2023-12-25 is Monday but before start date
                expect(isHabitActiveOnDate(weeklyRecurrence, '2023-12-25', '2024-01-01')).toBe(
                    false
                );
            });
        });

        describe('custom recurrence', () => {
            it('should return false (reserved for future)', () => {
                const customRecurrence: Recurrence = {
                    type: 'custom',
                    rule: 'every 3 days',
                };

                expect(isHabitActiveOnDate(customRecurrence, '2024-01-01', startDate)).toBe(false);
            });
        });
    });

    describe('getNextActiveDate', () => {
        const startDate = '2024-01-01';

        it('should find next day for daily recurrence', () => {
            const dailyRecurrence: Recurrence = { type: 'daily' };
            const next = getNextActiveDate(dailyRecurrence, '2024-01-05', startDate);

            expect(next).not.toBeNull();
            expect(formatDateToISO(next!)).toBe('2024-01-06');
        });

        it('should find next matching weekday for weekly recurrence', () => {
            // Monday and Friday
            const weeklyRecurrence: Recurrence = {
                type: 'weekly',
                days: [1, 5],
            };

            // After Monday (2024-01-01), next is Friday (2024-01-05)
            const next = getNextActiveDate(weeklyRecurrence, '2024-01-01', startDate);
            expect(next).not.toBeNull();
            expect(formatDateToISO(next!)).toBe('2024-01-05');
        });

        it('should wrap to next week if needed', () => {
            const weeklyRecurrence: Recurrence = {
                type: 'weekly',
                days: [1], // Monday only
            };

            // After Friday (2024-01-05), next Monday is 2024-01-08
            const next = getNextActiveDate(weeklyRecurrence, '2024-01-05', startDate);
            expect(next).not.toBeNull();
            expect(formatDateToISO(next!)).toBe('2024-01-08');
        });

        it('should respect start date', () => {
            const dailyRecurrence: Recurrence = { type: 'daily' };
            const next = getNextActiveDate(dailyRecurrence, '2023-12-25', '2024-01-01');

            expect(next).not.toBeNull();
            expect(formatDateToISO(next!)).toBe('2024-01-01');
        });

        it('should return null for custom recurrence', () => {
            const customRecurrence: Recurrence = {
                type: 'custom',
                rule: 'test',
            };

            const next = getNextActiveDate(customRecurrence, '2024-01-01', startDate);
            expect(next).toBeNull();
        });
    });

    describe('getPreviousActiveDate', () => {
        const startDate = '2024-01-01';

        it('should find previous day for daily recurrence', () => {
            const dailyRecurrence: Recurrence = { type: 'daily' };
            const prev = getPreviousActiveDate(dailyRecurrence, '2024-01-05', startDate);

            expect(prev).not.toBeNull();
            expect(formatDateToISO(prev!)).toBe('2024-01-04');
        });

        it('should find previous matching weekday for weekly recurrence', () => {
            // Monday and Friday
            const weeklyRecurrence: Recurrence = {
                type: 'weekly',
                days: [1, 5],
            };

            // Before Friday (2024-01-05), previous is Monday (2024-01-01)
            const prev = getPreviousActiveDate(weeklyRecurrence, '2024-01-05', startDate);
            expect(prev).not.toBeNull();
            expect(formatDateToISO(prev!)).toBe('2024-01-01');
        });

        it('should return null if before start date', () => {
            const dailyRecurrence: Recurrence = { type: 'daily' };
            const prev = getPreviousActiveDate(dailyRecurrence, '2024-01-01', startDate);

            expect(prev).toBeNull();
        });

        it('should return null for custom recurrence', () => {
            const customRecurrence: Recurrence = {
                type: 'custom',
                rule: 'test',
            };

            const prev = getPreviousActiveDate(customRecurrence, '2024-01-05', startDate);
            expect(prev).toBeNull();
        });

        it('should wrap to previous week if needed', () => {
            const weeklyRecurrence: Recurrence = {
                type: 'weekly',
                days: [5], // Friday only
            };

            // Before Monday (2024-01-08), previous Friday is 2024-01-05
            const prev = getPreviousActiveDate(weeklyRecurrence, '2024-01-08', startDate);
            expect(prev).not.toBeNull();
            expect(formatDateToISO(prev!)).toBe('2024-01-05');
        });
    });
});
