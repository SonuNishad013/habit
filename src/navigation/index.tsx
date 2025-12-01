import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { RootStackParamList } from './types';
import { OnboardingNavigator } from './OnboardingNavigator';
import { MainNavigator } from './MainNavigator';
import { useUserStore } from '@state/userStore';
import { HabitCreateScreen, HabitEditScreen, HabitDetailScreen } from '@features/habits';

const Stack = createStackNavigator<RootStackParamList>();

export const RootNavigator: React.FC = () => {
    const hasCompletedOnboarding = useUserStore(state => state.hasCompletedOnboarding);

    return (
        <NavigationContainer>
            <Stack.Navigator screenOptions={{ headerShown: false }}>
                {!hasCompletedOnboarding ? (
                    <Stack.Screen name="Onboarding" component={OnboardingNavigator} />
                ) : (
                    <>
                        <Stack.Screen name="Main" component={MainNavigator} />
                        <Stack.Screen
                            name="HabitCreate"
                            component={HabitCreateScreen}
                            options={{ presentation: 'modal', title: 'Create Habit' }}
                        />
                        <Stack.Screen
                            name="HabitEdit"
                            component={HabitEditScreen}
                            options={{ presentation: 'modal', title: 'Edit Habit' }}
                        />
                        <Stack.Screen
                            name="HabitDetail"
                            component={HabitDetailScreen}
                            options={{ title: 'Habit Details', headerShown: true }}
                        />
                    </>
                )}
            </Stack.Navigator>
        </NavigationContainer>
    );
};
