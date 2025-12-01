import notifee, {
    AuthorizationStatus,
    TriggerType,
    TimestampTrigger,
} from '@notifee/react-native';
import { Platform } from 'react-native';

export interface NotificationPermissionResult {
    granted: boolean;
    status: AuthorizationStatus;
}

export interface ScheduleNotificationParams {
    id: string;
    title: string;
    body: string;
    trigger: Date;
    data?: Record<string, any>;
}

class NotificationsService {
    private channelId = 'habit-reminders';

    async initialize(): Promise<void> {
        if (Platform.OS === 'android') {
            await notifee.createChannel({
                id: this.channelId,
                name: 'Habit Reminders',
                importance: 4, // High importance
                sound: 'default',
            });
        }
    }

    async requestPermission(): Promise<NotificationPermissionResult> {
        const settings = await notifee.requestPermission();
        return {
            granted: settings.authorizationStatus === AuthorizationStatus.AUTHORIZED,
            status: settings.authorizationStatus,
        };
    }

    async checkPermission(): Promise<NotificationPermissionResult> {
        const settings = await notifee.getNotificationSettings();
        return {
            granted: settings.authorizationStatus === AuthorizationStatus.AUTHORIZED,
            status: settings.authorizationStatus,
        };
    }

    async scheduleNotification(params: ScheduleNotificationParams): Promise<void> {
        const { id, title, body, trigger, data } = params;

        const triggerNotification: TimestampTrigger = {
            type: TriggerType.TIMESTAMP,
            timestamp: trigger.getTime(),
        };

        await notifee.createTriggerNotification(
            {
                id,
                title,
                body,
                data,
                android: {
                    channelId: this.channelId,
                    pressAction: {
                        id: 'default',
                    },
                },
                ios: {
                    sound: 'default',
                },
            },
            triggerNotification
        );
    }

    async cancelNotification(id: string): Promise<void> {
        await notifee.cancelNotification(id);
    }

    async cancelAllNotifications(): Promise<void> {
        await notifee.cancelAllNotifications();
    }

    async getScheduledNotifications(): Promise<string[]> {
        const notifications = await notifee.getTriggerNotifications();
        return notifications.map(n => n.notification.id || '');
    }
}

export const notificationsService = new NotificationsService();
