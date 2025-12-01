import React from 'react';
import { View, StyleSheet, ViewProps } from 'react-native';
import { colors, spacing, borderRadius, shadows } from '../styles/theme';

interface CardProps extends ViewProps {
    variant?: 'default' | 'elevated';
}

export const Card: React.FC<CardProps> = ({
    variant = 'default',
    style,
    children,
    ...props
}) => {
    return (
        <View
            style={[
                styles.card,
                variant === 'elevated' && styles.elevated,
                style,
            ]}
            {...props}
        >
            {children}
        </View>
    );
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: colors.background,
        borderRadius: borderRadius.lg,
        padding: spacing.md,
        borderWidth: 1,
        borderColor: colors.border,
    },
    elevated: {
        ...shadows.md,
        borderWidth: 0,
    },
});
