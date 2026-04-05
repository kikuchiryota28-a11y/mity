import React from 'react';
import { View, StyleSheet } from 'react-native';
import { theme } from '../theme/theme';

export default function Card({
  children,
  style,
  padding = theme.spacing.md,
  elevated = true,
}) {
  return (
    <View
      style={[
        styles.base,
        elevated && styles.shadow,
        padding != null ? { padding } : null,
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    backgroundColor: theme.colors.bg,
    borderRadius: theme.radii.md,
  },
  shadow: {
    shadowColor: theme.shadow.shadowColor,
    shadowOffset: theme.shadow.shadowOffset,
    shadowOpacity: theme.shadow.shadowOpacity,
    shadowRadius: theme.shadow.shadowRadius,
    elevation: theme.shadow.elevation,
  },
});

