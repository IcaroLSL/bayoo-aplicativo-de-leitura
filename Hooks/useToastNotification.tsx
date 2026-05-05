import { useEffect, useRef, useState } from 'react';
import { Animated } from 'react-native';

export type ToastType = 'success' | 'error';

interface ToastState {
  message: string;
  type: ToastType;
}

interface UseToastNotificationResult {
  toast: ToastState | null;
  toastProgress: Animated.Value;
  toastOpacity: Animated.Value;
  toastTranslateY: Animated.Value;
  toastScale: Animated.Value;
  showToast: (message: string, type: ToastType) => void;
  hideToast: () => void;
}

const TOAST_DURATION = 5000;

export function useToastNotification(): UseToastNotificationResult {
  const [toast, setToast] = useState<ToastState | null>(null);

  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const toastOpacity = useRef(new Animated.Value(0)).current;
  const toastTranslateY = useRef(new Animated.Value(-14)).current;
  const toastScale = useRef(new Animated.Value(0.98)).current;

  // Progress bar is now an Animated.Value — no more setInterval / re-renders
  const toastProgress = useRef(new Animated.Value(1)).current;

  const stopAllAnimations = () => {
    toastOpacity.stopAnimation();
    toastTranslateY.stopAnimation();
    toastScale.stopAnimation();
    toastProgress.stopAnimation();
  };

  const animateToastIn = () => {
    toastOpacity.setValue(0);
    toastTranslateY.setValue(-14);
    toastScale.setValue(0.98);
    toastProgress.setValue(1);

    Animated.parallel([
      Animated.timing(toastOpacity, {
        toValue: 1,
        duration: 220,
        useNativeDriver: true,
      }),
      Animated.timing(toastTranslateY, {
        toValue: 0,
        duration: 220,
        useNativeDriver: true,
      }),
      Animated.timing(toastScale, {
        toValue: 1,
        duration: 220,
        useNativeDriver: true,
      }),
    ]).start();

    // Progress bar drains over the full toast duration
    Animated.timing(toastProgress, {
      toValue: 0,
      duration: TOAST_DURATION,
      useNativeDriver: false, // width interpolation requires JS driver
    }).start();
  };

  const animateToastOut = (onEnd?: () => void) => {
    toastProgress.stopAnimation();

    Animated.parallel([
      Animated.timing(toastOpacity, {
        toValue: 0,
        duration: 180,
        useNativeDriver: true,
      }),
      Animated.timing(toastTranslateY, {
        toValue: -10,
        duration: 180,
        useNativeDriver: true,
      }),
      Animated.timing(toastScale, {
        toValue: 0.99,
        duration: 180,
        useNativeDriver: true,
      }),
    ]).start(() => {
      onEnd?.();
    });
  };

  const hideToast = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    animateToastOut(() => setToast(null));
  };

  const showToast = (message: string, type: ToastType) => {
    // Clear any pending auto-dismiss
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    // Stop in-flight animations before restarting (avoids flash on rapid calls)
    stopAllAnimations();

    setToast({ message, type });

    // Kick off the animation immediately — no useEffect round-trip
    animateToastIn();

    timeoutRef.current = setTimeout(() => {
      hideToast();
      timeoutRef.current = null;
    }, TOAST_DURATION);
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return {
    toast,
    toastProgress,
    toastOpacity,
    toastTranslateY,
    toastScale,
    showToast,
    hideToast,
  };
}