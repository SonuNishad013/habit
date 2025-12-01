import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { OnboardingStackParamList } from './types';
import {
    WelcomeScreen,
    NameScreen,
    PermissionScreen,
    FirstHabitScreen,
    QuickMoodScreen,
    FinishScreen,
} from '@features/onboarding';

const Stack = createStackNavigator<OnboardingStackParamList>();

export const OnboardingNavigator: React.FC = () => {
    return (
        <Stack.Navigator
            screenOptions={{
                headerShown: false,
                gestureEnabled: true,
            }}
        >
            <Stack.Screen name="Welcome" component={WelcomeScreen} />
            <Stack.Screen name="Name" component={NameScreen} />
            <Stack.Screen name="Permission" component={PermissionScreen} />
            <Stack.Screen name="FirstHabit" component={FirstHabitScreen} />
            <Stack.Screen name="QuickMood" component={QuickMoodScreen} />
            <Stack.Screen name="Finish" component={FinishScreen} />
        </Stack.Navigator>
    );
};
