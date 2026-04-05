import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useApp } from '../context/AppContext';
import { theme } from '../theme/theme';
import Card from '../components/Card';

function formatMinutes(min) {
  if (min < 60) return `${min}min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return `${h}h ${m}min`;
}

function dayLabel(dateISO) {
  const d = new Date(`${dateISO}T00:00:00Z`);
  const names = ['日', '月', '火', '水', '木', '金', '土'];
  return names[d.getUTCDay()];
}

export default function ProfileScreen() {
  const {
    getTotalStudyMinutes,
    getWeeklyStudyMinutes,
    getStreakDays,
    getMinutesBySubject,
    getLastNDaysStudyMinutes,
    getXPAndLevel,
    getTodayStudyMinutes,
  } = useApp();

  const totalMinutes = getTotalStudyMinutes();
  const weeklyMinutes = getWeeklyStudyMinutes(7);
  const streakDays = getStreakDays();
  const todayMinutes = getTodayStudyMinutes();
  const levelInfo = getXPAndLevel();
  const subjectMinutes = getMinutesBySubject();
  const week = getLastNDaysStudyMinutes(7);

  const maxWeekMinutes = Math.max(1, ...week.map((x) => x.minutes));
  const topSubject = subjectMinutes[0]?.subjectName;

  const motivation =
    streakDays >= 7
      ? '1週間連続おつかれさま！'
      : todayMinutes > 0
        ? '今日も前進してます。'
        : streakDays > 0
          ? '今日はまず1回、25分から。'
          : '今日の最初の一歩を。まずはTimer！';

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>プロフィール</Text>
      <Text style={styles.subtitle}>{motivation}</Text>

      <Card style={styles.heroCard}>
        <View style={styles.heroRow}>
          <View style={styles.levelBlock}>
            <Text style={styles.levelLabel}>Level</Text>
            <Text style={styles.levelValue}>{levelInfo.level}</Text>
          </View>
          <View style={styles.streakBlock}>
            <Text style={styles.streakValue}>{streakDays}日</Text>
            <Text style={styles.streakLabel}>連続勉強</Text>
          </View>
        </View>

        <View style={styles.progressTrack} aria-hidden>
          <View
            style={[
              styles.progressFill,
              { width: `${Math.round(levelInfo.progress * 100)}%` },
            ]}
          />
        </View>
        <Text style={styles.xpText}>
          XP {levelInfo.xpIntoLevel} / {levelInfo.xpForLevel}
        </Text>
      </Card>

      <View style={styles.statRow}>
        <Card style={styles.statCard} elevated>
          <Text style={styles.statLabel}>総勉強時間</Text>
          <Text style={styles.statValue}>{formatMinutes(totalMinutes)}</Text>
        </Card>
        <Card style={styles.statCard} elevated>
          <Text style={styles.statLabel}>今週</Text>
          <Text style={styles.statValue}>{formatMinutes(weeklyMinutes)}</Text>
        </Card>
      </View>

      <Card style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>直近7日</Text>
          <Text style={styles.sectionMeta}>
            {topSubject ? `最近は「${topSubject}」が多め` : 'まずは記録から'}
          </Text>
        </View>

        <View style={styles.weekBars}>
          {week.map((d) => {
            const h = (d.minutes / maxWeekMinutes) * 64;
            return (
              <View key={d.date} style={styles.barWrap}>
                <View style={[styles.bar, { height: h }]} />
                <Text style={styles.barLabel}>{dayLabel(d.date)}</Text>
              </View>
            );
          })}
        </View>
      </Card>

      <Card style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>科目別合計</Text>
        {subjectMinutes.length === 0 ? (
          <Text style={styles.emptyText}>まだ記録がありません。Timerで勉強してみましょう。</Text>
        ) : (
          subjectMinutes.slice(0, 5).map((s) => {
            const ratio = s.minutes / Math.max(1, subjectMinutes[0].minutes);
            return (
              <View key={s.subjectName} style={styles.subjectRow}>
                <View style={styles.subjectTop}>
                  <Text style={styles.subjectName}>{s.subjectName}</Text>
                  <Text style={styles.subjectMinutes}>
                    {formatMinutes(s.minutes)}
                  </Text>
                </View>
                <View style={styles.subjectTrack}>
                  <View style={[styles.subjectFill, { width: `${ratio * 100}%` }]} />
                </View>
              </View>
            );
          })
        )}
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.bgSubtle },
  content: { padding: theme.spacing.md, paddingBottom: 32 },

  title: { fontSize: 28, fontWeight: '900', color: theme.colors.navy, marginBottom: 4 },
  subtitle: { fontSize: 16, color: theme.colors.textMuted, marginBottom: 18, lineHeight: 22 },

  heroCard: { marginBottom: 16, padding: 18 },
  heroRow: { flexDirection: 'row', justifyContent: 'space-between' },
  levelBlock: { flex: 1, paddingRight: 10 },
  levelLabel: { fontSize: 13, color: theme.colors.textMuted, fontWeight: '800' },
  levelValue: { fontSize: 44, fontWeight: '900', color: theme.colors.navy, marginTop: 6 },

  streakBlock: {
    flexDirection: 'column',
    alignItems: 'flex-end',
    paddingLeft: 10,
    borderLeftWidth: 1,
    borderLeftColor: theme.colors.line,
  },
  streakValue: { fontSize: 26, fontWeight: '900', color: theme.colors.navy },
  streakLabel: { marginTop: 4, fontSize: 13, fontWeight: '800', color: theme.colors.textMuted },

  progressTrack: {
    height: 10,
    borderRadius: 999,
    backgroundColor: theme.colors.line,
    overflow: 'hidden',
    marginTop: 14,
  },
  progressFill: {
    height: '100%',
    backgroundColor: theme.colors.navy,
    borderRadius: 999,
  },
  xpText: { marginTop: 10, fontSize: 13, fontWeight: '800', color: theme.colors.textMuted },

  statRow: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  statCard: { flex: 1, padding: 16 },
  statLabel: { fontSize: 13, fontWeight: '800', color: theme.colors.textMuted, marginBottom: 6 },
  statValue: { fontSize: 22, fontWeight: '900', color: theme.colors.navy },

  sectionCard: { marginBottom: 16, padding: 16 },
  sectionHeader: { marginBottom: 12 },
  sectionTitle: { fontSize: 16, fontWeight: '900', color: theme.colors.navy, marginBottom: 6 },
  sectionMeta: { fontSize: 13, fontWeight: '800', color: theme.colors.textMuted, lineHeight: 18 },

  weekBars: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  barWrap: { width: '13%' , alignItems: 'center' },
  bar: {
    width: '100%',
    borderRadius: 12,
    backgroundColor: theme.colors.navy,
  },
  barLabel: { marginTop: 8, fontSize: 12, fontWeight: '800', color: theme.colors.textFaint },

  emptyText: { marginTop: 10, fontSize: 13, fontWeight: '800', color: theme.colors.textMuted, lineHeight: 18 },

  subjectRow: { marginTop: 12 },
  subjectTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  subjectName: { fontSize: 14, fontWeight: '900', color: theme.colors.navy },
  subjectMinutes: { fontSize: 13, fontWeight: '900', color: theme.colors.textMuted },
  subjectTrack: {
    height: 10,
    borderRadius: 999,
    backgroundColor: theme.colors.line,
    overflow: 'hidden',
    marginTop: 8,
  },
  subjectFill: {
    height: '100%',
    backgroundColor: theme.colors.navy,
    borderRadius: 999,
  },
});

