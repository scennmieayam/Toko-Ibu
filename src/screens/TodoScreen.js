import React, { useCallback, useState } from 'react';
import {
  Alert,
  FlatList,
  Modal,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import ScreenHeader from '../components/ScreenHeader';
import {
  addTodo,
  deleteTodo,
  getTodos,
  initDatabase,
  updateTodoStatus,
  updateTodoTitle,
} from '../utils/storage';

export default function TodoScreen() {
  const [todos, setTodos] = useState([]);
  const [title, setTitle] = useState('');
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [selectedTodo, setSelectedTodo] = useState(null);
  const [editTitle, setEditTitle] = useState('');

  const loadTodos = async () => {
    try {
      const data = await getTodos();
      setTodos(data);
    } catch (error) {
      Alert.alert('Error', 'Gagal mengambil data Belanjaan.');
    }
  };

  useFocusEffect(
    useCallback(() => {
      const prepareTodos = async () => {
        try {
          await initDatabase();
          await loadTodos();
        } catch (error) {
          Alert.alert('Error', 'Gagal menyiapkan database Belanjaan.');
        }
      };

      prepareTodos();
    }, [])
  );

  const handleAddTodo = async () => {
    const cleanTitle = title.trim();

    if (!cleanTitle) {
      Alert.alert('Input Kosong', 'Masukkan nama tugas terlebih dahulu.');
      return;
    }

    try {
      await addTodo(cleanTitle);
      setTitle('');
      await loadTodos();
    } catch (error) {
      Alert.alert('Error', 'Gagal menambahkan tugas.');
    }
  };

  const handleToggleStatus = async (todo) => {
    try {
      await updateTodoStatus(todo.id, !todo.completed);
      await loadTodos();
    } catch (error) {
      Alert.alert('Error', 'Gagal mengubah status tugas.');
    }
  };

  const openEditModal = (todo) => {
    setSelectedTodo(todo);
    setEditTitle(todo.title);
    setEditModalVisible(true);
  };

  const closeEditModal = () => {
    setSelectedTodo(null);
    setEditTitle('');
    setEditModalVisible(false);
  };

  const handleUpdateTodo = async () => {
    const cleanTitle = editTitle.trim();

    if (!cleanTitle) {
      Alert.alert('Input Kosong', 'Nama tugas tidak boleh kosong.');
      return;
    }

    try {
      await updateTodoTitle(selectedTodo.id, cleanTitle);
      closeEditModal();
      await loadTodos();
    } catch (error) {
      Alert.alert('Error', 'Gagal mengubah tugas.');
    }
  };

  const handleDeleteTodo = (todo) => {
    Alert.alert(
      'Hapus Tugas',
      `Apakah Anda yakin ingin menghapus "${todo.title}"?`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteTodo(todo.id);
              await loadTodos();
            } catch (error) {
              Alert.alert('Error', 'Gagal menghapus tugas.');
            }
          },
        },
      ]
    );
  };

  const renderTodoItem = ({ item }) => {
    const isCompleted = item.completed === 1;

    return (
      <View style={styles.todoCard}>
        <TouchableOpacity
          style={styles.todoInfo}
          onPress={() => handleToggleStatus(item)}
          activeOpacity={0.8}
        >
          <Ionicons
            name={isCompleted ? 'checkmark-circle' : 'ellipse-outline'}
            size={28}
            color={isCompleted ? '#15803D' : '#2563EB'}
          />
          <Text
            style={[styles.todoTitle, isCompleted && styles.todoTitleDone]}
            numberOfLines={2}
          >
            {item.title}
          </Text>
        </TouchableOpacity>

        <View style={styles.actionRow}>
          <TouchableOpacity style={styles.iconButton} onPress={() => openEditModal(item)}>
            <Ionicons name="create-outline" size={20} color="#2563EB" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconButton} onPress={() => handleDeleteTodo(item)}>
            <Ionicons name="trash-outline" size={20} color="#F44336" />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScreenHeader title="Daftar Belanja" subtitle="Catatan belanja dan kebutuhan stok" />
      <View style={styles.inputSection}>
        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            placeholder="Contoh: Belanja stok gula"
            value={title}
            onChangeText={setTitle}
            returnKeyType="done"
            onSubmitEditing={handleAddTodo}
          />
          <TouchableOpacity style={styles.addButton} onPress={handleAddTodo}>
            <Ionicons name="add" size={26} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>

      <FlatList
        data={todos}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderTodoItem}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="checkbox-outline" size={60} color="#ccc" />
            <Text style={styles.emptyText}>Belum ada tugas</Text>
          </View>
        }
        contentContainerStyle={styles.listContent}
      />

      <Modal
        animationType="none"
        transparent={true}
        visible={editModalVisible}
        onRequestClose={closeEditModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Edit Tugas</Text>
            <TextInput
              style={styles.modalInput}
              value={editTitle}
              onChangeText={setEditTitle}
              placeholder="Nama tugas"
              autoFocus
            />

            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.cancelButton} onPress={closeEditModal}>
                <Text style={styles.cancelButtonText}>Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveButton} onPress={handleUpdateTodo}>
                <Text style={styles.saveButtonText}>Simpan</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F9FC',
  },
  inputSection: {
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#fafafa',
    color: '#000',
    marginRight: 10,
  },
  addButton: {
    width: 48,
    height: 48,
    borderRadius: 8,
    backgroundColor: '#2563EB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    padding: 16,
    paddingBottom: 24,
  },
  todoCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#f0f0f0',
  },
  todoInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 8,
  },
  todoTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginLeft: 12,
  },
  todoTitleDone: {
    color: '#999',
    textDecorationLine: 'line-through',
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 4,
  },
  emptyContainer: {
    alignItems: 'center',
    padding: 40,
    marginTop: 40,
  },
  emptyText: {
    color: '#999',
    fontSize: 16,
    marginTop: 10,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    width: '85%',
    padding: 20,
    borderRadius: 14,
    elevation: 2,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  modalInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#fafafa',
    color: '#000',
    marginBottom: 18,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  cancelButton: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginRight: 8,
  },
  cancelButtonText: {
    color: '#666',
    fontWeight: 'bold',
  },
  saveButton: {
    backgroundColor: '#2563EB',
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 8,
  },
  saveButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});
