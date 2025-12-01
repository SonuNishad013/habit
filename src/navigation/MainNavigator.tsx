import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { MainTabParamList } from './types';
import { HabitsListScreen } from '@features/habits/screens/HabitsListScreen';
import { MoodScreen } from '@features/mood/screens/MoodScreen';
import { View, Text, StyleSheet } from 'react-native';
import { colors, typography } from '@common/styles/theme';

const Tab = createBottomTabNavigator<MainTabParamList>();

const ProfileScreen: React.FC = () => (
    <View style={styles.placeholder}>
        <Text style={styles.placeholderText}>👤</Text>
        <Text style={styles.placeholderTitle}>Profile</Text>
        <Text style={styles.placeholderSubtitle}>Coming soon</Text>
    </View>
);

export const MainNavigator: React.FC = () => {
    return (
        <Tab.Navigator
            screenOptions={{
                headerShown: true,
                tabBarActiveTintColor: colors.primary,
                tabBarInactiveTintColor: colors.textLight,
            }}
        >
            <Tab.Screen
                name="Habits"
                component={HabitsListScreen}
                options={{
                    title: 'My Habits',
                    tabBarLabel: 'Habits',
                    tabBarIcon: ({ color }) => <Text style={{ fontSize: 24 }}>🎯</Text>,
                }}
            />
            <Tab.Screen
                name="Mood"
                component={MoodScreen}
                options={{
                    title: 'Mood Tracker',
                    tabBarLabel: 'Mood',
                    tabBarIcon: ({ color }) => <Text style={{ fontSize: 24 }}>😊</Text>,
                }}
            />
            <Tab.Screen
                name="Profile"
                component={ProfileScreen}
                options={{
                    title: 'Profile',
                    tabBarLabel: 'Profile',
                    tabBarIcon: ({ color }) => <Text style={{ fontSize: 24 }}>👤</Text>,
                }}
            />
        </Tab.Navigator>
    );
};

const styles = StyleSheet.create({
    placeholder: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: colors.background,
    },
    placeholderText: {
        fontSize: 64,
        marginBottom: 16,
    },
    placeholderTitle: {
        ...typography.h2,
        color: colors.text,
        marginBottom: 8,
    },
    placeholderSubtitle: {
        ...typography.body,
        color: colors.textSecondary,
    },
});
