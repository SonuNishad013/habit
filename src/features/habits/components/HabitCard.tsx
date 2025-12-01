import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Card } from '@common/components';
import { colors, spacing, typography, borderRadius } from '@common/styles/theme';
import { Habit, HabitEntry } from '../types';

export interface HabitCardProps {
    habit: Habit;
    entry?: HabitEntry;
    streak?: { current: number; best: number };
    onComplete?: (habitId: string) => void;
    onPress?: (habit: Habit) => void;
    testID?: string;
}

/**
 * HabitCard component displays a single habit with completion status and streak
 */
export const HabitCard: React.FC<HabitCardProps> = ({
    habit,
    entry,
    streak,
    onComplete,
    onPress,
    testID,
}) => {
    const isCompleted = entry?.status === 'completed';
    const isSkipped = entry?.status === 'skipped';

    const handleComplete = () => {
        if (!isCompleted && onComplete) {
            onComplete(habit.id);
        }
    };

    const handleCardPress = () => {
        if (onPress) {
            onPress(habit);
        }
    };

    return (
        <Card
            variant="elevated"
            style={styles.card}
            onPress={onPress ? handleCardPress : undefined}
            testID={testID}
        >
            <View style={styles.content}>
                <View style={styles.habitInfo}>
                    {habit.emoji && <Text style={styles.emoji}>{habit.emoji}</Text>}
                    <View style={styles.textContainer}>
                        <Text style={styles.title} numberOfLines={1}>
                            {habit.title}
                        </Text>
                        {streak && (
                            <View style={styles.streakContainer}>
                                <Text style={styles.streakText}>
                                    🔥 {streak.current} day{streak.current !== 1 ? 's' : ''} streak
                                </Text>
                                {streak.best > streak.current && (
                                    <Text style={styles.bestStreakText}>
                                        (Best: {streak.best})
                                    </Text>
                                )}
                            </View>
                        )}
                        {habit.reminderTime && (
                            <Text style={styles.reminderText}>
                                ⏰ {habit.reminderTime}
                            </Text>
                        )}
                    </View>
                </View>

                <TouchableOpacity
                    style={[
                        styles.checkButton,
                        isCompleted && styles.checkButtonCompleted,
                        isSkipped && styles.checkButtonSkipped,
                    ]}
                    onPress={handleComplete}
                    disabled={isCompleted}
                    accessibilityLabel={`${isCompleted ? 'Completed' : 'Complete'} ${habit.title}`}
                    accessibilityRole="button"
                    accessibilityState={{ checked: isCompleted, disabled: isCompleted }}
                    testID={`${testID}_check_button`}
                >
                    <Text style={styles.checkButtonText}>
                        {isCompleted ? '✓' : isSkipped ? '⊘' : '○'}
                    </Text>
                </TouchableOpacity>
            </View>

            {entry?.note && (
                <View style={styles.noteContainer}>
                    <Text style={styles.noteLabel}>Note:</Text>
                    <Text style={styles.noteText}>{entry.note}</Text>
                </View>
            )}
        </Card>
    );
};

const styles = StyleSheet.create({
    card: {
        marginBottom: spacing.md,
    },
    content: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    habitInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
        marginRight: spacing.md,
    },
    emoji: {
        fontSize: 32,
        marginRight: spacing.md,
    },
    textContainer: {
        flex: 1,
    },
    title: {
        ...typography.h3,
        color: colors.text,
        marginBottom: spacing.xs,
    },
    streakContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        flexWrap: 'wrap',
    },
    streakText: {
        ...typography.bodySmall,
        color: colors.textSecondary,
        marginRight: spacing.xs,
    },
    bestStreakText: {
        ...typography.bodySmall,
        color: colors.textLight,
        fontStyle: 'italic',
    },
    reminderText: {
        ...typography.bodySmall,
        color: colors.textSecondary,
        marginTop: spacing.xs,
    },
    checkButton: {
        width: 48,
        height: 48,
        borderRadius: borderRadius.full,
        backgroundColor: colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 2,
        borderColor: colors.primary,
    },
    checkButtonCompleted: {
        backgroundColor: colors.success,
        borderColor: colors.success,
    },
    checkButtonSkipped: {
        backgroundColor: colors.background,
        borderColor: colors.textLight,
    },
    checkButtonText: {
        fontSize: 24,
        color: colors.background,
    },
    noteContainer: {
        marginTop: spacing.md,
        paddingTop: spacing.md,
        borderTopWidth: 1,
        borderTopColor: colors.border,
    },
    noteLabel: {
        ...typography.bodySmall,
        color: colors.textSecondary,
        marginBottom: spacing.xs,
        fontWeight: '600',
    },
    noteText: {
        ...typography.body,
        color: colors.text,
        fontStyle: 'italic',
    },
});
