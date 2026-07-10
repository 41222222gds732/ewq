import React, { useCallback, useEffect, useRef } from 'react';
import { Easing } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';

export function useAnimationGuard(delay = 280) {
  const lockRef = useRef(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  useEffect(() => () => clearTimer(), [clearTimer]);

  const guardedAction = useCallback((action: () => void | Promise<void>) => {
    if (lockRef.current) {
      return;
    }

    lockRef.current = true;
    clearTimer();

    timeoutRef.current = setTimeout(() => {
      lockRef.current = false;
      timeoutRef.current = null;
    }, delay);

    Promise.resolve(action()).catch(() => undefined);
  }, [clearTimer, delay]);

  return { guardedAction };
}

export const usePreventDoubleNavigation = useAnimationGuard;

export function useCrossFadeTransition(active: boolean, duration = 420) {
  const progress = useSharedValue(active ? 1 : 0);

  useEffect(() => {
    progress.value = withSpring(active ? 1 : 0, {
      damping: 20,
      stiffness: 180,
      mass: 0.8,
      overshootClamping: false,
    });
  }, [active, progress]);

  return useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ scale: 0.985 + progress.value * 0.015 }, { translateY: (1 - progress.value) * 10 }],
  }));
}

export function useSharedTransition(active: boolean, duration = 260) {
  const progress = useSharedValue(active ? 1 : 0);

  useEffect(() => {
    progress.value = withTiming(active ? 1 : 0, { duration });
  }, [active, duration, progress]);

  return useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ scale: 0.985 + progress.value * 0.015 }],
  }));
}

export function AnimatedTabContent({ active, children, style }: { active: boolean; children: React.ReactNode; style?: any }) {
  const animatedStyle = useCrossFadeTransition(active);

  return <Animated.View style={[style, animatedStyle]}>{children}</Animated.View>;
}
