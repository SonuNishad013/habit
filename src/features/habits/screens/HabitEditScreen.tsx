import React, { useEffect, useState } from 'react';
import { View, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { colors } from '@common/styles/theme';
import { HabitForm, HabitFormData } from '../components/HabitForm';
import { useHabitActions } from '../hooks/useHabitActions';
import { HabitsService } from '../services/HabitsService';
import { Habit } from '../types';

interface HabitEditScreenProps {
    route?: {
        params?: {
            habitId: string;
        };
    };
    navigation?: any;
}

export const HabitEditScreen: React.FC<HabitEditScreenProps> = ({ route, navigation }) => {
    const habitId = route?.params?.habitId;
    const [habit, setHabit] = useState<Habit | null>(null);
    const [loadingHabit, setLoadingHabit] = useState(true);

    const { updateHabit, loading, error } = useHabitActions(() => {
        navigation?.goBack();
    });

    useEffect(() => {
        if (habitId) {
            const loadedHabit = HabitsService.getHabitById(habitId);
            setHabit(loadedHabit || null);
            setLoadingHabit(false);

            if (!loadedHabit) {
                Alert.alert('Error', 'Habit not found', [
                    { text: 'OK', onPress: () => navigation?.goBack() },
                ]);
            }
        }
    }, [habitId, navigation]);

    const handleSubmit = async (data: HabitFormData) => {
        if (!habitId) return;

        const result = await updateHabit(habitId, data);
        if (!result) {
            Alert.alert('Error', error?.message || 'Failed to update habit');
        }
    };

    const handleCancel = () => {
        navigation?.goBack();
    };

    if (loadingHabit) {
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
        <View style={styles.container}>
            <HabitForm
                initialData={habit}
                onSubmit={handleSubmit}
                onCancel={handleCancel}
                submitLabel="Update Habit"
                loading={loading}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: colors.background,
    },
});
