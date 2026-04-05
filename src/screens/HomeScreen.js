import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useApp } from '../context/AppContext';
import { theme } from '../theme/theme';
import Card from '../components/Card';
import PrimaryButton from '../components/PrimaryButton';
import SecondaryButton from '../components/SecondaryButton';
import EmptyState from '../components/EmptyState';

export default function HomeScreen({ navigation }) {
  const { getTodayTasks, getTodayStudyMinutes, toggleTask } = useApp();
  const todayTasks = getTodayTasks();
  const todayMinutes = getTodayStudyMinutes();
  const nextTask = todayTasks[0];

  const formatTime = (min) => {
    const h = Math.floor(min / 60);
    const m = min % 60;
    if (h > 0) return `${h}h ${m}m`;
    return `${m}min`;
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Mity</Text>
      <Text style={styles.subtitle}>今日の勉強を、迷わず始めよう。</Text>

      {/* 今日の勉強時間（最優先） */}
      <Card style={styles.heroCard}>
        <Text style={styles.heroLabel}>今日の勉強時間</Text>
        <Text style={styles.heroMinutes}>{formatTime(todayMinutes)}</Text>
        {todayMinutes === 0 ? (
          <Text style={styles.heroHint}>
            まずは `Timer` で25分をスタートしましょう。
          </Text>
        ) : (
          <Text style={styles.heroHint}>今日の合計です。</Text>
        )}
      </Card>

      {/* 次にやること（最優先の具体） */}
      {nextTask && (
        <Card style={styles.nextCard}>
          <Text style={styles.nextLabel}>次にやること</Text>
          <Text style={styles.nextTitle} numberOfLines={2}>
            {nextTask.title}
          </Text>
          <Text style={styles.nextMeta}>{nextTask.subjectName}</Text>
          <View style={styles.nextAction}>
            <PrimaryButton
              title="完了にする"
              onPress={() => toggleTask(nextTask.id)}
              fullWidth
            />
          </View>
        </Card>
      )}

      {/* 今日のタスク（残り） */}
      {todayTasks.length === 0 ? (
        <EmptyState
          title="今日のタスクはありません"
          message="Subjects で科目とタスクを追加すると、ここに表示されます。"
          actionLabel="Subjectsへ"
          onAction={() => navigation.navigate('Subjects')}
          actionVariant="secondary"
        />
      ) : (
        <Card style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>今日のタスク</Text>
            <Text style={styles.sectionMeta}>
              残り {Math.max(0, todayTasks.length - 1)}件
            </Text>
          </View>

          {todayTasks.slice(1, 6).map((t) => (
            <View key={t.id} style={styles.taskRow}>
              <TouchableOpacity
                onPress={() => toggleTask(t.id)}
                activeOpacity={0.75}
                style={styles.checkButton}
              >
                <View style={styles.checkBox} />
              </TouchableOpacity>
              <Text style={styles.taskText} numberOfLines={1}>
                {t.title}
              </Text>
            </View>
          ))}

          {todayTasks.length > 6 && (
            <Text style={styles.more}>さらに {todayTasks.length - 6} 件</Text>
          )}
        </Card>
      )}

      {/* Timerへの導線（副ボタン） */}
      <View style={styles.footer}>
        <SecondaryButton
          title="タイマーを開く"
          onPress={() => navigation.navigate('Timer')}
          fullWidth
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.bgSubtle },
  content: { padding: theme.spacing.md, paddingBottom: 32 },
  title: {
    fontSize: 28,
    fontWeight: '900',
    color: theme.colors.navy,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: theme.colors.textMuted,
    marginBottom: 20,
    lineHeight: 22,
  },
  heroCard: { marginBottom: 16, padding: 18 },
  heroLabel: { fontSize: 14, fontWeight: '800', color: theme.colors.textMuted, marginBottom: 10 },
  heroMinutes: { fontSize: 44, fontWeight: '900', color: theme.colors.navy, letterSpacing: -0.4 },
  heroHint: { marginTop: 8, fontSize: 13, color: theme.colors.textMuted, lineHeight: 18 },

  nextCard: { marginBottom: 20, padding: 18 },
  nextLabel: { fontSize: 14, fontWeight: '900', color: theme.colors.textMuted, marginBottom: 8 },
  nextTitle: { fontSize: 18, fontWeight: '900', color: theme.colors.navy, lineHeight: 22, marginBottom: 6 },
  nextMeta: { fontSize: 13, fontWeight: '900', color: theme.colors.textMuted },
  nextAction: { marginTop: 14 },

  sectionCard: { marginBottom: 20, padding: 16 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  sectionTitle: { fontSize: 16, fontWeight: '900', color: theme.colors.navy },
  sectionMeta: { fontSize: 13, fontWeight: '800', color: theme.colors.textMuted },
  taskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.line,
  },
  checkButton: {
    width: 28,
    height: 28,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    backgroundColor: theme.colors.bg,
  },
  checkBox: {
    width: 10,
    height: 10,
    borderRadius: 4,
    backgroundColor: theme.colors.border,
  },
  taskText: { flex: 1, fontSize: 15, color: theme.colors.text, fontWeight: '700' },
  more: { marginTop: 12, fontSize: 13, color: theme.colors.textMuted, fontWeight: '700' },

  footer: { marginTop: 18 },
});
