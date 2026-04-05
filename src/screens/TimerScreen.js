import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { useApp } from '../context/AppContext';
import { theme } from '../theme/theme';
import Card from '../components/Card';
import PrimaryButton from '../components/PrimaryButton';
import SecondaryButton from '../components/SecondaryButton';
import EmptyState from '../components/EmptyState';

const WORK_MINUTES = 25;
const BREAK_MINUTES = 5;

function formatDisplay(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function TimerScreen({ navigation }) {
  const { addStudyRecord, subjects } = useApp();
  const [phase, setPhase] = useState('work'); // 'work' | 'break'
  const [secondsLeft, setSecondsLeft] = useState(WORK_MINUTES * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [currentSubjectId, setCurrentSubjectId] = useState(null);
  const intervalRef = useRef(null);

  const totalSeconds = phase === 'work' ? WORK_MINUTES * 60 : BREAK_MINUTES * 60;
  const progress = Math.max(0, Math.min(1, 1 - secondsLeft / Math.max(1, totalSeconds)));

  const timerScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (!isRunning) return;
    intervalRef.current = setInterval(() => {
      setSecondsLeft(prev => {
        if (prev <= 1) {
          clearInterval(intervalRef.current);
          if (phase === 'work') {
            const sub = subjects.find(s => s.id === currentSubjectId);
            addStudyRecord(WORK_MINUTES, currentSubjectId || '', sub?.name || '勉強');
          }
          setPhase(p => (p === 'work' ? 'break' : 'work'));
          return (phase === 'work' ? BREAK_MINUTES : WORK_MINUTES) * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(intervalRef.current);
  }, [isRunning, phase, currentSubjectId, subjects]);

  useEffect(() => {
    setSecondsLeft(phase === 'work' ? WORK_MINUTES * 60 : BREAK_MINUTES * 60);
  }, [phase]);

  useEffect(() => {
    if (!isRunning) {
      timerScale.setValue(1);
      return;
    }
    Animated.sequence([
      Animated.timing(timerScale, {
        toValue: 1.06,
        duration: 140,
        useNativeDriver: true,
      }),
      Animated.timing(timerScale, {
        toValue: 1,
        duration: 140,
        useNativeDriver: true,
      }),
    ]).start();
  }, [isRunning, phase, timerScale]);

  const toggle = () => setIsRunning(prev => !prev);

  const reset = () => {
    setIsRunning(false);
    setSecondsLeft(phase === 'work' ? WORK_MINUTES * 60 : BREAK_MINUTES * 60);
    if (intervalRef.current) clearInterval(intervalRef.current);
  };

  return (
    <View style={styles.container}>
      {/* メイン：タイマー（主役） */}
      <Card style={styles.timerCard} padding={22}>
        <Text style={styles.phaseLabel}>
          {phase === 'work' ? '勉強' : '休憩'}
        </Text>
        <Animated.Text
          style={[
            styles.timerText,
            { transform: [{ scale: timerScale }] },
          ]}
        >
          {formatDisplay(secondsLeft)}
        </Animated.Text>

        {/* 円形は次のステップ。まずは分かりやすい進捗バー */}
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
        </View>

        <View style={styles.buttonColumn}>
          <PrimaryButton
            title={isRunning ? 'ストップ' : 'スタート'}
            onPress={toggle}
            fullWidth
            size="md"
          />
          <SecondaryButton
            title="リセット"
            onPress={reset}
            fullWidth
            size="md"
          />
        </View>
      </Card>

      {/* サブ：記録する科目 */}
      {phase === 'work' &&
        (subjects.length === 0 ? (
          <View style={{ marginTop: 16 }}>
            <EmptyState
              title="科目がありません"
              message="Subjectsで科目を追加すると、勉強時間を科目別に記録できます。"
              actionLabel="科目を追加"
              actionVariant="secondary"
              onAction={() => navigation.navigate('Subjects')}
            />
          </View>
        ) : (
          <Card style={styles.subCard}>
            <Text style={styles.subTitle}>科目（記録用）</Text>

            <View style={styles.chipRow}>
              <TouchableOpacity
                style={[styles.chip, !currentSubjectId && styles.chipActive]}
                onPress={() => setCurrentSubjectId(null)}
              >
                <Text style={[styles.chipText, !currentSubjectId && styles.chipTextActive]}>
                  指定なし
                </Text>
              </TouchableOpacity>

              {subjects.map((s) => (
                <TouchableOpacity
                  key={s.id}
                  style={[
                    styles.chip,
                    currentSubjectId === s.id && styles.chipActive,
                  ]}
                  onPress={() => setCurrentSubjectId(s.id)}
                >
                  <Text
                    style={[
                      styles.chipText,
                      currentSubjectId === s.id && styles.chipTextActive,
                    ]}
                  >
                    {s.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </Card>
        ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.bgSubtle,
    padding: theme.spacing.md,
    justifyContent: 'center',
    gap: 16,
  },

  timerCard: {
    marginBottom: 16,
  },
  phaseLabel: {
    fontSize: 14,
    color: theme.colors.textMuted,
    fontWeight: '900',
    textAlign: 'center',
    marginBottom: 10,
  },
  timerText: {
    fontSize: 64,
    fontWeight: '900',
    color: theme.colors.navy,
    textAlign: 'center',
    marginVertical: 14,
    letterSpacing: -0.6,
  },

  progressTrack: {
    height: 10,
    borderRadius: 999,
    backgroundColor: theme.colors.line,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: theme.colors.navy,
    borderRadius: 999,
  },
  buttonColumn: {
    marginTop: 4,
  },

  subCard: { marginTop: 16 },
  subTitle: {
    fontSize: 14,
    color: theme.colors.textMuted,
    fontWeight: '900',
    marginBottom: 12,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: theme.radii.md,
    backgroundColor: theme.colors.line,
    marginRight: 8,
    marginBottom: 8,
  },
  chipActive: {
    backgroundColor: theme.colors.navy,
  },
  chipText: {
    fontSize: 14,
    color: theme.colors.textMuted,
    fontWeight: '800',
  },
  chipTextActive: {
    color: theme.colors.bg,
  },
});
