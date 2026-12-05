import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { create } from 'zustand';

import { colors, fontFamily, radius, spacing } from '@/core/theme';

const TOAST_DURATION_MS = 4000;

export interface ToastPayload {
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

interface ToastState extends ToastPayload {
  visible: boolean;
  showToast: (payload: ToastPayload) => void;
  hideToast: () => void;
}

export const useToastStore = create<ToastState>((set) => ({
  visible: false,
  message: '',
  actionLabel: undefined,
  onAction: undefined,
  showToast: (payload) =>
    set({
      visible: true,
      message: payload.message,
      actionLabel: payload.actionLabel,
      onAction: payload.onAction,
    }),
  hideToast: () =>
    set({
      visible: false,
      message: '',
      actionLabel: undefined,
      onAction: undefined,
    }),
}));

export function Toast() {
  const visible = useToastStore((state) => state.visible);
  const message = useToastStore((state) => state.message);
  const actionLabel = useToastStore((state) => state.actionLabel);
  const onAction = useToastStore((state) => state.onAction);
  const hideToast = useToastStore((state) => state.hideToast);

  useEffect(() => {
    if (!visible) {
      return;
    }
    const timer = setTimeout(hideToast, TOAST_DURATION_MS);
    return () => clearTimeout(timer);
  }, [visible, message, hideToast]);

  if (!visible) {
    return null;
  }

  return (
    <View
      style={styles.wrapper}
      pointerEvents="box-none"
      accessibilityLiveRegion="polite"
      accessibilityRole="alert"
    >
      <View style={styles.container}>
        <Text style={styles.message} numberOfLines={2}>
          {message}
        </Text>
        {actionLabel && onAction ? (
          <Pressable
            onPress={() => {
              onAction();
              hideToast();
            }}
            accessibilityRole="button"
            accessibilityLabel={actionLabel}
            style={({ pressed }) => [styles.actionButton, pressed && styles.pressed]}
          >
            <Text style={styles.actionText}>{actionLabel}</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    bottom: 80,
    zIndex: 100,
  },
  container: {
    minHeight: 48,
    backgroundColor: colors.ink,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    shadowColor: colors.ink,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  message: {
    flex: 1,
    fontFamily: fontFamily.medium,
    fontSize: 14,
    color: colors.white,
  },
  actionButton: {
    minHeight: 44,
    paddingHorizontal: spacing.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionText: {
    fontFamily: fontFamily.bold,
    fontSize: 14,
    color: colors.waterLight,
  },
  pressed: {
    opacity: 0.75,
  },
});
