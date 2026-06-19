import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Modal, SafeAreaView, ScrollView, Alert, TextInput, Share } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getStoreProfile, loadHistory, saveHistory } from '../utils/storage';
import { useIsFocused } from '@react-navigation/native';
import ReceiptPreview from '../components/ReceiptPreview';
import ScreenHeader from '../components/ScreenHeader';
import ProfileHeaderButton from '../components/ProfileHeaderButton';
import { getBluetoothPrinters, printReceiptToBluetooth } from '../utils/receiptPrinter';
import { buildReceiptText, formatReceiptNumber } from '../utils/receipt';

const HISTORY_FILTERS = [
  { key: 'today', label: 'Hari Ini' },
  { key: 'month', label: 'Bulan Ini' },
  { key: 'all', label: 'Semua' },
];

export default function RiwayatScreen({ navigation }) {
  const [history, setHistory] = useState([]);
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [printerModalVisible, setPrinterModalVisible] = useState(false);
  const [printers, setPrinters] = useState([]);
  const [isPrinting, setIsPrinting] = useState(false);
  const [filterMode, setFilterMode] = useState('today');
  const [searchQuery, setSearchQuery] = useState('');
  const [storeProfile, setStoreProfile] = useState(null);
  const isFocused = useIsFocused();

  useEffect(() => {
    if (isFocused) {
      fetchHistory();
    }
  }, [isFocused]);

  const fetchHistory = async () => {
    const [data, profile] = await Promise.all([loadHistory(), getStoreProfile()]);
    setHistory(data);
    setStoreProfile(profile);
  };

  const formatRupiah = (angka) => {
    return 'Rp ' + angka.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  };

  const formatDate = (isoString) => {
    const date = new Date(isoString);
    return date.toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const openReceipt = (transaction) => {
    setSelectedTransaction(transaction);
    setModalVisible(true);
  };

  const clearHistory = async () => {
    await saveHistory([]);
    setHistory([]);
  };

  const filteredHistory = history.filter((transaction) => {
    const transactionDate = new Date(transaction.date);
    const today = new Date();

    const matchesFilter =
      filterMode === 'all' ||
      (filterMode === 'today' &&
        transactionDate.toLocaleDateString('id-ID') === today.toLocaleDateString('id-ID')) ||
      (filterMode === 'month' &&
        transactionDate.getMonth() === today.getMonth() &&
        transactionDate.getFullYear() === today.getFullYear());

    const keyword = searchQuery.trim().toLowerCase();
    const matchesSearch =
      keyword.length === 0 ||
      formatReceiptNumber(transaction.id).toLowerCase().includes(keyword) ||
      transaction.items.some((item) => item.namaBarang.toLowerCase().includes(keyword));

    return matchesFilter && matchesSearch;
  });

  const handlePrintReceipt = async (transaction = selectedTransaction) => {
    if (!transaction) return;

    setIsPrinting(true);
    try {
      const devices = await getBluetoothPrinters();

      if (devices.length === 0) {
        Alert.alert(
          'Printer Tidak Ditemukan',
          'Pastikan printer thermal sudah menyala dan sudah dipairing lewat pengaturan Bluetooth HP.'
        );
        return;
      }

      if (devices.length === 1) {
        await printReceiptToBluetooth(transaction, devices[0], storeProfile);
        Alert.alert('Berhasil', `Struk dikirim ke ${devices[0].device_name || 'printer'}.`);
        return;
      }

      setPrinters(devices);
      setPrinterModalVisible(true);
    } catch (error) {
      Alert.alert('Gagal Cetak', error.message || 'Tidak dapat mencetak struk.');
    } finally {
      setIsPrinting(false);
    }
  };

  const handleSelectPrinter = async (printer) => {
    setPrinterModalVisible(false);
    setIsPrinting(true);
    try {
      await printReceiptToBluetooth(selectedTransaction, printer, storeProfile);
      Alert.alert('Berhasil', `Struk dikirim ke ${printer.device_name || 'printer'}.`);
    } catch (error) {
      Alert.alert('Gagal Cetak', error.message || 'Tidak dapat mencetak struk.');
    } finally {
      setIsPrinting(false);
    }
  };

  const handleShareReceipt = async (transaction = selectedTransaction) => {
    if (!transaction) return;

    try {
      await Share.share({
        message: buildReceiptText(transaction, storeProfile),
      });
    } catch (error) {
      Alert.alert('Gagal Bagikan', 'Struk belum bisa dibagikan.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScreenHeader
        title="Riwayat"
        subtitle="Transaksi dan cetak ulang struk"
        rightAction={<ProfileHeaderButton navigation={navigation} />}
      />
      <FlatList
        data={filteredHistory}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={
          <View>
            <View style={styles.header}>
              <Text style={styles.title}>Transaksi</Text>
              {history.length > 0 && (
                <TouchableOpacity onPress={clearHistory}>
                  <Text style={styles.clearText}>Hapus Semua</Text>
                </TouchableOpacity>
              )}
            </View>
            <View style={styles.filterRow}>
              {HISTORY_FILTERS.map((item) => (
                <TouchableOpacity
                  key={item.key}
                  style={[styles.filterChip, filterMode === item.key && styles.filterChipActive]}
                  onPress={() => setFilterMode(item.key)}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.filterText, filterMode === item.key && styles.filterTextActive]}>
                    {item.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={styles.searchContainer}>
              <Ionicons name="search-outline" size={19} color="#777" />
              <TextInput
                style={styles.searchInput}
                placeholder="Cari no struk atau barang..."
                value={searchQuery}
                onChangeText={setSearchQuery}
                returnKeyType="search"
              />
              {searchQuery.length > 0 && (
                <TouchableOpacity onPress={() => setSearchQuery('')}>
                  <Ionicons name="close-circle" size={20} color="#999" />
                </TouchableOpacity>
              )}
            </View>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="receipt-outline" size={60} color="#ccc" />
            <Text style={styles.emptyText}>
              {history.length === 0 ? 'Belum ada riwayat transaksi' : 'Transaksi tidak ditemukan'}
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.card} onPress={() => openReceipt(item)}>
            <View style={styles.cardHeader}>
              <Text style={styles.date}>{formatDate(item.date)}</Text>
              <Text style={styles.total}>{formatRupiah(item.totalHarga)}</Text>
            </View>
            <View style={styles.cardBody}>
              <Text style={styles.itemsInfo}>Struk #{formatReceiptNumber(item.id)} - {item.totalItem} item</Text>
              <Ionicons name="chevron-forward" size={20} color="#999" />
            </View>
          </TouchableOpacity>
        )}
        contentContainerStyle={styles.listContent}
      />

      {/* Modal Struk */}
      <Modal
        animationType="none"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.receiptHeader}>
              <Text style={styles.receiptTitle}>Struk Pembelian</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>

            {selectedTransaction && (
              <ScrollView style={styles.receiptBody} showsVerticalScrollIndicator={false}>
                <ReceiptPreview transaction={selectedTransaction} storeProfile={storeProfile} />

                <TouchableOpacity
                  style={[styles.printBtn, isPrinting && styles.disabledBtn]}
                  onPress={() => handlePrintReceipt()}
                  disabled={isPrinting}
                >
                  <Ionicons name="print-outline" size={20} color="#fff" />
                  <Text style={styles.printBtnText}>{isPrinting ? 'Mencetak...' : 'Cetak Struk'}</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.shareBtn} onPress={() => handleShareReceipt()}>
                  <Ionicons name="share-social-outline" size={20} color="#2563EB" />
                  <Text style={styles.shareBtnText}>Bagikan Struk</Text>
                </TouchableOpacity>
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>

      <Modal
        animationType="none"
        transparent={true}
        visible={printerModalVisible}
        onRequestClose={() => setPrinterModalVisible(false)}
      >
        <View style={styles.printerOverlay}>
          <View style={styles.printerModal}>
            <Text style={styles.printerTitle}>Pilih Printer</Text>
            {printers.map((printer) => (
              <TouchableOpacity
                key={printer.inner_mac_address}
                style={styles.printerItem}
                onPress={() => handleSelectPrinter(printer)}
              >
                <Ionicons name="print-outline" size={22} color="#2563EB" />
                <View style={styles.printerInfo}>
                  <Text style={styles.printerName}>{printer.device_name || 'Printer Bluetooth'}</Text>
                  <Text style={styles.printerAddress}>{printer.inner_mac_address}</Text>
                </View>
              </TouchableOpacity>
            ))}
            <TouchableOpacity style={styles.cancelPrinterBtn} onPress={() => setPrinterModalVisible(false)}>
              <Text style={styles.cancelPrinterText}>Batal</Text>
            </TouchableOpacity>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  clearText: {
    color: '#F44336',
    fontWeight: 'bold',
  },
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  filterChip: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    paddingHorizontal: 13,
    paddingVertical: 8,
    marginRight: 8,
  },
  filterChipActive: {
    backgroundColor: '#2563EB',
    borderColor: '#2563EB',
  },
  filterText: {
    color: '#4B5563',
    fontWeight: '700',
    fontSize: 13,
  },
  filterTextActive: {
    color: '#fff',
  },
  searchContainer: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginBottom: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    paddingVertical: 10,
    marginHorizontal: 8,
    color: '#333',
  },
  listContent: {
    paddingBottom: 20,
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
  card: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 8,
    padding: 16,
    borderWidth: 1,
    borderColor: '#f0f0f0',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  date: {
    fontSize: 14,
    color: '#666',
  },
  total: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#15803D',
  },
  cardBody: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  itemsInfo: {
    fontSize: 14,
    color: '#333',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    maxHeight: '80%',
    padding: 20,
  },
  receiptHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  receiptTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  receiptBody: {
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
    padding: 12,
  },
  printBtn: {
    backgroundColor: '#16A34A',
    paddingVertical: 13,
    borderRadius: 8,
    marginTop: 16,
    marginBottom: 8,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  printBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  shareBtn: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingVertical: 13,
    borderRadius: 8,
    marginTop: 10,
    marginBottom: 8,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  shareBtnText: {
    color: '#2563EB',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  disabledBtn: {
    opacity: 0.65,
  },
  printerOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  printerModal: {
    backgroundColor: '#fff',
    width: '100%',
    borderRadius: 14,
    padding: 18,
  },
  printerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  printerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  printerInfo: {
    marginLeft: 10,
    flex: 1,
  },
  printerName: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#333',
  },
  printerAddress: {
    fontSize: 12,
    color: '#777',
    marginTop: 2,
  },
  cancelPrinterBtn: {
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 10,
  },
  cancelPrinterText: {
    color: '#F44336',
    fontWeight: 'bold',
  },
});
