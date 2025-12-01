import { HabitEntry, Recurrence } from '../types';
import { formatDateToISO, getPreviousActiveDate, parseISODate } from './recurrenceHelpers';

/**
 * Compute the current streak for a habit up to a specific date
 * A streak is the count of consecutive active days with completed entries
 * @param entries - All habit entries (should be for a single habit)
 * @param recurrence - The habit's recurrence rule
 * @param startDate - The habit's start date
 * @param upToDate - Calculate streak up to this date (defaults to today)
 * @returns The current streak count
 */
export function computeCurrentStreak(
    entries: HabitEntry[],
    recurrence: Recurrence,
    startDate: string,
    upToDate: Date = new Date()
): number {
    // Import isHabitActiveOnDate
    const { isHabitActiveOnDate } = require('./recurrenceHelpers');

    // Create a map of completed dates for O(1) lookup
    const completedDates = new Set(
        entries
            .filter(entry => entry.status === 'completed')
            .map(entry => entry.date)
    );

    let streak = 0;
    let currentDate = new Date(upToDate);
    currentDate.setHours(0, 0, 0, 0);

    // Walk backwards from upToDate, checking each active day
    while (true) {
        // Check if this date is an active date for the habit
        if (!isHabitActiveOnDate(recurrence, currentDate, startDate)) {
            // Find the previous active date
            const prevDate = getPreviousActiveDate(recurrence, currentDate, startDate);
            if (!prevDate) {
                break;
            }
            currentDate = prevDate;
            continue;
        }

        const dateStr = formatDateToISO(currentDate);

        // Check if this date has a completed entry
        if (completedDates.has(dateStr)) {
            streak++;
        } else {
            // Streak is broken
            break;
        }

        // Find the previous active date according to recurrence
        const prevDate = getPreviousActiveDate(recurrence, currentDate, startDate);
        if (!prevDate) {
            // No more active dates (reached start date or no match)
            break;
        }

        currentDate = prevDate;
    }

    return streak;
}

/**
 * Compute the best (longest) streak for a habit across all time
 * @param entries - All habit entries (should be for a single habit)
 * @param recurrence - The habit's recurrence rule
 * @param startDate - The habit's start date
 * @returns The best streak count
 */
export function computeBestStreak(
    entries: HabitEntry[],
    recurrence: Recurrence,
    startDate: string
): number {
    if (entries.length === 0) return 0;

    // Sort entries by date ascending
    const sortedEntries = entries
        .filter(entry => entry.status === 'completed')
        .sort((a, b) => a.date.localeCompare(b.date));

    if (sortedEntries.length === 0) return 0;

    let bestStreak = 0;
    let currentStreak = 0;
    let lastDate: Date | null = null;

    for (const entry of sortedEntries) {
        const entryDate = parseISODate(entry.date);

        if (lastDate === null) {
            // First entry
            currentStreak = 1;
        } else {
            // Check if this entry continues the streak
            const prevActiveDate = getPreviousActiveDate(recurrence, entryDate, startDate);

            if (prevActiveDate && formatDateToISO(prevActiveDate) === formatDateToISO(lastDate)) {
                // Streak continues
                currentStreak++;
            } else {
                // Streak broken, start new streak
                bestStreak = Math.max(bestStreak, currentStreak);
                currentStreak = 1;
            }
        }

        lastDate = entryDate;
    }

    // Check final streak
    bestStreak = Math.max(bestStreak, currentStreak);

    return bestStreak;
}

/**
 * Compute streak up to a specific date (useful for historical analysis)
 * @param entries - All habit entries
 * @param recurrence - The habit's recurrence rule
 * @param startDate - The habit's start date
 * @param targetDate - The date to calculate streak for
 * @returns The streak count on that date
 */
export function computeStreakUpToDate(
    entries: HabitEntry[],
    recurrence: Recurrence,
    startDate: string,
    targetDate: string | Date
): number {
    const date = typeof targetDate === 'string' ? parseISODate(targetDate) : targetDate;
    return computeCurrentStreak(entries, recurrence, startDate, date);
}

/**
 * Check if a habit was completed on a specific date
 * @param entries - All habit entries
 * @param date - The date to check (ISO string yyyy-MM-dd)
 * @returns true if completed on that date
 */
export function isCompletedOnDate(entries: HabitEntry[], date: string): boolean {
    return entries.some(entry => entry.date === date && entry.status === 'completed');
}

/**
 * Get completion percentage for a habit over a date range
 * @param entries - All habit entries
 * @param recurrence - The habit's recurrence rule
 * @param startDate - The habit's start date
 * @param fromDate - Start of range
 * @param toDate - End of range
 * @returns Percentage (0-100) of active days completed
 */
export function getCompletionPercentage(
    entries: HabitEntry[],
    recurrence: Recurrence,
    startDate: string,
    fromDate: Date,
    toDate: Date
): number {
    const completedDates = new Set(
        entries
            .filter(entry => entry.status === 'completed')
            .map(entry => entry.date)
    );

    let totalActiveDays = 0;
    let completedDays = 0;

    const currentDate = new Date(fromDate);
    currentDate.setHours(0, 0, 0, 0);

    const endDate = new Date(toDate);
    endDate.setHours(0, 0, 0, 0);

    // Import isHabitActiveOnDate to check each day
    const { isHabitActiveOnDate } = require('./recurrenceHelpers');

    while (currentDate <= endDate) {
        if (isHabitActiveOnDate(recurrence, currentDate, startDate)) {
            totalActiveDays++;
            const dateStr = formatDateToISO(currentDate);
            if (completedDates.has(dateStr)) {
                completedDays++;
            }
        }
        currentDate.setDate(currentDate.getDate() + 1);
    }

    if (totalActiveDays === 0) return 0;
    return Math.round((completedDays / totalActiveDays) * 100);
}
