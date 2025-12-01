import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { OnboardingStackParamList } from '@navigation/types';
import { Button, Input } from '@common/components';
import { colors, spacing, typography } from '@common/styles/theme';
import { useOnboardingFlow } from '../hooks/useOnboardingFlow';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'Name'>;

export const NameScreen: React.FC<Props> = ({ navigation }) => {
    const { update } = useOnboardingFlow();
    const [name, setName] = useState('');

    const handleContinue = () => {
        if (name.trim()) {
            update({ name: name.trim() });
        }
        navigation.navigate('Permission');
    };

    const handleSkip = () => {
        navigation.navigate('Permission');
    };

    return (
        <View style={styles.container}>
            <View style={styles.content}>
                <Text style={styles.title}>What should we call you?</Text>
                <Text style={styles.subtitle}>
                    We'll use this to personalize your experience
                </Text>

                <Input
                    label="Your Name"
                    value={name}
                    onChangeText={setName}
                    placeholder="Enter your name"
                    autoFocus
                    testID="name_input"
                />
            </View>

            <View style={styles.footer}>
                <Button
                    title="Continue"
                    onPress={handleContinue}
                    fullWidth
                    style={styles.button}
                    testID="name_continue"
                />
                <Button
                    title="Skip"
                    onPress={handleSkip}
                    variant="outline"
                    fullWidth
                    testID="name_skip"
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
    title: {
        ...typography.h2,
        color: colors.text,
        marginBottom: spacing.sm,
    },
    subtitle: {
        ...typography.body,
        color: colors.textSecondary,
        marginBottom: spacing.xl,
    },
    footer: {
        padding: spacing.lg,
        paddingBottom: spacing.xl,
    },
    button: {
        marginBottom: spacing.md,
    },
});
