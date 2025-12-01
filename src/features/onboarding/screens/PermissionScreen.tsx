import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { OnboardingStackParamList } from '@navigation/types';
import { Button, Card } from '@common/components';
import { colors, spacing, typography } from '@common/styles/theme';
import { useOnboardingFlow } from '../hooks/useOnboardingFlow';
import { notificationsService } from '@services/notifications';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'Permission'>;

export const PermissionScreen: React.FC<Props> = ({ navigation }) => {
    const { update } = useOnboardingFlow();
    const [loading, setLoading] = useState(false);

    const handleAccept = async () => {
        setLoading(true);
        try {
            const result = await notificationsService.requestPermission();
            update({ prefersNotifications: result.granted });
            navigation.navigate('FirstHabit');
        } finally {
            setLoading(false);
        }
    };

    const handleSkip = () => {
        update({ prefersNotifications: false });
        navigation.navigate('FirstHabit');
    };

    return (
        <View style={styles.container}>
            <View style={styles.content}>
                <Text style={styles.emoji}>🔔</Text>
                <Text style={styles.title}>Stay on Track</Text>
                <Text style={styles.subtitle}>
                    Get gentle reminders to help you build consistent habits
                </Text>

                <Card variant="elevated" style={styles.card}>
                    <Text style={styles.infoTitle}>Why notifications?</Text>
                    <Text style={styles.infoText}>
                        • Timely reminders for your habits{'\n'}
                        • Celebrate your streaks{'\n'}
                        • Your data stays private on your device
                    </Text>
                </Card>

                <Text style={styles.privacy}>
                    We only use notifications to remind you about habits. No data sharing.
                </Text>
            </View>

            <View style={styles.footer}>
                <Button
                    title="Enable Notifications"
                    onPress={handleAccept}
                    fullWidth
                    loading={loading}
                    style={styles.button}
                    testID="permission_accept"
                />
                <Button
                    title="Ask Later"
                    onPress={handleSkip}
                    variant="outline"
                    fullWidth
                    testID="permission_skip"
                />
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    content: {
        flex: 1,
        padding: spacing.lg,
        justifyContent: 'center',
    },
    emoji: {
        fontSize: 64,
        textAlign: 'center',
        marginBottom: spacing.lg,
    },
    title: {
        ...typography.h2,
        color: colors.text,
        textAlign: 'center',
        marginBottom: spacing.sm,
    },
    subtitle: {
        ...typography.body,
        color: colors.textSecondary,
        textAlign: 'center',
        marginBottom: spacing.xl,
    },
    card: {
        marginBottom: spacing.lg,
    },
    infoTitle: {
        ...typography.h3,
        color: colors.text,
        marginBottom: spacing.sm,
    },
    infoText: {
        ...typography.bodySmall,
        color: colors.textSecondary,
        lineHeight: 24,
    },
    privacy: {
        ...typography.caption,
        color: colors.textLight,
        textAlign: 'center',
    },
    footer: {
        padding: spacing.lg,
        paddingBottom: spacing.xl,
    },
    button: {
        marginBottom: spacing.md,
    },
});
