import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    ActivityIndicator,
    Alert,
    TouchableOpacity,
} from 'react-native';
import { colors, spacing, typography, borderRadius } from '@common/styles/theme';
import { Button, Card } from '@common/components';
import { HabitsService } from '../services/HabitsService';
import { useHabitActions } from '../hooks/useHabitActions';
import { Habit, HabitEntry } from '../types';
import { formatDateToISO } from '../services/recurrenceHelpers';

interface HabitDetailScreenProps {
    route?: {
        params?: {
            habitId: string;
        };
    };
    navigation?: any;
}

export const HabitDetailScreen: React.FC<HabitDetailScreenProps> = ({ route, navigation }) => {
    const habitId = route?.params?.habitId;
    const [habit, setHabit] = useState<Habit | null>(null);
    const [entries, setEntries] = useState<HabitEntry[]>([]);
    const [streak, setStreak] = useState<{ current: number; best: number }>({
        current: 0,
        best: 0,
    });
    const [loading, setLoading] = useState(true);

    const { deleteHabit, loading: deleteLoading } = useHabitActions(() => {
        navigation?.goBack();
    });

    const loadHabitDetails = async () => {
        if (!habitId) return;

        setLoading(true);
        try {
            const loadedHabit = HabitsService.getHabitById(habitId);
            if (!loadedHabit) {
                Alert.alert('Error', 'Habit not found', [
                    { text: 'OK', onPress: () => navigation?.goBack() },
                ]);
                return;
            }

            const loadedEntries = HabitsService.getHabitEntries(habitId);
            const loadedStreak = await HabitsService.getStreak(habitId);

            setHabit(loadedHabit);
            setEntries(loadedEntries.sort((a, b) => b.date.localeCompare(a.date)));
            setStreak(loadedStreak);
        } catch (error) {
            Alert.alert('Error', 'Failed to load habit details');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadHabitDetails();
    }, [habitId]);

    const handleEdit = () => {
        navigation?.navigate('HabitEdit', { habitId });
    };

    const handleDelete = () => {
        Alert.alert(
            'Delete Habit',
            `Are you sure you want to delete "${habit?.title}"? This will also delete all completion history.`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        if (habitId) {
                            await deleteHabit(habitId);
                        }
                    },
                },
            ]
        );
    };

    const getRecurrenceText = (habit: Habit): string => {
        if (habit.recurrence.type === 'daily') {
            return 'Every day';
        }
        if (habit.recurrence.type === 'weekly') {
            const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
            const days = habit.recurrence.days?.map((d) => dayNames[d]).join(', ');
            return `Weekly: ${days}`;
        }
        return 'Custom';
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={colors.primary} />
            </View>
        );
    }

    if (!habit) {
        return null;
    }

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
            {/* Header */}
            <Card variant="elevated" style={styles.headerCard}>
                <View style={styles.header}>
                    {habit.emoji && <Text style={styles.emoji}>{habit.emoji}</Text>}
                    <View style={styles.headerText}>
                        <Text style={styles.title}>{habit.title}</Text>
                        <Text style={styles.recurrence}>{getRecurrenceText(habit)}</Text>
                        {habit.reminderTime && (
                            <Text style={styles.reminder}>⏰ {habit.reminderTime}</Text>
                        )}
                    </View>
                </View>
            </Card>

            {/* Streak Stats */}
            <Card variant="elevated" style={styles.statsCard}>
                <Text style={styles.statsTitle}>Streak Statistics</Text>
                <View style={styles.statsRow}>
                    <View style={styles.statItem}>
                        <Text style={styles.statValue}>🔥 {streak.current}</Text>
                        <Text style={styles.statLabel}>Current Streak</Text>
                    </View>
                    <View style={styles.statDivider} />
                    <View style={styles.statItem}>
                        <Text style={styles.statValue}>⭐ {streak.best}</Text>
                        <Text style={styles.statLabel}>Best Streak</Text>
                    </View>
                    <View style={styles.statDivider} />
                    <View style={styles.statItem}>
                        <Text style={styles.statValue}>✓ {entries.length}</Text>
                        <Text style={styles.statLabel}>Total Completions</Text>
                    </View>
                </View>
            </Card>

            {/* Recent History */}
            <Card variant="elevated" style={styles.historyCard}>
                <Text style={styles.historyTitle}>Recent History</Text>
                {entries.length === 0 ? (
                    <Text style={styles.emptyHistory}>No completions yet</Text>
                ) : (
                    entries.slice(0, 10).map((entry) => (
                        <View key={entry.id} style={styles.historyItem}>
                            <View style={styles.historyDate}>
                                <Text
                                    style={[
                                        styles.historyStatus,
                                        entry.status === 'completed'
                                            ? styles.historyStatusCompleted
                                            : styles.historyStatusSkipped,
                                    ]}
                                >
                                    {entry.status === 'completed' ? '✓' : '⊘'}
                                </Text>
                                <Text style={styles.historyDateText}>{entry.date}</Text>
                            </View>
                            {entry.note && <Text style={styles.historyNote}>{entry.note}</Text>}
                        </View>
                    ))
                )}
            </Card>

            {/* Actions */}
            <View style={styles.actions}>
                <Button
                    title="Edit Habit"
                    onPress={handleEdit}
                    variant="outline"
                    testID="habit_detail_edit"
                />
                <Button
                    title="Delete Habit"
                    onPress={handleDelete}
                    variant="outline"
                    loading={deleteLoading}
                    testID="habit_detail_delete"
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
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: colors.background,
    },
    headerCard: {
        marginBottom: spacing.lg,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    emoji: {
        fontSize: 48,
        marginRight: spacing.md,
    },
    headerText: {
        flex: 1,
    },
    title: {
        ...typography.h2,
        color: colors.text,
        marginBottom: spacing.xs,
    },
    recurrence: {
        ...typography.body,
        color: colors.textSecondary,
        marginBottom: spacing.xs,
    },
    reminder: {
        ...typography.bodySmall,
        color: colors.textSecondary,
    },
    statsCard: {
        marginBottom: spacing.lg,
    },
    statsTitle: {
        ...typography.h3,
        color: colors.text,
        marginBottom: spacing.md,
    },
    statsRow: {
        flexDirection: 'row',
        justifyContent: 'space-around',
    },
    statItem: {
        alignItems: 'center',
        flex: 1,
    },
    statValue: {
        ...typography.h2,
        color: colors.text,
        marginBottom: spacing.xs,
    },
    statLabel: {
        ...typography.caption,
        color: colors.textSecondary,
        textAlign: 'center',
    },
    statDivider: {
        width: 1,
        backgroundColor: colors.border,
    },
    historyCard: {
        marginBottom: spacing.lg,
    },
    historyTitle: {
        ...typography.h3,
        color: colors.text,
        marginBottom: spacing.md,
    },
    emptyHistory: {
        ...typography.body,
        color: colors.textSecondary,
        textAlign: 'center',
        paddingVertical: spacing.lg,
    },
    historyItem: {
        paddingVertical: spacing.md,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
    },
    historyDate: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    historyStatus: {
        fontSize: 20,
        marginRight: spacing.sm,
    },
    historyStatusCompleted: {
        color: colors.success,
    },
    historyStatusSkipped: {
        color: colors.textLight,
    },
    historyDateText: {
        ...typography.body,
        color: colors.text,
    },
    historyNote: {
        ...typography.bodySmall,
        color: colors.textSecondary,
        marginTop: spacing.xs,
        marginLeft: spacing.lg + spacing.sm,
        fontStyle: 'italic',
    },
    actions: {
        gap: spacing.md,
    },
});
