import React from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import { Card } from '@common/components';
import { colors, spacing, typography } from '@common/styles/theme';
import { MoodService } from '../services/MoodService';
import { MoodEntry } from '../types';

export const MoodScreen: React.FC = () => {
    const [moods, setMoods] = React.useState<MoodEntry[]>([]);

    React.useEffect(() => {
        loadMoods();
    }, []);

    const loadMoods = () => {
        const allMoods = MoodService.getMoodHistory();
        setMoods(allMoods.reverse()); // Show most recent first
    };

    const renderMood = ({ item }: { item: MoodEntry }) => {
        const date = new Date(item.loggedAt);
        const formattedDate = date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });

        return (
            <Card variant="elevated" style={styles.moodCard}>
                <View style={styles.moodHeader}>
                    <Text style={styles.moodTag}>{item.tag || '😊'}</Text>
                    <Text style={styles.moodDate}>{formattedDate}</Text>
                </View>
                {item.intensity && (
                    <Text style={styles.moodIntensity}>Intensity: {item.intensity}/10</Text>
                )}
                {item.note && <Text style={styles.moodNote}>{item.note}</Text>}
            </Card>
        );
    };

    return (
        <View style={styles.container}>
            {moods.length === 0 ? (
                <View style={styles.emptyState}>
                    <Text style={styles.emptyEmoji}>😊</Text>
                    <Text style={styles.emptyTitle}>No mood entries yet</Text>
                    <Text style={styles.emptyText}>
                        Start tracking your mood to see patterns over time
                    </Text>
                </View>
            ) : (
                <FlatList
                    data={moods}
                    renderItem={renderMood}
                    keyExtractor={item => item.id}
                    contentContainerStyle={styles.list}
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
    moodCard: {
        marginBottom: spacing.md,
    },
    moodHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: spacing.sm,
    },
    moodTag: {
        ...typography.h3,
        color: colors.text,
    },
    moodDate: {
        ...typography.caption,
        color: colors.textLight,
    },
    moodIntensity: {
        ...typography.bodySmall,
        color: colors.textSecondary,
        marginBottom: spacing.xs,
    },
    moodNote: {
        ...typography.body,
        color: colors.text,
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
