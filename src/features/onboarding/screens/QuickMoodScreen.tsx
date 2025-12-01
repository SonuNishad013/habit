import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { OnboardingStackParamList } from '@navigation/types';
import { Button, Input } from '@common/components';
import { colors, spacing, typography, borderRadius } from '@common/styles/theme';
import { useOnboardingFlow } from '../hooks/useOnboardingFlow';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'QuickMood'>;

const MOOD_TAGS = ['😊 Happy', '😌 Calm', '😔 Sad', '😰 Anxious', '😤 Frustrated', '🤗 Grateful'];

export const QuickMoodScreen: React.FC<Props> = ({ navigation }) => {
    const { update } = useOnboardingFlow();
    const [selectedTag, setSelectedTag] = useState<string | undefined>();
    const [intensity, setIntensity] = useState(5);
    const [note, setNote] = useState('');

    const handleContinue = () => {
        if (selectedTag) {
            update({
                firstMood: {
                    tag: selectedTag,
                    intensity,
                    note: note.trim() || undefined,
                },
            });
        } else {
            update({ firstMood: null });
        }
        navigation.navigate('Finish');
    };

    const handleSkip = () => {
        update({ firstMood: null });
        navigation.navigate('Finish');
    };

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
            <Text style={styles.title}>How are you feeling?</Text>
            <Text style={styles.subtitle}>
                Track your mood to see patterns over time
            </Text>

            <Text style={styles.label}>Select a mood</Text>
            <View style={styles.tagsContainer}>
                {MOOD_TAGS.map(tag => (
                    <TouchableOpacity
                        key={tag}
                        style={[styles.tagButton, selectedTag === tag && styles.tagSelected]}
                        onPress={() => setSelectedTag(tag)}
                        accessibilityLabel={`Select mood ${tag}`}
                    >
                        <Text style={[styles.tagText, selectedTag === tag && styles.tagTextSelected]}>
                            {tag}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>

            {selectedTag && (
                <>
                    <Text style={styles.label}>Intensity (1-10)</Text>
                    <View style={styles.intensityContainer}>
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(num => (
                            <TouchableOpacity
                                key={num}
                                style={[styles.intensityButton, intensity === num && styles.intensitySelected]}
                                onPress={() => setIntensity(num)}
                                accessibilityLabel={`Intensity ${num}`}
                            >
                                <Text style={[styles.intensityText, intensity === num && styles.intensityTextSelected]}>
                                    {num}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>

                    <Input
                        label="Add a note (optional)"
                        value={note}
                        onChangeText={setNote}
                        placeholder="What's on your mind?"
                        multiline
                        numberOfLines={3}
                    />
                </>
            )}

            <View style={styles.footer}>
                <Button
                    title={selectedTag ? 'Continue' : 'Skip for Now'}
                    onPress={handleContinue}
                    fullWidth
                    style={styles.button}
                />
                {selectedTag && (
                    <Button
                        title="Skip"
                        onPress={handleSkip}
                        variant="outline"
                        fullWidth
                    />
                )}
            </View>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    content: {
        padding: spacing.lg,
    },
    title: {
        ...typography.h2,
        color: colors.text,
        marginBottom: spacing.sm,
    },
    subtitle: {
        ...typography.body,
        color: colors.textSecondary,
        marginBottom: spacing.xl,
    },
    label: {
        ...typography.bodySmall,
        color: colors.text,
        fontWeight: '600',
        marginBottom: spacing.sm,
    },
    tagsContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: spacing.sm,
        marginBottom: spacing.lg,
    },
    tagButton: {
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        borderRadius: borderRadius.full,
        borderWidth: 2,
        borderColor: colors.border,
    },
    tagSelected: {
        borderColor: colors.primary,
        backgroundColor: colors.primary,
    },
    tagText: {
        ...typography.body,
        color: colors.text,
    },
    tagTextSelected: {
        color: colors.background,
    },
    intensityContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: spacing.sm,
        marginBottom: spacing.lg,
    },
    intensityButton: {
        width: 44,
        height: 44,
        borderRadius: borderRadius.full,
        borderWidth: 2,
        borderColor: colors.border,
        alignItems: 'center',
        justifyContent: 'center',
    },
    intensitySelected: {
        borderColor: colors.primary,
        backgroundColor: colors.primary,
    },
    intensityText: {
        ...typography.body,
        color: colors.text,
        fontWeight: '600',
    },
    intensityTextSelected: {
        color: colors.background,
    },
    footer: {
        marginTop: spacing.xl,
    },
    button: {
        marginBottom: spacing.md,
    },
});
