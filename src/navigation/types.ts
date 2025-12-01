export type RootStackParamList = {
    Onboarding: undefined;
    Main: undefined;
    HabitCreate: undefined;
    HabitEdit: { habitId: string };
    HabitDetail: { habitId: string };
};

export type OnboardingStackParamList = {
    Welcome: undefined;
    Name: undefined;
    Permission: undefined;
    FirstHabit: undefined;
    QuickMood: undefined;
    Finish: undefined;
};

export type MainTabParamList = {
    Habits: undefined;
    Mood: undefined;
    Profile: undefined;
};
