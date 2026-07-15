import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import COLORS from '../constants/colors';
import { useToastStore } from '../store/toastStore';

const TOAST_COLORS = {
  success: '#2e7d32',
  error: '#c62828',
  info: COLORS.textPrimary,
} as const;

export default function ToastViewport() {
  const { visible, title, message, type, duration, hideToast } = useToastStore();
  const insets = useSafeAreaInsets();
  const translateY = useRef(new Animated.Value(-24)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) return;

    Animated.parallel([
      Animated.timing(translateY, {
        toValue: 0,
        duration: 180,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 180,
        useNativeDriver: true,
      }),
    ]).start();

    const timeoutId = setTimeout(() => {
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: -24,
          duration: 160,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0,
          duration: 160,
          useNativeDriver: true,
        }),
      ]).start(() => hideToast());
    }, duration);

    return () => clearTimeout(timeoutId);
  }, [duration, hideToast, opacity, translateY, visible]);

  if (!visible) return null;

  return (
    <View pointerEvents="none" style={[styles.wrapper, { top: insets.top + 12 }]}> 
      <Animated.View
        style={[
          styles.toast,
          { borderLeftColor: TOAST_COLORS[type], opacity, transform: [{ translateY }] },
        ]}
      >
        <Text style={styles.title}>{title}</Text>
        {message ? <Text style={styles.message}>{message}</Text> : null}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    left: 16,
    position: 'absolute',
    right: 16,
    zIndex: 1000,
  },
  toast: {
    backgroundColor: COLORS.cardBackground,
    borderLeftWidth: 4,
    borderRadius: 14,
    elevation: 6,
    paddingHorizontal: 14,
    paddingVertical: 12,
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.14,
    shadowRadius: 12,
  },
  title: {
    color: COLORS.textDark,
    fontSize: 14,
    fontWeight: '700',
  },
  message: {
    color: COLORS.textSecondary,
    fontSize: 13,
    marginTop: 4,
  },
});
