import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { OnboardingStackParamList } from '@navigation/types';
import { Button, Card } from '@common/components';
import { colors, spacing, typography } from '@common/styles/theme';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'Welcome'>;

export const WelcomeScreen: React.FC<Props> = ({ navigation }) => {
    return (
        <View style={styles.container}>
            <View style={styles.content}>
                <Text style={styles.emoji}>🎯</Text>
                <Text style={styles.title}>Welcome to HabitTracker</Text>
                <Text style={styles.subtitle}>
                    Build better habits, track your progress, and achieve your goals
                </Text>

                <Card variant="elevated" style={styles.card}>
                    <Text style={styles.featureTitle}>✨ Track Daily Habits</Text>
                    <Text style={styles.featureText}>
                        Create and monitor your habits with ease
                    </Text>
                </Card>

                <Card variant="elevated" style={styles.card}>
                    <Text style={styles.featureTitle}>📊 Monitor Your Mood</Text>
                    <Text style={styles.featureText}>
                        Log your mood and see patterns over time
                    </Text>
                </Card>

                <Card variant="elevated" style={styles.card}>
                    <Text style={styles.featureTitle}>🔔 Smart Reminders</Text>
                    <Text style={styles.featureText}>
                        Get notified at the perfect time
                    </Text>
                </Card>
            </View>

            <View style={styles.footer}>
                <Button
                    title="Get Started"
                    onPress={() => navigation.navigate('Name')}
                    fullWidth
                    accessibilityLabel="Get started with onboarding"
                    testID="welcome_get_started"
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
        ...typography.h1,
        color: colors.text,
        textAlign: 'center',
        marginBottom: spacing.md,
    },
    subtitle: {
        ...typography.body,
        color: colors.textSecondary,
        textAlign: 'center',
        marginBottom: spacing.xl,
    },
    card: {
        marginBottom: spacing.md,
    },
    featureTitle: {
        ...typography.h3,
        color: colors.text,
        marginBottom: spacing.xs,
    },
    featureText: {
        ...typography.bodySmall,
        color: colors.textSecondary,
    },
    footer: {
        padding: spacing.lg,
        paddingBottom: spacing.xl,
    },
});
