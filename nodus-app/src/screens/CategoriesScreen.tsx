import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, Modal, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useCategories } from '@/hooks/useDatabase';
import { upsertCategory, deleteCategory, enqueueSyncItem } from '@/lib/database';
import { Category } from '@/types';

const COLORS = ['#F97316','#3B82F6','#8B5CF6','#06B6D4','#EC4899','#10B981','#F59E0B','#EF4444','#D946EF','#64748B','#22C55E','#94A3B8','#0EA5E9','#A855F7'];

export default function CategoriesScreen() {
  const { categories, refresh } = useCategories();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [color, setColor] = useState(COLORS[0]);

  const systemCategories = categories.filter(c => c.type === 'system');
  const userCategories = categories.filter(c => c.type === 'user');

  const handleSave = async () => {
    if (!name.trim()) { Alert.alert('Nome obrigatório'); return; }
    const id = editingId ?? `cat_user_${Date.now()}`;
    const now = new Date().toISOString();
    await upsertCategory({ id, name: name.trim(), type: 'user', color, icon: '📦', updatedAt: now, synced: false });
    await enqueueSyncItem({ id: `sync_cat_${Date.now()}`, entityType: 'category', entityId: id, operation: 'upsert', createdAt: now });
    await refresh();
    setShowForm(false);
    setName('');
    setColor(COLORS[0]);
    setEditingId(null);
  };

  const handleDelete = async (cat: Category) => {
    Alert.alert('Excluir categoria', `Transações classificadas como "${cat.name}" serão movidas para Outros.`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Excluir', style: 'destructive', onPress: async () => {
        await deleteCategory(cat.id);
        await refresh();
      }},
    ]);
  };

  const openEdit = (cat: Category) => {
    setEditingId(cat.id);
    setName(cat.name);
    setColor(cat.color);
    setShowForm(true);
  };

  const renderCat = ({ item }: { item: Category }) => (
    <View style={styles.item}>
      <View style={[styles.dot, { backgroundColor: item.color }]} />
      <Text style={styles.catName}>{item.name}</Text>
      {item.type === 'user' && (
        <View style={styles.actions}>
          <TouchableOpacity onPress={() => openEdit(item)} style={styles.actionBtn}>
            <Text style={styles.editText}>Editar</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => handleDelete(item)} style={styles.actionBtn}>
            <Text style={styles.deleteText}>Excluir</Text>
          </TouchableOpacity>
        </View>
      )}
      {item.type === 'system' && <Text style={styles.systemBadge}>padrão</Text>}
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={[...systemCategories, ...userCategories]}
        keyExtractor={c => c.id}
        renderItem={renderCat}
        ListHeaderComponent={
          <View>
            <TouchableOpacity style={styles.addBtn} onPress={() => { setShowForm(true); setEditingId(null); setName(''); setColor(COLORS[0]); }}>
              <Text style={styles.addBtnText}>+ Nova Categoria</Text>
            </TouchableOpacity>
            <Text style={styles.sectionLabel}>TODAS AS CATEGORIAS</Text>
          </View>
        }
        contentContainerStyle={{ paddingBottom: 40 }}
      />

      <Modal visible={showForm} transparent animationType="slide">
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>{editingId ? 'Editar' : 'Nova'} Categoria</Text>
            <TextInput
              style={styles.input}
              placeholder="Nome da categoria"
              placeholderTextColor="#475569"
              value={name}
              onChangeText={setName}
            />
            <Text style={styles.colorLabel}>Cor</Text>
            <View style={styles.colorGrid}>
              {COLORS.map(c => (
                <TouchableOpacity key={c} style={[styles.colorItem, { backgroundColor: c }, color === c && styles.colorSelected]} onPress={() => setColor(c)} />
              ))}
            </View>
            <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
              <Text style={styles.saveBtnText}>Salvar</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowForm(false)}>
              <Text style={styles.cancelText}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F172A' },
  addBtn: { margin: 16, backgroundColor: '#6366F1', borderRadius: 12, paddingVertical: 14, alignItems: 'center' },
  addBtnText: { color: '#FFF', fontSize: 15, fontWeight: '700' },
  sectionLabel: { paddingHorizontal: 16, paddingBottom: 8, fontSize: 12, color: '#475569', fontWeight: '700', letterSpacing: 0.5 },
  item: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: '#1E293B' },
  dot: { width: 14, height: 14, borderRadius: 7, marginRight: 12 },
  catName: { flex: 1, fontSize: 15, color: '#F1F5F9' },
  systemBadge: { fontSize: 11, color: '#475569', backgroundColor: '#1E293B', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  actions: { flexDirection: 'row', gap: 12 },
  actionBtn: { paddingVertical: 4, paddingHorizontal: 8 },
  editText: { color: '#A5B4FC', fontSize: 13 },
  deleteText: { color: '#EF4444', fontSize: 13 },
  overlay: { flex: 1, backgroundColor: '#00000080', justifyContent: 'flex-end' },
  modal: { backgroundColor: '#1E293B', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24 },
  modalTitle: { fontSize: 18, fontWeight: '800', color: '#F1F5F9', marginBottom: 20, textAlign: 'center' },
  input: { backgroundColor: '#0F172A', borderRadius: 12, padding: 14, color: '#F1F5F9', fontSize: 15, marginBottom: 16, borderWidth: 1, borderColor: '#334155' },
  colorLabel: { fontSize: 13, color: '#64748B', marginBottom: 10 },
  colorGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 20 },
  colorItem: { width: 36, height: 36, borderRadius: 18 },
  colorSelected: { borderWidth: 3, borderColor: '#F1F5F9' },
  saveBtn: { backgroundColor: '#6366F1', borderRadius: 12, paddingVertical: 14, alignItems: 'center', marginBottom: 10 },
  saveBtnText: { color: '#FFF', fontSize: 15, fontWeight: '700' },
  cancelBtn: { alignItems: 'center', paddingVertical: 12 },
  cancelText: { color: '#64748B', fontSize: 14 },
});
