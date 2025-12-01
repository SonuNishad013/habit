import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { OnboardingStackParamList } from '@navigation/types';
import { Button } from '@common/components';
import { colors, spacing, typography } from '@common/styles/theme';
import { useOnboardingFlow } from '../hooks/useOnboardingFlow';
import { CommonActions } from '@react-navigation/native';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'Finish'>;

export const FinishScreen: React.FC<Props> = ({ navigation }) => {
    const { complete, loading } = useOnboardingFlow();

    const handleFinish = async () => {
        try {
            await complete();
            // Reset navigation to main app
            navigation.dispatch(
                CommonActions.reset({
                    index: 0,
                    routes: [{ name: 'Main' as never }],
                })
            );
        } catch (error) {
            console.error('Failed to complete onboarding:', error);
        }
    };

    return (
        <View style={styles.container}>
            <View style={styles.content}>
                <Text style={styles.emoji}>🎉</Text>
                <Text style={styles.title}>You're All Set!</Text>
                <Text style={styles.subtitle}>
                    Your journey to better habits starts now
                </Text>

                <View style={styles.featuresContainer}>
                    <View style={styles.feature}>
                        <Text style={styles.featureEmoji}>✅</Text>
                        <Text style={styles.featureText}>Track your habits daily</Text>
                    </View>
                    <View style={styles.feature}>
                        <Text style={styles.featureEmoji}>📈</Text>
                        <Text style={styles.featureText}>Watch your streaks grow</Text>
                    </View>
                    <View style={styles.feature}>
                        <Text style={styles.featureEmoji}>💪</Text>
                        <Text style={styles.featureText}>Build lasting routines</Text>
                    </View>
                </View>
            </View>

            <View style={styles.footer}>
                <Button
                    title="Start Tracking"
                    onPress={handleFinish}
                    fullWidth
                    loading={loading}
                    testID="finish_start"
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
        fontSize: 80,
        textAlign: 'center',
        marginBottom: spacing.lg,
    },
    title: {
        ...typography.h1,
        color: colors.text,
        textAlign: 'center',
        marginBottom: spacing.sm,
    },
    subtitle: {
        ...typography.body,
        color: colors.textSecondary,
        textAlign: 'center',
        marginBottom: spacing.xxl,
    },
    featuresContainer: {
        gap: spacing.lg,
    },
    feature: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
    },
    featureEmoji: {
        fontSize: 32,
    },
    featureText: {
        ...typography.body,
        color: colors.text,
        flex: 1,
    },
    footer: {
        padding: spacing.lg,
        paddingBottom: spacing.xl,
    },
});
