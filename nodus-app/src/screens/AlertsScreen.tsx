import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  TouchableOpacity, 
  Modal, 
  Alert, 
  Switch, 
  ActivityIndicator,
  ScrollView
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { usePendingReview, useCategories, useImportedMonths } from '@/hooks/useDatabase';
import { updateTransactionCategory, upsertClassificationRule, enqueueSyncItem } from '@/lib/database';
import { extractPixRecipientName } from '@/lib/classifier';
import { Transaction, Category } from '@/types';
import { MaterialIcons } from '@expo/vector-icons';

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(Math.abs(value));
}

function formatDate(iso: string): string {
  const parts = iso.split('-');
  if (parts.length !== 3) return iso;
  const months = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'];
  const day = parts[2];
  const monthIdx = parseInt(parts[1], 10) - 1;
  const year = parts[0];
  return `${day} ${months[monthIdx] ?? ''}. ${year}`;
}

function formatMonthLabel(monthStr: string): string {
  const parts = monthStr.split('-');
  if (parts.length !== 2) return monthStr;
  const months = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];
  const idx = parseInt(parts[1], 10) - 1;
  return `${months[idx] ?? ''} ${parts[0]}`;
}

export default function AlertsScreen({ route }: any) {
  const initialMonth = route?.params?.initialMonth;
  const { transactions, count, loading, refresh } = usePendingReview();
  const { categories } = useCategories();
  const { months } = useImportedMonths();

  // Local states
  const [selectedMonth, setSelectedMonth] = useState<string>(initialMonth || 'all');
  const [selectedCats, setSelectedCats] = useState<Record<string, Category>>({});
  const [saveRules, setSaveRules] = useState<Record<string, boolean>>({});
  const [activeTx, setActiveTx] = useState<Transaction | null>(null);
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);
  const [activeTxForDetails, setActiveTxForDetails] = useState<Transaction | null>(null);

  const filteredTxs = transactions.filter(t => {
    if (selectedMonth !== 'all' && t.month !== selectedMonth) {
      return false;
    }
    return true;
  });

  const filteredCount = filteredTxs.length;

  const handleSelectCategory = (txId: string, category: Category) => {
    setSelectedCats(prev => ({ ...prev, [txId]: category }));
    setShowCategoryPicker(false);
    setActiveTx(null);
  };

  const handleConfirm = async (tx: Transaction) => {
    const category = selectedCats[tx.id];
    if (!category) {
      Alert.alert('Aviso', 'Por favor, selecione uma categoria antes de confirmar.');
      return;
    }

    try {
      // 1. Update transaction category
      await updateTransactionCategory(tx.id, category.id, category.name);
      await enqueueSyncItem({
        id: `sync_${Date.now()}`,
        entityType: 'transaction',
        entityId: tx.id,
        operation: 'upsert',
        createdAt: new Date().toISOString(),
      });

      // 2. Save classification rule if switch is active (Pix transactions)
      const shouldSaveRule = saveRules[tx.id];
      const recipient = extractPixRecipientName(tx.description);
      if (shouldSaveRule && recipient) {
        const rule = {
          id: `rule_${Date.now()}`,
          recipientName: recipient,
          categoryId: category.id,
          categoryName: category.name,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          synced: false,
        };
        await upsertClassificationRule(rule);
        await enqueueSyncItem({
          id: `sync_rule_${Date.now()}`,
          entityType: 'classificationRule',
          entityId: rule.id,
          operation: 'upsert',
          createdAt: new Date().toISOString(),
        });
      }

      await refresh();
      Alert.alert('Sucesso', 'Transação classificada com sucesso!');
    } catch (e: any) {
      Alert.alert('Erro', e?.message ?? 'Falha ao classificar transação.');
    }
  };

  const renderCard = ({ item }: { item: Transaction }) => {
    const selectedCat = selectedCats[item.id];
    const saveRule = saveRules[item.id] ?? false;
    const recipient = extractPixRecipientName(item.description);

    return (
      <View style={styles.glassCard}>
        {/* Header Row (Tappable to see details) */}
        <TouchableOpacity 
          style={styles.cardHeaderTouchable}
          activeOpacity={0.7}
          onPress={() => setActiveTxForDetails(item)}
        >
          <View style={styles.cardHeaderLeft}>
            <Text style={styles.cardDate}>{formatDate(item.date)}</Text>
            <Text style={styles.cardTitle} numberOfLines={1}>{item.description}</Text>
            <Text style={styles.tapPrompt}>Toque para ver completo 🔍</Text>
          </View>
          <Text style={styles.cardValue}>- {formatCurrency(item.value)}</Text>
        </TouchableOpacity>

        {/* Dropdown Selector */}
        <View style={styles.selectorContainer}>
          <Text style={styles.selectorLabel}>Categorizar transação</Text>
          <TouchableOpacity
            style={styles.dropdownBtn}
            activeOpacity={0.7}
            onPress={() => {
              setActiveTx(item);
              setShowCategoryPicker(true);
            }}
          >
            <Text style={[styles.dropdownText, !selectedCat && styles.placeholderText]}>
              {selectedCat ? selectedCat.name : 'Selecione a Categoria'}
            </Text>
            <Text style={styles.dropdownArrow}>▼</Text>
          </TouchableOpacity>
        </View>

        {/* Action Row */}
        <View style={styles.cardActionRow}>
          {recipient ? (
            <TouchableOpacity 
              style={styles.ruleToggle}
              activeOpacity={0.7}
              onPress={() => setSaveRules(prev => ({ ...prev, [item.id]: !saveRule }))}
            >
              <View style={[styles.switchTrack, saveRule && styles.switchTrackActive]}>
                <View style={[styles.switchThumb, saveRule && styles.switchThumbActive]} />
              </View>
              <Text style={styles.ruleLabel} numberOfLines={1}>Salvar regra para este Pix</Text>
            </TouchableOpacity>
          ) : (
            <View style={{ flex: 1 }} />
          )}

          <TouchableOpacity
            style={[styles.confirmBtn, !selectedCat && styles.confirmBtnDisabled]}
            activeOpacity={0.8}
            onPress={() => handleConfirm(item)}
            disabled={!selectedCat}
          >
            <Text style={styles.confirmBtnText}>Confirmar</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Top App Bar */}
      <View style={styles.header}>
        <Text style={styles.title}>Revisão Manual</Text>
        {count > 0 && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{count}</Text>
          </View>
        )}
      </View>

      {/* Month Filter Selector */}
      {months.length > 0 && (
        <View style={styles.filterSection}>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false} 
            style={styles.monthsFiltersScroll}
            contentContainerStyle={styles.filtersContent}
          >
            <TouchableOpacity
              style={[styles.filterChip, selectedMonth === 'all' && styles.filterChipActive]}
              onPress={() => setSelectedMonth('all')}
              activeOpacity={0.8}
            >
              <Text style={[styles.filterChipText, selectedMonth === 'all' && styles.filterChipTextActive]}>
                Todos os meses
              </Text>
            </TouchableOpacity>
            {months.map(m => {
              const isActive = selectedMonth === m.month;
              return (
                <TouchableOpacity
                  key={m.month}
                  style={[styles.filterChip, isActive && styles.filterChipActive]}
                  onPress={() => setSelectedMonth(m.month)}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.filterChipText, isActive && styles.filterChipTextActive]}>
                    {formatMonthLabel(m.month)}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      )}

      {/* Main Content */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator color="#6366F1" size="large" />
        </View>
      ) : count === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>🏆</Text>
          <Text style={styles.emptyTitle}>Tudo em ordem!</Text>
          <Text style={styles.emptySubtitle}>Todas as suas transações foram categorizadas com sucesso.</Text>
        </View>
      ) : filteredCount === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>📂</Text>
          <Text style={styles.emptyTitle}>Nenhuma pendência</Text>
          <Text style={styles.emptySubtitle}>
            Não há transações aguardando classificação para {selectedMonth === 'all' ? 'este período' : formatMonthLabel(selectedMonth)}.
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredTxs}
          keyExtractor={item => item.id}
          renderItem={renderCard}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            /* Alert Banner */
            <View style={styles.alertBanner}>
              <Text style={styles.alertIcon}>🔔</Text>
              <Text style={styles.alertText}>
                Você tem {filteredCount} transaç{filteredCount === 1 ? 'ão' : 'ões'} que precis{filteredCount === 1 ? 'a' : 'am'} de classificação neste período
              </Text>
            </View>
          }
        />
      )}

      {/* Dropdown Modal Sheet */}
      <Modal visible={showCategoryPicker} transparent animationType="slide">
        <TouchableOpacity 
          style={styles.pickerOverlay} 
          activeOpacity={1} 
          onPress={() => {
            setShowCategoryPicker(false);
            setActiveTx(null);
          }}
        >
          <View style={styles.pickerSheet}>
            <Text style={styles.pickerTitle}>Selecione a Categoria</Text>
            {activeTx && (
              <Text style={styles.pickerSub} numberOfLines={2}>
                {activeTx.description}
              </Text>
            )}
            
            <ScrollView style={styles.pickerList} showsVerticalScrollIndicator={false}>
              {categories
                .filter(c => c.id !== 'cat_investimentos')
                .map(cat => (
                  <TouchableOpacity
                    key={cat.id}
                    style={styles.pickerItem}
                    onPress={() => activeTx && handleSelectCategory(activeTx.id, cat)}
                    activeOpacity={0.7}
                  >
                    <View style={[styles.pickerDot, { backgroundColor: cat.color }]} />
                    <Text style={styles.pickerItemText}>{cat.name}</Text>
                  </TouchableOpacity>
                ))}
            </ScrollView>
            
            <TouchableOpacity 
              style={styles.pickerCancelBtn}
              onPress={() => {
                setShowCategoryPicker(false);
                setActiveTx(null);
              }}
            >
              <Text style={styles.pickerCancelText}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
      {/* Transaction Details & Categorization Modal (Popup) */}
      <Modal visible={!!activeTxForDetails} transparent animationType="fade">
        <TouchableOpacity 
          style={styles.detailsOverlay} 
          activeOpacity={1} 
          onPress={() => setActiveTxForDetails(null)}
        >
          <View style={styles.detailsSheet} onStartShouldSetResponder={() => true}>
            <View style={styles.detailsHeader}>
              <Text style={styles.detailsTitle}>Detalhes da Transação</Text>
              <TouchableOpacity onPress={() => setActiveTxForDetails(null)}>
                <MaterialIcons name="close" size={24} color="#dae2fd" />
              </TouchableOpacity>
            </View>

            {activeTxForDetails && (() => {
              const tx = activeTxForDetails;
              const selectedCat = selectedCats[tx.id] || categories.find(c => c.id === tx.categoryId);
              const recipient = extractPixRecipientName(tx.description);
              const saveRule = saveRules[tx.id] ?? false;

              return (
                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.detailsContent}>
                  {/* Value and Date */}
                  <View style={styles.detailsMainInfo}>
                    <Text style={styles.detailsValue}>- {formatCurrency(tx.value)}</Text>
                    <Text style={styles.detailsDate}>{formatDate(tx.date)}</Text>
                  </View>

                  {/* Description Box (Full Text, selectable) */}
                  <View style={styles.detailsDescSection}>
                    <Text style={styles.detailsLabel}>Descrição Completa</Text>
                    <View style={styles.descBox}>
                      <Text style={styles.descText} selectable>{tx.description}</Text>
                    </View>
                  </View>

                  {/* Quick Categories Selection List */}
                  <View style={styles.detailsCatSection}>
                    <Text style={styles.detailsLabel}>Selecione a Categoria</Text>
                    <View style={styles.categoriesGrid}>
                      {categories
                        .filter(c => c.id !== 'cat_investimentos')
                        .map(cat => {
                          const isSelected = selectedCat?.id === cat.id;
                          return (
                            <TouchableOpacity
                              key={cat.id}
                              style={[
                                styles.catButton,
                                isSelected && { backgroundColor: 'rgba(192, 193, 255, 0.2)', borderColor: '#c0c1ff' }
                              ]}
                              onPress={() => {
                                setSelectedCats(prev => ({ ...prev, [tx.id]: cat }));
                              }}
                              activeOpacity={0.7}
                            >
                              <View style={[styles.pickerDot, { backgroundColor: cat.color, marginRight: 0 }]} />
                              <Text style={[styles.catButtonText, isSelected && { color: '#FFFFFF', fontWeight: '700' }]}>
                                {cat.name}
                              </Text>
                            </TouchableOpacity>
                          );
                        })}
                    </View>
                  </View>

                  {/* Pix rule if applicable */}
                  {recipient && (
                    <TouchableOpacity 
                      style={styles.detailsRuleToggle}
                      activeOpacity={0.7}
                      onPress={() => setSaveRules(prev => ({ ...prev, [tx.id]: !saveRule }))}
                    >
                      <View style={[styles.switchTrack, saveRule && styles.switchTrackActive]}>
                        <View style={[styles.switchThumb, saveRule && styles.switchThumbActive]} />
                      </View>
                      <Text style={styles.ruleLabel}>Salvar regra automática para "{recipient}"</Text>
                    </TouchableOpacity>
                  )}

                  {/* Confirm Button */}
                  <TouchableOpacity
                    style={[styles.detailsConfirmBtn, !selectedCat && styles.detailsConfirmBtnDisabled]}
                    activeOpacity={0.8}
                    onPress={async () => {
                      await handleConfirm(tx);
                      setActiveTxForDetails(null);
                    }}
                    disabled={!selectedCat}
                  >
                    <Text style={styles.detailsConfirmBtnText}>Confirmar Classificação</Text>
                  </TouchableOpacity>
                </ScrollView>
              );
            })()}
          </View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0b1326', // bg-surface-dim / background
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 12,
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#464554', // outline-variant
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#F1F5F9',
  },
  badge: {
    backgroundColor: '#ffb4ab', // error
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  badgeText: {
    color: '#690005', // on-error
    fontSize: 12,
    fontWeight: '700',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  emptyIcon: {
    fontSize: 56,
    color: '#c0c1ff',
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#F1F5F9',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#c7c4d7',
    textAlign: 'center',
    lineHeight: 20,
  },
  listContainer: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 32,
    gap: 16,
  },
  alertBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(192, 193, 255, 0.1)', // primary/10
    borderLeftWidth: 4,
    borderLeftColor: '#c0c1ff', // primary
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    gap: 12,
  },
  alertIcon: {
    fontSize: 18,
  },
  alertText: {
    flex: 1,
    color: '#dae2fd',
    fontSize: 13,
    fontWeight: '500',
  },
  glassCard: {
    backgroundColor: 'rgba(30, 41, 59, 0.7)', // glass-card
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#334155',
    padding: 16,
    gap: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  cardHeaderLeft: {
    flex: 1,
    marginRight: 12,
  },
  cardDate: {
    fontSize: 10,
    fontWeight: '600',
    color: '#908fa0', // outline
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  cardValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#c0c1ff', // primary
  },
  selectorContainer: {
    gap: 6,
  },
  selectorLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: '#908fa0', // outline
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  dropdownBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#0F172A',
    borderColor: '#334155',
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  dropdownText: {
    fontSize: 14,
    color: '#dae2fd',
  },
  placeholderText: {
    color: '#908fa0',
  },
  dropdownArrow: {
    fontSize: 10,
    color: '#908fa0',
  },
  cardActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#334155',
    paddingTop: 12,
    gap: 12,
  },
  ruleToggle: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  switchTrack: {
    width: 36,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#2d3449', // surface-variant
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  switchTrackActive: {
    backgroundColor: '#6366F1', // primary
  },
  switchThumb: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#FFFFFF',
  },
  switchThumbActive: {
    alignSelf: 'flex-end',
  },
  ruleLabel: {
    fontSize: 11,
    color: '#c7c4d7',
    fontWeight: '500',
  },
  confirmBtn: {
    backgroundColor: '#6366F1',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 20,
    shadowColor: 'rgba(99, 102, 241, 0.4)',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.8,
    shadowRadius: 10,
    elevation: 4,
  },
  confirmBtnDisabled: {
    opacity: 0.5,
  },
  confirmBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 12,
  },
  pickerOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  pickerSheet: {
    backgroundColor: '#171f33',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
    borderTopColor: '#334155',
    padding: 24,
    maxHeight: '70%',
  },
  pickerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#F1F5F9',
    textAlign: 'center',
    marginBottom: 4,
  },
  pickerSub: {
    fontSize: 12,
    color: '#908fa0',
    textAlign: 'center',
    marginBottom: 16,
  },
  pickerList: {
    marginBottom: 16,
  },
  pickerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
    gap: 12,
  },
  pickerDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  pickerItemText: {
    fontSize: 15,
    color: '#dae2fd',
  },
  pickerCancelBtn: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  pickerCancelText: {
    color: '#908fa0',
    fontSize: 15,
    fontWeight: '600',
  },
  cardHeaderTouchable: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    width: '100%',
  },
  tapPrompt: {
    fontSize: 10,
    color: '#c0c1ff',
    fontWeight: '500',
    marginTop: 4,
  },
  filterSection: {
    backgroundColor: '#0b1326',
    paddingVertical: 12,
  },
  monthsFiltersScroll: {
    marginBottom: 0,
  },
  filtersContent: {
    paddingHorizontal: 24,
    gap: 8,
  },
  filterChip: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#464554', // outline-variant
    backgroundColor: 'transparent',
    flexShrink: 0,
  },
  filterChipActive: {
    backgroundColor: '#c0c1ff', // primary-container / primary light
    borderColor: '#c0c1ff',
  },
  filterChipText: {
    fontSize: 13,
    color: '#dae2fd',
    fontWeight: '500',
  },
  filterChipTextActive: {
    color: '#0b1326',
    fontWeight: '600',
  },
  // Details Modal (Popup) Styles
  detailsOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  detailsSheet: {
    backgroundColor: '#171f33',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#334155',
    padding: 24,
    width: '100%',
    maxWidth: 450,
    maxHeight: '85%',
  },
  detailsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
    paddingBottom: 14,
    marginBottom: 16,
  },
  detailsTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#F1F5F9',
  },
  detailsContent: {
    gap: 20,
    paddingBottom: 10,
  },
  detailsMainInfo: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(30, 41, 59, 0.5)',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#334155',
  },
  detailsValue: {
    fontSize: 32,
    fontWeight: '800',
    color: '#ffb4ab', // error red / value color
    marginBottom: 4,
  },
  detailsDate: {
    fontSize: 12,
    color: '#908fa0',
    fontWeight: '500',
  },
  detailsDescSection: {
    gap: 8,
  },
  detailsLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#908fa0',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  descBox: {
    backgroundColor: '#0F172A',
    borderColor: '#334155',
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
  },
  descText: {
    fontSize: 14,
    color: '#dae2fd',
    lineHeight: 20,
  },
  detailsCatSection: {
    gap: 8,
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  catButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0F172A',
    borderColor: '#334155',
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 14,
    gap: 8,
  },
  catButtonText: {
    fontSize: 12,
    color: '#908fa0',
    fontWeight: '500',
  },
  detailsRuleToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(99, 102, 241, 0.1)',
    borderRadius: 12,
    padding: 14,
    gap: 12,
  },
  detailsConfirmBtn: {
    backgroundColor: '#6366F1',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 10,
    shadowColor: 'rgba(99, 102, 241, 0.4)',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.8,
    shadowRadius: 10,
    elevation: 4,
  },
  detailsConfirmBtnDisabled: {
    opacity: 0.5,
  },
  detailsConfirmBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
});
