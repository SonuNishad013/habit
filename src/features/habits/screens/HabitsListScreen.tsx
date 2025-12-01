import React from 'react';
import { View, StyleSheet, Alert, TouchableOpacity, Text } from 'react-native';
import { colors } from '@common/styles/theme';
import { HabitList } from '../components/HabitList';
import { useHabitList } from '../hooks/useHabitList';
import { useHabitActions } from '../hooks/useHabitActions';
import { Habit } from '../types';

import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '@navigation/types';
import { Button } from '@common/components';

type NavigationProp = StackNavigationProp<RootStackParamList>;

export const HabitsListScreen: React.FC = () => {
    const navigation = useNavigation<NavigationProp>();
    const { habits, loading, error, refresh } = useHabitList();
    const { completeHabit, loading: actionLoading } = useHabitActions(refresh);

    const handleComplete = async (habitId: string) => {
        const result = await completeHabit(habitId);
        if (!result) {
            Alert.alert('Error', 'Failed to complete habit');
        }
    };

    const handleHabitPress = (habit: Habit) => {
        navigation.navigate('HabitDetail', { habitId: habit.id });
    };

    const handleCreatePress = () => {
        navigation.navigate('HabitCreate');
    };

    React.useEffect(() => {
        const unsubscribe = navigation.addListener('focus', () => {
            refresh();
        });
        return unsubscribe;
    }, [navigation, refresh]);

    React.useEffect(() => {
        if (error) {
            Alert.alert('Error', error.message);
        }
    }, [error]);

    return (
        <View style={styles.container}>
            <HabitList
                habits={habits}
                onComplete={handleComplete}
                onHabitPress={handleHabitPress}
                loading={loading || actionLoading}
                emptyMessage="No habits for today. Create your first habit!"
                testID="habits_list_screen"
            />
            <View style={styles.fabContainer}>
                <TouchableOpacity
                    style={styles.fab}
                    onPress={handleCreatePress}
                    testID="create_habit_fab"
                >
                    <Text style={styles.fabText}>+</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    fabContainer: {
        position: 'absolute',
        bottom: 24,
        right: 24,
    },
    fab: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 5,
    },
    fabText: {
        fontSize: 32,
        color: colors.background,
        marginTop: -4, // Center the + vertically
    },
});
