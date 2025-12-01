import React from 'react';
import { FlatList, View, Text, StyleSheet, ListRenderItem } from 'react-native';
import { HabitCard, HabitCardProps } from './HabitCard';
import { colors, spacing, typography } from '@common/styles/theme';
import { Habit, HabitEntry } from '../types';

export interface HabitListItem {
    habit: Habit;
    entry?: HabitEntry;
    streak?: { current: number; best: number };
}

export interface HabitListProps {
    habits: HabitListItem[];
    onComplete?: (habitId: string) => void;
    onHabitPress?: (habit: Habit) => void;
    loading?: boolean;
    emptyMessage?: string;
    emptyEmoji?: string;
    testID?: string;
}

/**
 * HabitList component displays a list of habits with empty state
 */
export const HabitList: React.FC<HabitListProps> = ({
    habits,
    onComplete,
    onHabitPress,
    loading = false,
    emptyMessage = 'No habits for today',
    emptyEmoji = '🎯',
    testID = 'habit_list',
}) => {
    const renderHabit: ListRenderItem<HabitListItem> = ({ item, index }) => (
        <HabitCard
            habit={item.habit}
            entry={item.entry}
            streak={item.streak}
            onComplete={onComplete}
            onPress={onHabitPress}
            testID={`${testID}_item_${index}`}
        />
    );

    const renderEmpty = () => (
        <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>{emptyEmoji}</Text>
            <Text style={styles.emptyMessage}>{emptyMessage}</Text>
        </View>
    );

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <Text style={styles.loadingText}>Loading habits...</Text>
            </View>
        );
    }

    return (
        <FlatList
            data={habits}
            renderItem={renderHabit}
            keyExtractor={(item) => item.habit.id}
            contentContainerStyle={[
                styles.listContent,
                habits.length === 0 && styles.emptyListContent,
            ]}
            ListEmptyComponent={renderEmpty}
            testID={testID}
            accessibilityLabel="Habits list"
        />
    );
};

const styles = StyleSheet.create({
    listContent: {
        padding: spacing.md,
    },
    emptyListContent: {
        flex: 1,
    },
    emptyState: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: spacing.xl * 2,
    },
    emptyEmoji: {
        fontSize: 64,
        marginBottom: spacing.lg,
    },
    emptyMessage: {
        ...typography.h3,
        color: colors.textSecondary,
        textAlign: 'center',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: spacing.xl,
    },
    loadingText: {
        ...typography.body,
        color: colors.textSecondary,
    },
});
