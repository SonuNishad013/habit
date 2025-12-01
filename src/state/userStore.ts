import { create } from 'zustand';
import { storage } from '@services/storage';

interface UserState {
    name: string | null;
    hasCompletedOnboarding: boolean;
    prefersNotifications: boolean;
    defaultReminderTime: string | null;
    setName: (name: string) => void;
    completeOnboarding: () => void;
    setNotificationPreference: (enabled: boolean) => void;
    setDefaultReminderTime: (time: string) => void;
}

export const useUserStore = create<UserState>((set) => ({
    name: storage.getString('user_name') || null,
    hasCompletedOnboarding: storage.getBoolean('onboarding_completed') || false,
    prefersNotifications: storage.getBoolean('prefers_notifications') || false,
    defaultReminderTime: storage.getString('default_reminder_time') || null,

    setName: (name: string) => {
        storage.set('user_name', name);
        set({ name });
    },

    completeOnboarding: () => {
        storage.set('onboarding_completed', true);
        set({ hasCompletedOnboarding: true });
    },

    setNotificationPreference: (enabled: boolean) => {
        storage.set('prefers_notifications', enabled);
        set({ prefersNotifications: enabled });
    },

    setDefaultReminderTime: (time: string) => {
        storage.set('default_reminder_time', time);
        set({ defaultReminderTime: time });
    },
}));
