import { useOnboardingFlow } from '../useOnboardingFlow';
import { renderHook, act } from '@testing-library/react-native';
import { onboardingService } from '../../services/onboardingService';

jest.mock('../../services/onboardingService');

describe('useOnboardingFlow', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('should initialize with empty payload', () => {
        const { result } = renderHook(() => useOnboardingFlow());

        expect(result.current.payload).toEqual({
            firstHabit: null,
            firstMood: null,
        });
        expect(result.current.loading).toBe(false);
        expect(result.current.error).toBeNull();
    });

    it('should update payload when update is called', () => {
        const { result } = renderHook(() => useOnboardingFlow());

        act(() => {
            result.current.update({ name: 'John' });
        });

        expect(result.current.payload.name).toBe('John');
    });

    it('should validate first habit title', async () => {
        const { result } = renderHook(() => useOnboardingFlow());

        act(() => {
            result.current.update({
                firstHabit: {
                    title: '',
                    recurrence: { type: 'daily' },
                },
            });
        });

        await act(async () => {
            try {
                await result.current.complete();
            } catch (e) {
                // Expected to fail validation
            }
        });

        expect(result.current.error).toBe('Habit title is required');
        expect(onboardingService.completeOnboarding).not.toHaveBeenCalled();
    });

    it('should call onboardingService.completeOnboarding with valid payload', async () => {
        (onboardingService.completeOnboarding as jest.Mock).mockResolvedValue(undefined);
        const { result } = renderHook(() => useOnboardingFlow());

        const payload = {
            name: 'John',
            firstHabit: {
                title: 'Meditate',
                recurrence: { type: 'daily' as const },
            },
        };

        act(() => {
            result.current.update(payload);
        });

        await act(async () => {
            await result.current.complete();
        });

        expect(onboardingService.completeOnboarding).toHaveBeenCalledWith(
            expect.objectContaining(payload)
        );
    });

    it('should set loading state during completion', async () => {
        (onboardingService.completeOnboarding as jest.Mock).mockImplementation(
            () => new Promise(resolve => setTimeout(resolve, 100))
        );
        const { result } = renderHook(() => useOnboardingFlow());

        act(() => {
            result.current.update({
                firstHabit: {
                    title: 'Test',
                    recurrence: { type: 'daily' },
                },
            });
        });

        let completePromise: Promise<void>;
        act(() => {
            completePromise = result.current.complete();
        });

        expect(result.current.loading).toBe(true);

        await act(async () => {
            await completePromise!;
        });

        expect(result.current.loading).toBe(false);
    });
});
