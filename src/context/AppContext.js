import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEYS = {
  SUBJECTS: '@mity_subjects',
  TASKS: '@mity_tasks',
  STUDY_RECORDS: '@mity_study_records',
};

const AppContext = createContext();

export function AppProvider({ children }) {
  const [subjects, setSubjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [studyRecords, setStudyRecords] = useState([]);

  const toISODate = (d) => d.toISOString().slice(0, 10); // Keep consistent with record.date

  const getMinutesByDateMap = () => {
    return studyRecords.reduce((acc, r) => {
      const dateKey = r.date || toISODate(new Date());
      acc[dateKey] = (acc[dateKey] || 0) + (r.minutes || 0);
      return acc;
    }, {});
  };

  // 保存
  useEffect(() => {
    AsyncStorage.setItem(STORAGE_KEYS.SUBJECTS, JSON.stringify(subjects));
  }, [subjects]);

  useEffect(() => {
    AsyncStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    AsyncStorage.setItem(STORAGE_KEYS.STUDY_RECORDS, JSON.stringify(studyRecords));
  }, [studyRecords]);

  // 読み込み
  useEffect(() => {
    (async () => {
      try {
        const s = await AsyncStorage.getItem(STORAGE_KEYS.SUBJECTS);
        const t = await AsyncStorage.getItem(STORAGE_KEYS.TASKS);
        const r = await AsyncStorage.getItem(STORAGE_KEYS.STUDY_RECORDS);
        if (s) setSubjects(JSON.parse(s));
        if (t) setTasks(JSON.parse(t));
        if (r) setStudyRecords(JSON.parse(r));
      } catch (e) {
        console.warn('Load failed', e);
      }
    })();
  }, []);

  const addSubject = (name, color = '#6B7280') => {
    setSubjects(prev => [
      ...prev,
      { id: Date.now().toString(), name, color },
    ]);
  };

  const deleteSubject = (id) => {
    setSubjects(prev => prev.filter(s => s.id !== id));
    setTasks(prev => prev.filter(t => t.subjectId !== id));
  };

  const addTask = (title, subjectId) => {
    setTasks(prev => [
      ...prev,
      {
        id: Date.now().toString(),
        title,
        subjectId,
        completed: false,
        createdAt: new Date().toISOString(),
      },
    ]);
  };

  const toggleTask = (id) => {
    setTasks(prev =>
      prev.map(t => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const deleteTask = (id) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  const addStudyRecord = (minutes, subjectId, subjectName) => {
    const today = new Date().toISOString().slice(0, 10);
    setStudyRecords(prev => [
      ...prev,
      {
        id: Date.now().toString(),
        date: today,
        minutes,
        subjectId,
        subjectName,
        createdAt: new Date().toISOString(),
      },
    ]);
  };

  const getTodayTasks = () => {
    const today = new Date().toISOString().slice(0, 10);
    return tasks
      .filter(t => {
      const taskDate = t.createdAt?.slice(0, 10) || today;
      return taskDate === today && !t.completed;
      })
      .map((t) => {
        const sub = subjects.find((s) => s.id === t.subjectId);
        return {
          ...t,
          subjectName: sub?.name || '勉強',
        };
      });
  };

  const getTodayStudyMinutes = () => {
    const today = new Date().toISOString().slice(0, 10);
    return studyRecords
      .filter(r => r.date === today)
      .reduce((sum, r) => sum + (r.minutes || 0), 0);
  };

  const getTotalStudyMinutes = () => {
    return studyRecords.reduce((sum, r) => sum + (r.minutes || 0), 0);
  };

  const getWeeklyStudyMinutes = (days = 7) => {
    const minutesByDate = getMinutesByDateMap();
    const today = new Date();
    let sum = 0;
    for (let i = 0; i < days; i++) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const key = toISODate(d);
      sum += minutesByDate[key] || 0;
    }
    return sum;
  };

  // 连续勉強日数（今日までが条件）。今日0分なら0日扱い。
  const getStreakDays = () => {
    const minutesByDate = getMinutesByDateMap();
    const todayKey = toISODate(new Date());
    if ((minutesByDate[todayKey] || 0) <= 0) return 0;

    let count = 0;
    let cursor = new Date();
    while (true) {
      const key = toISODate(cursor);
      if ((minutesByDate[key] || 0) <= 0) break;
      count += 1;
      cursor.setDate(cursor.getDate() - 1);
    }
    return count;
  };

  const getMinutesBySubject = () => {
    const map = studyRecords.reduce((acc, r) => {
      const name = r.subjectName || '勉強';
      acc[name] = (acc[name] || 0) + (r.minutes || 0);
      return acc;
    }, {});

    return Object.entries(map)
      .map(([subjectName, minutes]) => ({ subjectName, minutes }))
      .sort((a, b) => b.minutes - a.minutes);
  };

  const getLastNDaysStudyMinutes = (days = 7) => {
    const minutesByDate = getMinutesByDateMap();
    const today = new Date();
    const items = [];

    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const key = toISODate(d);
      items.push({
        date: key,
        minutes: minutesByDate[key] || 0,
      });
    }

    return items;
  };

  const getXPAndLevel = () => {
    // Simple beginner-friendly rule:
    // XP = total minutes * 10
    // Level up every 1000 XP
    const MINUTES_TO_XP = 10;
    const XP_PER_LEVEL = 1000;
    const totalMinutes = getTotalStudyMinutes();
    const xp = totalMinutes * MINUTES_TO_XP;
    const level = Math.floor(xp / XP_PER_LEVEL) + 1;
    const xpIntoLevel = xp % XP_PER_LEVEL;
    const progress = XP_PER_LEVEL === 0 ? 0 : xpIntoLevel / XP_PER_LEVEL;

    return {
      totalMinutes,
      xp,
      level,
      xpIntoLevel,
      xpForLevel: XP_PER_LEVEL,
      progress,
    };
  };

  const value = {
    subjects,
    tasks,
    studyRecords,
    addSubject,
    deleteSubject,
    addTask,
    toggleTask,
    deleteTask,
    addStudyRecord,
    getTodayTasks,
    getTodayStudyMinutes,
    getTotalStudyMinutes,
    getWeeklyStudyMinutes,
    getStreakDays,
    getMinutesBySubject,
    getLastNDaysStudyMinutes,
    getXPAndLevel,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
