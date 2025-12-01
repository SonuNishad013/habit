import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { Card } from '@common/components';
import { colors, spacing, typography, borderRadius } from '@common/styles/theme';
import { HabitsService } from '../services/HabitsService';
import { Habit } from '../types';

export const HabitsListScreen: React.FC = () => {
    const [habits, setHabits] = React.useState<Habit[]>([]);

    React.useEffect(() => {
        loadHabits();
    }, []);

    const loadHabits = () => {
        const allHabits = HabitsService.getHabits();
        setHabits(allHabits);
    };

    const handleCheckIn = (habitId: string) => {
        HabitsService.logHabitEntry(habitId);
        loadHabits(); // Reload to update streaks
    };

    const renderHabit = ({ item }: { item: Habit }) => (
        <Card variant="elevated" style={styles.habitCard}>
            <View style={styles.habitHeader}>
                <View style={styles.habitInfo}>
                    {item.emoji && <Text style={styles.emoji}>{item.emoji}</Text>}
                    <View style={styles.habitText}>
                        <Text style={styles.habitTitle}>{item.title}</Text>
                        <Text style={styles.habitStreak}>
                            🔥 {item.streak} day{item.streak !== 1 ? 's' : ''} streak
                        </Text>
                    </View>
                </View>
                <TouchableOpacity
                    style={styles.checkButton}
                    onPress={() => handleCheckIn(item.id)}
                    accessibilityLabel={`Check in for ${item.title}`}
                    testID={`habit_checkin_${item.id}`}
                >
                    <Text style={styles.checkButtonText}>✓</Text>
                </TouchableOpacity>
            </View>
        </Card>
    );

    return (
        <View style={styles.container}>
            {habits.length === 0 ? (
                <View style={styles.emptyState}>
                    <Text style={styles.emptyEmoji}>🎯</Text>
                    <Text style={styles.emptyTitle}>No habits yet</Text>
                    <Text style={styles.emptyText}>
                        Create your first habit to get started!
                    </Text>
                </View>
            ) : (
                <FlatList
                    data={habits}
                    renderItem={renderHabit}
                    keyExtractor={item => item.id}
                    contentContainerStyle={styles.list}
                    testID="habits_list"
                />
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    list: {
        padding: spacing.md,
    },
    habitCard: {
        marginBottom: spacing.md,
    },
    habitHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    habitInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    emoji: {
        fontSize: 32,
        marginRight: spacing.md,
    },
    habitText: {
        flex: 1,
    },
    habitTitle: {
        ...typography.h3,
        color: colors.text,
        marginBottom: spacing.xs,
    },
    habitStreak: {
        ...typography.bodySmall,
        color: colors.textSecondary,
    },
    checkButton: {
        width: 48,
        height: 48,
        borderRadius: borderRadius.full,
        backgroundColor: colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
    },
    checkButtonText: {
        fontSize: 24,
        color: colors.background,
    },
    emptyState: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: spacing.xl,
    },
    emptyEmoji: {
        fontSize: 64,
        marginBottom: spacing.lg,
    },
    emptyTitle: {
        ...typography.h2,
        color: colors.text,
        marginBottom: spacing.sm,
    },
    emptyText: {
        ...typography.body,
        color: colors.textSecondary,
        textAlign: 'center',
    },
});
