import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Platform,
} from 'react-native';
import { Input, Button } from '@common/components';
import { colors, spacing, typography, borderRadius } from '@common/styles/theme';
import { Habit, Recurrence } from '../types';

export interface HabitFormData {
    title: string;
    emoji?: string;
    recurrence: Recurrence;
    reminderTime?: string | null;
    startDate: string;
}

export interface HabitFormProps {
    initialData?: Partial<Habit>;
    onSubmit: (data: HabitFormData) => void;
    onCancel?: () => void;
    submitLabel?: string;
    loading?: boolean;
}

const WEEKDAYS = [
    { label: 'Sun', value: 0 },
    { label: 'Mon', value: 1 },
    { label: 'Tue', value: 2 },
    { label: 'Wed', value: 3 },
    { label: 'Thu', value: 4 },
    { label: 'Fri', value: 5 },
    { label: 'Sat', value: 6 },
];

const COMMON_EMOJIS = ['🏃', '📚', '💪', '🧘', '💧', '🎯', '✍️', '🎨', '🎵', '🌱'];

/**
 * HabitForm component for creating and editing habits
 */
export const HabitForm: React.FC<HabitFormProps> = ({
    initialData,
    onSubmit,
    onCancel,
    submitLabel = 'Save Habit',
    loading = false,
}) => {
    const [title, setTitle] = useState(initialData?.title || '');
    const [emoji, setEmoji] = useState(initialData?.emoji || '');
    const [recurrenceType, setRecurrenceType] = useState<'daily' | 'weekly'>(
        initialData?.recurrence?.type === 'weekly' ? 'weekly' : 'daily'
    );
    const [selectedDays, setSelectedDays] = useState<number[]>(
        initialData?.recurrence?.type === 'weekly' ? initialData.recurrence.days || [] : []
    );
    const [reminderTime, setReminderTime] = useState(initialData?.reminderTime || '');
    const [startDate, setStartDate] = useState(
        initialData?.startDate || new Date().toISOString().split('T')[0]
    );

    const [errors, setErrors] = useState<Record<string, string>>({});

    const toggleDay = (day: number) => {
        setSelectedDays((prev) =>
            prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day].sort()
        );
    };

    const validate = (): boolean => {
        const newErrors: Record<string, string> = {};

        if (!title.trim()) {
            newErrors.title = 'Title is required';
        }

        if (recurrenceType === 'weekly' && selectedDays.length === 0) {
            newErrors.recurrence = 'Please select at least one day';
        }

        if (reminderTime && !/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/.test(reminderTime)) {
            newErrors.reminderTime = 'Invalid time format (use HH:mm)';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = () => {
        if (!validate()) return;

        const recurrence: Recurrence =
            recurrenceType === 'daily'
                ? { type: 'daily' }
                : { type: 'weekly', days: selectedDays };

        onSubmit({
            title: title.trim(),
            emoji: emoji || undefined,
            recurrence,
            reminderTime: reminderTime || null,
            startDate,
        });
    };

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
            <Input
                label="Habit Title *"
                value={title}
                onChangeText={setTitle}
                placeholder="e.g., Morning Run"
                error={errors.title}
                testID="habit_form_title"
                autoFocus
            />

            <View style={styles.section}>
                <Text style={styles.sectionLabel}>Choose an Emoji (Optional)</Text>
                <View style={styles.emojiGrid}>
                    {COMMON_EMOJIS.map((e) => (
                        <TouchableOpacity
                            key={e}
                            style={[styles.emojiButton, emoji === e && styles.emojiButtonSelected]}
                            onPress={() => setEmoji(emoji === e ? '' : e)}
                            testID={`emoji_${e}`}
                        >
                            <Text style={styles.emojiText}>{e}</Text>
                        </TouchableOpacity>
                    ))}
                </View>
                <Input
                    value={emoji}
                    onChangeText={setEmoji}
                    placeholder="Or type your own emoji"
                    maxLength={2}
                    testID="habit_form_emoji"
                />
            </View>

            <View style={styles.section}>
                <Text style={styles.sectionLabel}>Recurrence *</Text>
                <View style={styles.recurrenceButtons}>
                    <TouchableOpacity
                        style={[
                            styles.recurrenceButton,
                            recurrenceType === 'daily' && styles.recurrenceButtonSelected,
                        ]}
                        onPress={() => setRecurrenceType('daily')}
                        testID="recurrence_daily"
                    >
                        <Text
                            style={[
                                styles.recurrenceButtonText,
                                recurrenceType === 'daily' && styles.recurrenceButtonTextSelected,
                            ]}
                        >
                            Daily
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[
                            styles.recurrenceButton,
                            recurrenceType === 'weekly' && styles.recurrenceButtonSelected,
                        ]}
                        onPress={() => setRecurrenceType('weekly')}
                        testID="recurrence_weekly"
                    >
                        <Text
                            style={[
                                styles.recurrenceButtonText,
                                recurrenceType === 'weekly' && styles.recurrenceButtonTextSelected,
                            ]}
                        >
                            Weekly
                        </Text>
                    </TouchableOpacity>
                </View>

                {recurrenceType === 'weekly' && (
                    <View style={styles.weekdaysContainer}>
                        {WEEKDAYS.map((day) => (
                            <TouchableOpacity
                                key={day.value}
                                style={[
                                    styles.weekdayButton,
                                    selectedDays.includes(day.value) &&
                                    styles.weekdayButtonSelected,
                                ]}
                                onPress={() => toggleDay(day.value)}
                                testID={`weekday_${day.value}`}
                            >
                                <Text
                                    style={[
                                        styles.weekdayText,
                                        selectedDays.includes(day.value) &&
                                        styles.weekdayTextSelected,
                                    ]}
                                >
                                    {day.label}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                )}
                {errors.recurrence && <Text style={styles.errorText}>{errors.recurrence}</Text>}
            </View>

            <Input
                label="Reminder Time (Optional)"
                value={reminderTime}
                onChangeText={setReminderTime}
                placeholder="HH:mm (e.g., 09:00)"
                error={errors.reminderTime}
                helperText="24-hour format"
                testID="habit_form_reminder"
                keyboardType={Platform.OS === 'ios' ? 'numbers-and-punctuation' : 'default'}
            />

            <Input
                label="Start Date"
                value={startDate}
                onChangeText={setStartDate}
                placeholder="YYYY-MM-DD"
                helperText="Date when this habit begins"
                testID="habit_form_start_date"
            />

            <View style={styles.actions}>
                <Button
                    title={submitLabel}
                    onPress={handleSubmit}
                    loading={loading}
                    testID="habit_form_submit"
                />
                {onCancel && (
                    <Button
                        title="Cancel"
                        onPress={onCancel}
                        variant="outline"
                        disabled={loading}
                        testID="habit_form_cancel"
                    />
                )}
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
    section: {
        marginBottom: spacing.lg,
    },
    sectionLabel: {
        ...typography.bodySmall,
        color: colors.text,
        fontWeight: '600',
        marginBottom: spacing.sm,
    },
    emojiGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginBottom: spacing.md,
        gap: spacing.sm,
    },
    emojiButton: {
        width: 48,
        height: 48,
        borderRadius: borderRadius.md,
        backgroundColor: colors.surface,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 2,
        borderColor: 'transparent',
    },
    emojiButtonSelected: {
        borderColor: colors.primary,
        backgroundColor: colors.primaryLight,
    },
    emojiText: {
        fontSize: 24,
    },
    recurrenceButtons: {
        flexDirection: 'row',
        gap: spacing.md,
        marginBottom: spacing.md,
    },
    recurrenceButton: {
        flex: 1,
        paddingVertical: spacing.md,
        paddingHorizontal: spacing.lg,
        borderRadius: borderRadius.md,
        backgroundColor: colors.surface,
        borderWidth: 2,
        borderColor: colors.border,
        alignItems: 'center',
    },
    recurrenceButtonSelected: {
        borderColor: colors.primary,
        backgroundColor: colors.primaryLight,
    },
    recurrenceButtonText: {
        ...typography.body,
        color: colors.text,
        fontWeight: '600',
    },
    recurrenceButtonTextSelected: {
        color: colors.primary,
    },
    weekdaysContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: spacing.xs,
    },
    weekdayButton: {
        flex: 1,
        aspectRatio: 1,
        borderRadius: borderRadius.full,
        backgroundColor: colors.surface,
        borderWidth: 2,
        borderColor: colors.border,
        alignItems: 'center',
        justifyContent: 'center',
    },
    weekdayButtonSelected: {
        borderColor: colors.primary,
        backgroundColor: colors.primary,
    },
    weekdayText: {
        ...typography.bodySmall,
        color: colors.text,
        fontWeight: '600',
    },
    weekdayTextSelected: {
        color: colors.background,
    },
    errorText: {
        ...typography.caption,
        color: colors.error,
        marginTop: spacing.xs,
    },
    actions: {
        gap: spacing.md,
        marginTop: spacing.lg,
    },
});
