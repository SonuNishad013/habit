import { useState } from 'react';
import { OnboardingPayload } from '../types';
import { onboardingService } from '../services/onboardingService';

export function useOnboardingFlow() {
    const [payload, setPayload] = useState<OnboardingPayload>({
        firstHabit: null,
        firstMood: null,
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const update = (patch: Partial<OnboardingPayload>) => {
        setPayload(prev => ({ ...prev, ...patch }));
    };

    const validateFirstHabit = (): boolean => {
        if (!payload.firstHabit) return true; // Optional
        if (!payload.firstHabit.title || payload.firstHabit.title.trim().length === 0) {
            setError('Habit title is required');
            return false;
        }
        return true;
    };

    const complete = async () => {
        if (!validateFirstHabit()) {
            return;
        }

        setLoading(true);
        setError(null);

        try {
            await onboardingService.completeOnboarding(payload);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to complete onboarding');
            throw err;
        } finally {
            setLoading(false);
        }
    };

    return { payload, update, complete, loading, error };
}
