import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { OnboardingStackParamList } from '@navigation/types';
import { Button, Input, Card } from '@common/components';
import { colors, spacing, typography, borderRadius } from '@common/styles/theme';
import { useOnboardingFlow } from '../hooks/useOnboardingFlow';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'FirstHabit'>;

const EMOJIS = ['🏃', '📚', '💧', '🧘', '💪', '🎨', '✍️', '🎵'];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const FirstHabitScreen: React.FC<Props> = ({ navigation }) => {
    const { update, error } = useOnboardingFlow();
    const [title, setTitle] = useState('');
    const [emoji, setEmoji] = useState('🎯');
    const [recurrenceType, setRecurrenceType] = useState<'daily' | 'weekly'>('daily');
    const [selectedDays, setSelectedDays] = useState<number[]>([]);
    const [reminderEnabled, setReminderEnabled] = useState(false);
    const [reminderTime, setReminderTime] = useState('08:00');

    const toggleDay = (day: number) => {
        setSelectedDays(prev =>
            prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]
        );
    };

    const handleContinue = () => {
        const habit = {
            title: title.trim(),
            emoji,
            recurrence: {
                type: recurrenceType,
                days: recurrenceType === 'weekly' ? selectedDays : undefined,
            },
            reminderTime: reminderEnabled ? reminderTime : null,
        };

        update({ firstHabit: habit });
        navigation.navigate('QuickMood');
    };

    const handleSkip = () => {
        update({ firstHabit: null });
        navigation.navigate('QuickMood');
    };

    const isValid = title.trim().length > 0 &&
        (recurrenceType === 'daily' || selectedDays.length > 0);

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
            <Text style={styles.title}>Create Your First Habit</Text>
            <Text style={styles.subtitle}>
                Start building a positive routine today
            </Text>

            <Input
                label="Habit Title"
                value={title}
                onChangeText={setTitle}
                placeholder="e.g., Morning meditation"
                autoFocus
                testID="first_habit_title"
            />

            <Text style={styles.label}>Choose an Icon</Text>
            <View style={styles.emojiContainer}>
                {EMOJIS.map(e => (
                    <TouchableOpacity
                        key={e}
                        style={[styles.emojiButton, emoji === e && styles.emojiSelected]}
                        onPress={() => setEmoji(e)}
                        accessibilityLabel={`Select ${e} emoji`}
                    >
                        <Text style={styles.emojiText}>{e}</Text>
                    </TouchableOpacity>
                ))}
            </View>

            <Text style={styles.label}>Frequency</Text>
            <View style={styles.recurrenceContainer}>
                <TouchableOpacity
                    style={[styles.recurrenceButton, recurrenceType === 'daily' && styles.recurrenceSelected]}
                    onPress={() => setRecurrenceType('daily')}
                    testID="habit_recurrence_daily"
                >
                    <Text style={[styles.recurrenceText, recurrenceType === 'daily' && styles.recurrenceTextSelected]}>
                        Daily
                    </Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.recurrenceButton, recurrenceType === 'weekly' && styles.recurrenceSelected]}
                    onPress={() => setRecurrenceType('weekly')}
                    testID="habit_recurrence_weekly"
                >
                    <Text style={[styles.recurrenceText, recurrenceType === 'weekly' && styles.recurrenceTextSelected]}>
                        Weekly
                    </Text>
                </TouchableOpacity>
            </View>

            {recurrenceType === 'weekly' && (
                <>
                    <Text style={styles.label}>Select Days</Text>
                    <View style={styles.daysContainer}>
                        {DAYS.map((day, index) => (
                            <TouchableOpacity
                                key={day}
                                style={[styles.dayButton, selectedDays.includes(index) && styles.daySelected]}
                                onPress={() => toggleDay(index)}
                                accessibilityLabel={`Select ${day}`}
                            >
                                <Text style={[styles.dayText, selectedDays.includes(index) && styles.dayTextSelected]}>
                                    {day}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </>
            )}

            <TouchableOpacity
                style={styles.reminderToggle}
                onPress={() => setReminderEnabled(!reminderEnabled)}
                testID="habit_reminder_toggle"
            >
                <Text style={styles.label}>Set Reminder</Text>
                <View style={[styles.toggle, reminderEnabled && styles.toggleActive]}>
                    <View style={[styles.toggleThumb, reminderEnabled && styles.toggleThumbActive]} />
                </View>
            </TouchableOpacity>

            {reminderEnabled && (
                <Input
                    label="Reminder Time"
                    value={reminderTime}
                    onChangeText={setReminderTime}
                    placeholder="08:00"
                />
            )}

            {error && <Text style={styles.error}>{error}</Text>}

            <View style={styles.footer}>
                <Button
                    title="Continue"
                    onPress={handleContinue}
                    fullWidth
                    disabled={!isValid}
                    style={styles.button}
                    testID="habit_done"
                />
                <Button
                    title="Skip for Now"
                    onPress={handleSkip}
                    variant="outline"
                    fullWidth
                />
            </View>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    content: {
        padding: spacing.lg,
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
    label: {
        ...typography.bodySmall,
        color: colors.text,
        fontWeight: '600',
        marginBottom: spacing.sm,
    },
    emojiContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginBottom: spacing.lg,
        gap: spacing.sm,
    },
    emojiButton: {
        width: 56,
        height: 56,
        borderRadius: borderRadius.md,
        borderWidth: 2,
        borderColor: colors.border,
        alignItems: 'center',
        justifyContent: 'center',
    },
    emojiSelected: {
        borderColor: colors.primary,
        backgroundColor: colors.surface,
    },
    emojiText: {
        fontSize: 32,
    },
    recurrenceContainer: {
        flexDirection: 'row',
        gap: spacing.md,
        marginBottom: spacing.lg,
    },
    recurrenceButton: {
        flex: 1,
        paddingVertical: spacing.md,
        borderRadius: borderRadius.md,
        borderWidth: 2,
        borderColor: colors.border,
        alignItems: 'center',
    },
    recurrenceSelected: {
        borderColor: colors.primary,
        backgroundColor: colors.primary,
    },
    recurrenceText: {
        ...typography.body,
        color: colors.text,
        fontWeight: '600',
    },
    recurrenceTextSelected: {
        color: colors.background,
    },
    daysContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: spacing.lg,
    },
    dayButton: {
        width: 44,
        height: 44,
        borderRadius: borderRadius.full,
        borderWidth: 2,
        borderColor: colors.border,
        alignItems: 'center',
        justifyContent: 'center',
    },
    daySelected: {
        borderColor: colors.primary,
        backgroundColor: colors.primary,
    },
    dayText: {
        ...typography.bodySmall,
        color: colors.text,
        fontWeight: '600',
    },
    dayTextSelected: {
        color: colors.background,
    },
    reminderToggle: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: spacing.md,
    },
    toggle: {
        width: 52,
        height: 32,
        borderRadius: borderRadius.full,
        backgroundColor: colors.border,
        padding: 2,
    },
    toggleActive: {
        backgroundColor: colors.primary,
    },
    toggleThumb: {
        width: 28,
        height: 28,
        borderRadius: borderRadius.full,
        backgroundColor: colors.background,
    },
    toggleThumbActive: {
        transform: [{ translateX: 20 }],
    },
    error: {
        ...typography.bodySmall,
        color: colors.error,
        marginBottom: spacing.md,
    },
    footer: {
        marginTop: spacing.xl,
    },
    button: {
        marginBottom: spacing.md,
    },
});
