import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Card from './Card';
import PrimaryButton from './PrimaryButton';
import SecondaryButton from './SecondaryButton';
import { theme } from '../theme/theme';

export default function EmptyState({
  title,
  message,
  actionLabel,
  onAction,
  actionVariant = 'primary', // primary | secondary
}) {
  const ActionButton =
    actionVariant === 'secondary' ? SecondaryButton : PrimaryButton;

  return (
    <Card style={styles.wrap} padding={16}>
      <Text style={styles.title}>{title}</Text>
      {!!message && <Text style={styles.message}>{message}</Text>}
      {!!actionLabel && !!onAction && (
        <View style={{ marginTop: 12 }}>
          <ActionButton
            title={actionLabel}
            onPress={onAction}
            fullWidth
          />
        </View>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  wrap: { backgroundColor: theme.colors.bg },
  title: {
    fontSize: 16,
    fontWeight: '900',
    color: theme.colors.text,
    marginBottom: 6,
  },
  message: {
    fontSize: 13,
    color: theme.colors.textMuted,
    lineHeight: 18,
  },
});

