import React from 'react';
import { Pressable, Text, StyleSheet } from 'react-native';
import { theme } from '../theme/theme';

export default function PrimaryButton({
  title,
  onPress,
  disabled,
  style,
  size = 'md', // md | sm
  fullWidth = false,
}) {
  const isSm = size === 'sm';

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.base,
        styles.primary,
        isSm ? styles.sm : styles.md,
        fullWidth && styles.fullWidth,
        disabled && styles.disabled,
        style,
        pressed && !disabled && { transform: [{ scale: 0.985 }] },
      ]}
    >
      <Text style={[styles.text, isSm ? styles.textSm : styles.textMd]}>
        {title}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: theme.radii.md,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.navy,
  },
  primary: {
    backgroundColor: theme.colors.navy,
  },
  disabled: { opacity: 0.55 },
  md: { paddingVertical: 14, paddingHorizontal: 24 },
  sm: { paddingVertical: 10, paddingHorizontal: 16 },
  fullWidth: { width: '100%' },
  text: { fontWeight: '800', letterSpacing: 0.2 },
  textMd: { color: theme.colors.bg, fontSize: 16 },
  textSm: { color: theme.colors.bg, fontSize: 14 },
});

