import React from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { colors } from '@common/styles/theme';
import { HabitForm, HabitFormData } from '../components/HabitForm';
import { useHabitActions } from '../hooks/useHabitActions';

interface HabitCreateScreenProps {
    navigation?: any; // TODO: Type with navigation prop
}

export const HabitCreateScreen: React.FC<HabitCreateScreenProps> = ({ navigation }) => {
    const { createHabit, loading, error } = useHabitActions(() => {
        // On success, go back
        navigation?.goBack();
    });

    const handleSubmit = async (data: HabitFormData) => {
        const result = await createHabit(data);
        if (!result) {
            Alert.alert('Error', error?.message || 'Failed to create habit');
        }
    };

    const handleCancel = () => {
        navigation?.goBack();
    };

    return (
        <View style={styles.container}>
            <HabitForm
                onSubmit={handleSubmit}
                onCancel={handleCancel}
                submitLabel="Create Habit"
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
});
