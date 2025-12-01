import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { HabitCreateScreen } from '../screens/HabitCreateScreen';
import { HabitsService } from '../services/HabitsService';

jest.mock('../services/HabitsService');

describe('HabitCreateScreen Integration', () => {
    const mockNavigation = {
        goBack: jest.fn(),
    };

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('should render form with all fields', () => {
        const { getByTestId, getByText } = render(
            <HabitCreateScreen navigation={mockNavigation} />
        );

        expect(getByTestId('habit_form_title')).toBeTruthy();
        expect(getByTestId('habit_form_emoji')).toBeTruthy();
        expect(getByTestId('recurrence_daily')).toBeTruthy();
        expect(getByTestId('recurrence_weekly')).toBeTruthy();
        expect(getByTestId('habit_form_reminder')).toBeTruthy();
        expect(getByTestId('habit_form_start_date')).toBeTruthy();
        expect(getByTestId('habit_form_submit')).toBeTruthy();
    });

    it('should show validation error when title is empty', async () => {
        const { getByTestId, getByText } = render(
            <HabitCreateScreen navigation={mockNavigation} />
        );

        const submitButton = getByTestId('habit_form_submit');
        fireEvent.press(submitButton);

        await waitFor(() => {
            expect(getByText('Title is required')).toBeTruthy();
        });
    });

    it('should create habit with valid data', async () => {
        const mockCreateHabit = jest.fn().mockResolvedValue({
            id: '1',
            title: 'Morning Run',
            recurrence: { type: 'daily' },
            startDate: '2024-01-01',
            createdAt: new Date().toISOString(),
        });

        (HabitsService.createHabit as jest.Mock) = mockCreateHabit;

        const { getByTestId } = render(<HabitCreateScreen navigation={mockNavigation} />);

        // Fill in title
        const titleInput = getByTestId('habit_form_title');
        fireEvent.changeText(titleInput, 'Morning Run');

        // Select emoji
        const emojiButton = getByTestId('emoji_🏃');
        fireEvent.press(emojiButton);

        // Submit
        const submitButton = getByTestId('habit_form_submit');
        fireEvent.press(submitButton);

        await waitFor(() => {
            expect(mockCreateHabit).toHaveBeenCalledWith(
                expect.objectContaining({
                    title: 'Morning Run',
                    emoji: '🏃',
                    recurrence: { type: 'daily' },
                })
            );
            expect(mockNavigation.goBack).toHaveBeenCalled();
        });
    });

    it('should create weekly habit with selected days', async () => {
        const mockCreateHabit = jest.fn().mockResolvedValue({
            id: '1',
            title: 'Gym',
            recurrence: { type: 'weekly', days: [1, 3, 5] },
            startDate: '2024-01-01',
            createdAt: new Date().toISOString(),
        });

        (HabitsService.createHabit as jest.Mock) = mockCreateHabit;

        const { getByTestId } = render(<HabitCreateScreen navigation={mockNavigation} />);

        // Fill in title
        const titleInput = getByTestId('habit_form_title');
        fireEvent.changeText(titleInput, 'Gym');

        // Select weekly recurrence
        const weeklyButton = getByTestId('recurrence_weekly');
        fireEvent.press(weeklyButton);

        // Select Mon, Wed, Fri
        fireEvent.press(getByTestId('weekday_1'));
        fireEvent.press(getByTestId('weekday_3'));
        fireEvent.press(getByTestId('weekday_5'));

        // Submit
        const submitButton = getByTestId('habit_form_submit');
        fireEvent.press(submitButton);

        await waitFor(() => {
            expect(mockCreateHabit).toHaveBeenCalledWith(
                expect.objectContaining({
                    title: 'Gym',
                    recurrence: { type: 'weekly', days: [1, 3, 5] },
                })
            );
        });
    });

    it('should show error when weekly recurrence has no days selected', async () => {
        const { getByTestId, getByText } = render(
            <HabitCreateScreen navigation={mockNavigation} />
        );

        // Fill in title
        const titleInput = getByTestId('habit_form_title');
        fireEvent.changeText(titleInput, 'Test Habit');

        // Select weekly recurrence but don't select any days
        const weeklyButton = getByTestId('recurrence_weekly');
        fireEvent.press(weeklyButton);

        // Submit
        const submitButton = getByTestId('habit_form_submit');
        fireEvent.press(submitButton);

        await waitFor(() => {
            expect(getByText('Please select at least one day')).toBeTruthy();
        });
    });

    it('should validate reminder time format', async () => {
        const { getByTestId, getByText } = render(
            <HabitCreateScreen navigation={mockNavigation} />
        );

        // Fill in title
        const titleInput = getByTestId('habit_form_title');
        fireEvent.changeText(titleInput, 'Test Habit');

        // Enter invalid reminder time
        const reminderInput = getByTestId('habit_form_reminder');
        fireEvent.changeText(reminderInput, '25:00'); // Invalid hour

        // Submit
        const submitButton = getByTestId('habit_form_submit');
        fireEvent.press(submitButton);

        await waitFor(() => {
            expect(getByText('Invalid time format (use HH:mm)')).toBeTruthy();
        });
    });

    it('should handle cancel action', () => {
        const { getByTestId } = render(<HabitCreateScreen navigation={mockNavigation} />);

        const cancelButton = getByTestId('habit_form_cancel');
        fireEvent.press(cancelButton);

        expect(mockNavigation.goBack).toHaveBeenCalled();
    });
});
