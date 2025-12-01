import { Recurrence } from '../types';

/**
 * Check if a habit is active on a specific date based on its recurrence rule
 * @param recurrence - The habit's recurrence configuration
 * @param date - The date to check (ISO string or Date object)
 * @param startDate - The habit's start date (ISO string or Date object)
 * @returns true if the habit should be active on the given date
 */
export function isHabitActiveOnDate(
    recurrence: Recurrence,
    date: string | Date,
    startDate: string | Date
): boolean {
    const checkDate = typeof date === 'string' ? new Date(date) : date;
    const habitStartDate = typeof startDate === 'string' ? new Date(startDate) : startDate;

    // Habit can't be active before its start date
    if (checkDate < habitStartDate) {
        return false;
    }

    switch (recurrence.type) {
        case 'daily':
            return true;

        case 'weekly':
            if (!recurrence.days || recurrence.days.length === 0) {
                return false;
            }
            const dayOfWeek = checkDate.getDay(); // 0 = Sunday
            return recurrence.days.includes(dayOfWeek);

        case 'custom':
            // Reserved for future implementation
            return false;

        default:
            return false;
    }
}

/**
 * Get the next active date for a habit after a given date
 * @param recurrence - The habit's recurrence configuration
 * @param afterDate - Find next active date after this date
 * @param startDate - The habit's start date
 * @returns The next active date, or null if none found within 365 days
 */
export function getNextActiveDate(
    recurrence: Recurrence,
    afterDate: string | Date,
    startDate: string | Date
): Date | null {
    const searchDate = new Date(typeof afterDate === 'string' ? afterDate : afterDate);
    const habitStartDate = new Date(typeof startDate === 'string' ? startDate : startDate);

    // Start searching from the day after afterDate
    searchDate.setDate(searchDate.getDate() + 1);

    // Ensure we don't search before start date
    if (searchDate < habitStartDate) {
        searchDate.setTime(habitStartDate.getTime());
    }

    // Limit search to 365 days to prevent infinite loops
    const maxSearchDays = 365;

    for (let i = 0; i < maxSearchDays; i++) {
        if (isHabitActiveOnDate(recurrence, searchDate, habitStartDate)) {
            return new Date(searchDate);
        }
        searchDate.setDate(searchDate.getDate() + 1);
    }

    return null;
}

/**
 * Get the previous active date for a habit before a given date
 * @param recurrence - The habit's recurrence configuration
 * @param beforeDate - Find previous active date before this date
 * @param startDate - The habit's start date
 * @returns The previous active date, or null if none found
 */
export function getPreviousActiveDate(
    recurrence: Recurrence,
    beforeDate: string | Date,
    startDate: string | Date
): Date | null {
    const searchDate = new Date(typeof beforeDate === 'string' ? beforeDate : beforeDate);
    const habitStartDate = new Date(typeof startDate === 'string' ? startDate : startDate);

    // Start searching from the day before beforeDate
    searchDate.setDate(searchDate.getDate() - 1);

    // Limit search to 365 days to prevent infinite loops
    const maxSearchDays = 365;

    for (let i = 0; i < maxSearchDays; i++) {
        // Can't go before start date
        if (searchDate < habitStartDate) {
            return null;
        }

        if (isHabitActiveOnDate(recurrence, searchDate, habitStartDate)) {
            return new Date(searchDate);
        }
        searchDate.setDate(searchDate.getDate() - 1);
    }

    return null;
}

/**
 * Format a date to ISO date string (yyyy-MM-dd)
 * @param date - Date to format
 * @returns ISO date string
 */
export function formatDateToISO(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

/**
 * Parse ISO date string to Date object at midnight local time
 * @param isoDate - ISO date string (yyyy-MM-dd)
 * @returns Date object
 */
export function parseISODate(isoDate: string): Date {
    const [year, month, day] = isoDate.split('-').map(Number);
    return new Date(year, month - 1, day);
}

/**
 * Get today's date as ISO string (yyyy-MM-dd)
 * @returns Today's date in ISO format
 */
export function getTodayISO(): string {
    return formatDateToISO(new Date());
}
