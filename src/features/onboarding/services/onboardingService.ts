import { OnboardingPayload } from '../types';
import { HabitsService } from '@features/habits/services/HabitsService';
import { MoodService } from '@features/mood/services/MoodService';
import { notificationsService } from '@services/notifications';
import { useUserStore } from '@state/userStore';

class OnboardingServiceClass {
    async completeOnboarding(payload: OnboardingPayload): Promise<void> {
        const { name, prefersNotifications, defaultReminderTime, firstHabit, firstMood } = payload;

        // Persist user preferences
        if (name) {
            useUserStore.getState().setName(name);
        }

        if (defaultReminderTime) {
            useUserStore.getState().setDefaultReminderTime(defaultReminderTime);
        }

        // Create first habit if provided
        if (firstHabit) {
            await HabitsService.createHabit(firstHabit);
        }

        // Log first mood if provided
        if (firstMood) {
            MoodService.logMood(firstMood);
        }

        // Handle notification preferences
        if (prefersNotifications) {
            const permission = await notificationsService.requestPermission();
            useUserStore.getState().setNotificationPreference(permission.granted);
        } else {
            useUserStore.getState().setNotificationPreference(false);
        }

        // Mark onboarding as complete
        useUserStore.getState().completeOnboarding();

        // Track analytics (placeholder - would integrate with analytics service)
        this.trackOnboardingCompleted(payload);
    }

    private trackOnboardingCompleted(payload: OnboardingPayload): void {
        // Analytics tracking would go here
        console.log('Onboarding completed', {
            hasFirstHabit: !!payload.firstHabit,
            hasFirstMood: !!payload.firstMood,
            prefersNotifications: payload.prefersNotifications,
        });
    }
}

export const onboardingService = new OnboardingServiceClass();
