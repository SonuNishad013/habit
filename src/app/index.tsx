import React, { useEffect } from 'react';
import { RootNavigator } from '@navigation/index';
import { notificationsService } from '@services/notifications';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StyleSheet } from 'react-native';

export const App: React.FC = () => {
    useEffect(() => {
        // Initialize notifications service
        notificationsService.initialize();
    }, []);

    return (
        <GestureHandlerRootView style={styles.container}>
            <RootNavigator />
        </GestureHandlerRootView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
});
