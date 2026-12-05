import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';

import { colors, fontFamily, radius, spacing, typography } from '@/core/theme';

export type IoniconName = ComponentProps<typeof Ionicons>['name'];

export interface TextFieldProps extends Omit<TextInputProps, 'style'> {
  label: string;
  leftIcon?: IoniconName;
  leftIconColor?: string;
  error?: string;
  hint?: string;
  accessibilityLabel?: string;
}

export function TextField({
  label,
  leftIcon,
  leftIconColor,
  error,
  hint,
  accessibilityLabel,
  ...inputProps
}: TextFieldProps) {
  const hasError = Boolean(error);
  const resolvedIconColor = hasError ? colors.error : (leftIconColor ?? colors.muted);

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.inputWrapper, hasError && styles.inputWrapperError]}>
        {leftIcon ? (
          <Ionicons
            name={leftIcon}
            size={20}
            color={resolvedIconColor}
            style={styles.icon}
          />
        ) : null}
        <TextInput
          style={styles.input}
          placeholderTextColor={colors.muted}
          accessibilityLabel={accessibilityLabel ?? label}
          {...inputProps}
        />
      </View>
      {error ? (
        <Text style={styles.errorText} accessibilityRole="alert">
          {error}
        </Text>
      ) : hint ? (
        <Text style={styles.hintText}>{hint}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.xs,
  },
  label: {
    ...typography.label,
  },
  inputWrapper: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
  },
  inputWrapperError: {
    borderColor: colors.error,
  },
  icon: {
    marginRight: spacing.sm,
  },
  input: {
    flex: 1,
    minHeight: 44,
    fontFamily: fontFamily.regular,
    fontSize: 15,
    color: colors.ink,
  },
  errorText: {
    fontFamily: fontFamily.regular,
    fontSize: 12,
    lineHeight: 16,
    color: colors.error,
  },
  hintText: {
    ...typography.caption,
  },
});
