import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Modal,
  Alert,
} from 'react-native';
import { useApp } from '../context/AppContext';
import { theme } from '../theme/theme';
import Card from '../components/Card';
import PrimaryButton from '../components/PrimaryButton';
import SecondaryButton from '../components/SecondaryButton';
import EmptyState from '../components/EmptyState';

const COLORS = ['#6B7280', '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];

export default function SubjectsScreen() {
  const { subjects, tasks, addSubject, addTask, toggleTask, deleteSubject, deleteTask } = useApp();
  const [modalSubject, setModalSubject] = useState(false);
  const [modalTask, setModalTask] = useState(false);
  const [newSubjectName, setNewSubjectName] = useState('');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [selectedSubjectId, setSelectedSubjectId] = useState(null);

  const handleAddSubject = () => {
    const name = newSubjectName.trim();
    if (!name) return;
    addSubject(name, COLORS[subjects.length % COLORS.length]);
    setNewSubjectName('');
    setModalSubject(false);
  };

  const handleAddTask = () => {
    const title = newTaskTitle.trim();
    if (!title || !selectedSubjectId) return;
    addTask(title, selectedSubjectId);
    setNewTaskTitle('');
    setModalTask(false);
    setSelectedSubjectId(null);
  };

  const openTaskModal = (subjectId) => {
    setSelectedSubjectId(subjectId);
    setModalTask(true);
  };

  const confirmDeleteSubject = (id, name) => {
    Alert.alert('科目を削除', `「${name}」を削除しますか？`, [
      { text: 'キャンセル', style: 'cancel' },
      { text: '削除', style: 'destructive', onPress: () => deleteSubject(id) },
    ]);
  };

  const subjectTasks = (id) => tasks.filter(t => t.subjectId === id);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>科目</Text>
      <Text style={styles.subtitle}>科目とタスクを管理</Text>

      {subjects.length === 0 ? (
        <EmptyState
          title="科目がありません"
          message="まずは科目を追加して、勉強タスクを作りましょう。"
          actionLabel="+ 科目を追加"
          onAction={() => setModalSubject(true)}
          actionVariant="primary"
        />
      ) : (
        <>
          {subjects.map((s) => (
            <Card key={s.id} style={styles.subjectCard}>
              <View style={styles.cardHeader}>
                <View
                  style={[styles.subjectDot, { backgroundColor: s.color }]}
                />
                <Text style={styles.subjectName}>{s.name}</Text>
                <TouchableOpacity
                  onPress={() => confirmDeleteSubject(s.id, s.name)}
                  hitSlop={12}
                >
                  <Text style={styles.deleteBtn}>削除</Text>
                </TouchableOpacity>
              </View>

              {subjectTasks(s.id).map((t) => (
                <View
                  key={t.id}
                  style={[styles.taskRow, t.completed && styles.taskRowDone]}
                >
                  <TouchableOpacity
                    onPress={() => toggleTask(t.id)}
                    style={styles.taskCheck}
                  >
                    <View
                      style={[
                        styles.checkbox,
                        t.completed && styles.checkboxDone,
                      ]}
                    />
                  </TouchableOpacity>

                  <Text
                    style={[
                      styles.taskTitle,
                      t.completed && styles.taskTitleDone,
                    ]}
                    numberOfLines={1}
                  >
                    {t.title}
                  </Text>

                  <TouchableOpacity
                    onPress={() => deleteTask(t.id)}
                    hitSlop={8}
                  >
                    <Text style={styles.taskDelete}>×</Text>
                  </TouchableOpacity>
                </View>
              ))}

              <View style={styles.addTaskBtnWrap}>
                <PrimaryButton
                  title="+ タスクを追加"
                  onPress={() => openTaskModal(s.id)}
                  fullWidth
                />
              </View>
            </Card>
          ))}

          <View style={styles.footer}>
            <SecondaryButton
              title="+ 科目を追加"
              onPress={() => setModalSubject(true)}
              fullWidth
            />
          </View>
        </>
      )}

      <Modal visible={modalSubject} transparent animationType="fade">
        <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setModalSubject(false)}>
          <View style={styles.modalBox} onStartShouldSetResponder={() => true}>
            <Text style={styles.modalTitle}>科目を追加</Text>
            <TextInput
              style={styles.input}
              placeholder="例: 数学"
              value={newSubjectName}
              onChangeText={setNewSubjectName}
              autoFocus
            />
            <View style={styles.modalRow}>
              <TouchableOpacity style={styles.modalCancel} onPress={() => setModalSubject(false)}>
                <Text style={styles.modalCancelText}>キャンセル</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalOk} onPress={handleAddSubject}>
                <Text style={styles.modalOkText}>追加</Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
      </Modal>

      <Modal visible={modalTask} transparent animationType="fade">
        <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setModalTask(false)}>
          <View style={styles.modalBox} onStartShouldSetResponder={() => true}>
            <Text style={styles.modalTitle}>タスクを追加</Text>
            <TextInput
              style={styles.input}
              placeholder="例: 第3章の問題を解く"
              value={newTaskTitle}
              onChangeText={setNewTaskTitle}
              autoFocus
            />
            <View style={styles.modalRow}>
              <TouchableOpacity style={styles.modalCancel} onPress={() => setModalTask(false)}>
                <Text style={styles.modalCancelText}>キャンセル</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalOk} onPress={handleAddTask}>
                <Text style={styles.modalOkText}>追加</Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.bgSubtle },
  content: { padding: theme.spacing.md, paddingBottom: 32 },
  title: { fontSize: 28, fontWeight: '900', color: theme.colors.navy, marginBottom: 4 },
  subtitle: { fontSize: 16, color: theme.colors.textMuted, marginBottom: 20, lineHeight: 22 },

  subjectCard: { marginBottom: 16, padding: 16 },

  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  subjectDot: { width: 12, height: 12, borderRadius: 6, marginRight: 8 },
  subjectName: { flex: 1, fontSize: 18, fontWeight: '800', color: theme.colors.navy },
  deleteBtn: { fontSize: 14, color: theme.colors.textFaint, fontWeight: '800' },

  taskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: theme.colors.line,
  },
  taskCheck: { marginRight: 12 },
  checkbox: { width: 22, height: 22, borderRadius: 8, borderWidth: 2, borderColor: theme.colors.border },
  checkboxDone: { backgroundColor: theme.colors.navy, borderColor: theme.colors.navy },
  taskTitle: { flex: 1, fontSize: 16, color: theme.colors.text, fontWeight: '700' },
  taskTitleDone: { textDecorationLine: 'line-through', color: theme.colors.textFaint },
  taskRowDone: { opacity: 0.7 },
  taskDelete: { fontSize: 20, color: theme.colors.textFaint, paddingHorizontal: 8 },

  addTaskBtnWrap: { marginTop: 14 },
  footer: { marginTop: 16 },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', padding: 24 },
  modalBox: { backgroundColor: theme.colors.bg, borderRadius: theme.radii.md, padding: 24 },
  modalTitle: { fontSize: 18, fontWeight: '800', color: theme.colors.navy, marginBottom: 16 },
  input: { borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.radii.md, padding: 16, fontSize: 16, marginBottom: 20, backgroundColor: theme.colors.inputBg },
  modalRow: { flexDirection: 'row', gap: 12, justifyContent: 'flex-end' },
  modalCancel: { paddingVertical: 12, paddingHorizontal: 20 },
  modalCancelText: { color: theme.colors.textMuted, fontSize: 16, fontWeight: '700' },
  modalOk: { backgroundColor: theme.colors.navy, paddingVertical: 12, paddingHorizontal: 24, borderRadius: theme.radii.md },
  modalOkText: { color: theme.colors.bg, fontSize: 16, fontWeight: '800' },
});
