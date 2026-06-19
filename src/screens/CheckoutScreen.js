import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity,
  Modal, SafeAreaView, Alert, Share, ScrollView,
  Platform, StatusBar, KeyboardAvoidingView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { createTransaction, getStoreProfile } from '../utils/storage';
import { useCart } from '../context/CartContext';
import { getBluetoothPrinters, printReceiptToBluetooth } from '../utils/receiptPrinter';
import { buildReceiptText } from '../utils/receipt';
import ReceiptPreview from '../components/ReceiptPreview';

export default function CheckoutScreen({ navigation }) {
  const { cart, totalHarga, totalItem, incrementInCart, decrementFromCart, removeFromCart, clearCart } = useCart();

  const [uangBayar, setUangBayar] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [kembalian, setKembalian] = useState(0);
  const [currentTransaction, setCurrentTransaction] = useState(null);
  const [printerModalVisible, setPrinterModalVisible] = useState(false);
  const [printers, setPrinters] = useState([]);
  const [isPrinting, setIsPrinting] = useState(false);
  const [storeProfile, setStoreProfile] = useState(null);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const profile = await getStoreProfile();
        setStoreProfile(profile);
      } catch (error) {
        setStoreProfile(null);
      }
    };

    loadProfile();
  }, []);

  const formatRupiah = (angka) =>
    'Rp ' + (Number(angka) || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');

  const handlePayment = async () => {
    if (cart.length === 0) {
      Alert.alert('Keranjang Kosong', 'Tidak ada item untuk dibayar.');
      return;
    }

    const uang = parseInt(uangBayar.replace(/\D/g, ''), 10) || 0;

    if (uang < totalHarga) {
      Alert.alert('Uang Kurang', 'Nominal uang yang dimasukkan kurang dari total belanja.');
      return;
    }

    try {
      // createTransaction sudah handle: simpan ke SQLite + kurangi stok + hitung laba
      const transaction = await createTransaction(cart, uang);
      setKembalian(transaction.kembalian);
      setCurrentTransaction(transaction);
      setModalVisible(true);
    } catch (error) {
      Alert.alert('Error', 'Gagal memproses pembayaran: ' + (error.message || ''));
    }
  };

  const handleSelesai = () => {
    setModalVisible(false);
    clearCart();
    navigation.popToTop();
  };

  const handlePrintReceipt = async () => {
    if (!currentTransaction) return;
    setIsPrinting(true);
    try {
      const devices = await getBluetoothPrinters();
      if (devices.length === 0) {
        Alert.alert('Printer Tidak Ditemukan', 'Pastikan printer thermal sudah menyala dan dipairing lewat Bluetooth HP.');
        return;
      }
      if (devices.length === 1) {
        await printReceiptToBluetooth(currentTransaction, devices[0], storeProfile);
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
      await printReceiptToBluetooth(currentTransaction, printer, storeProfile);
      Alert.alert('Berhasil', `Struk dikirim ke ${printer.device_name || 'printer'}.`);
    } catch (error) {
      Alert.alert('Gagal Cetak', error.message || 'Tidak dapat mencetak struk.');
    } finally {
      setIsPrinting(false);
    }
  };

  const handleShareReceipt = async () => {
    if (!currentTransaction) return;
    try {
      await Share.share({ message: buildReceiptText(currentTransaction, storeProfile) });
    } catch (error) {
      Alert.alert('Gagal Bagikan', 'Struk belum bisa dibagikan.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior="padding"
        keyboardVerticalOffset={Platform.OS === 'android' ? StatusBar.currentHeight ?? 24 : 0}
      >
        {/* Daftar item keranjang */}
        <FlatList
          data={cart}
          keyExtractor={(item) => item.id}
          ListHeaderComponent={
            <Text style={styles.sectionTitle}>Rincian Pesanan ({totalItem} item)</Text>
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="cart-outline" size={60} color="#ccc" />
              <Text style={styles.emptyText}>Keranjang kosong</Text>
            </View>
          }
          renderItem={({ item }) => (
            <View style={styles.cartItem}>
              <View style={styles.itemInfo}>
                <Text style={styles.itemName} numberOfLines={1}>{item.namaBarang}</Text>
                <Text style={styles.itemPrice}>{formatRupiah(item.harga)} / item</Text>
                <Text style={styles.itemStok}>Sisa stok: {item.sisaStok}</Text>
                <Text style={styles.itemSubTotal}>{formatRupiah(item.qty * item.harga)}</Text>
              </View>
              <View style={styles.qtyControls}>
                <TouchableOpacity style={styles.qtyBtn} onPress={() => decrementFromCart(item.id)}>
                  <Ionicons name="remove" size={18} color="#1E88E5" />
                </TouchableOpacity>
                <Text style={styles.qtyText}>{item.qty}</Text>
                <TouchableOpacity style={styles.qtyBtn} onPress={() => incrementInCart(item.id)}>
                  <Ionicons name="add" size={18} color="#1E88E5" />
                </TouchableOpacity>
                <TouchableOpacity style={styles.deleteBtn} onPress={() => removeFromCart(item.id)}>
                  <Ionicons name="trash-outline" size={18} color="#F44336" />
                </TouchableOpacity>
              </View>
            </View>
          )}
          contentContainerStyle={styles.listContent}
        />

        {/* Panel Pembayaran */}
        <View style={styles.paymentSection}>
          <View style={styles.totalRow}>
            <Text style={styles.totalText}>Total Tagihan:</Text>
            <Text style={styles.totalValue}>{formatRupiah(totalHarga)}</Text>
          </View>
          <Text style={styles.label}>Uang yang Diterima (Rp)</Text>
          <TextInput
            style={styles.input}
            keyboardType="numeric"
            placeholder="Contoh: 50000"
            placeholderTextColor="#999"
            value={uangBayar}
            onChangeText={setUangBayar}
          />
          <TouchableOpacity style={styles.payBtn} onPress={handlePayment}>
            <Text style={styles.payBtnText}>Konfirmasi Pembayaran</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>

      {/* Modal Struk Berhasil */}
      <Modal animationType="slide" transparent={true} visible={modalVisible} onRequestClose={() => {}}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Pembayaran Berhasil!</Text>
              <TouchableOpacity onPress={handleSelesai}>
                <Ionicons name="close" size={28} color="#333" />
              </TouchableOpacity>
            </View>

            {currentTransaction && (
              <ScrollView style={styles.receiptScroll} showsVerticalScrollIndicator={false}>
                <View style={styles.kembalianBox}>
                  <Ionicons name="checkmark-circle" size={40} color="#4CAF50" />
                  <Text style={styles.kembalianLabel}>Kembalian</Text>
                  <Text style={styles.kembalianValue}>{formatRupiah(kembalian)}</Text>
                </View>

                <ReceiptPreview transaction={currentTransaction} storeProfile={storeProfile} />

                <TouchableOpacity
                  style={[styles.printBtn, isPrinting && styles.disabledBtn]}
                  onPress={handlePrintReceipt}
                  disabled={isPrinting}
                >
                  <Ionicons name="print-outline" size={20} color="#fff" />
                  <Text style={styles.printBtnText}>{isPrinting ? 'Mencetak...' : 'Cetak Struk'}</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.shareBtn} onPress={handleShareReceipt}>
                  <Ionicons name="share-social-outline" size={20} color="#1E88E5" />
                  <Text style={styles.shareBtnText}>Bagikan Struk</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.doneBtn} onPress={handleSelesai}>
                  <Text style={styles.doneBtnText}>Selesai & Kembali</Text>
                </TouchableOpacity>
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>

      {/* Modal Pilih Printer */}
      <Modal animationType="none" transparent={true} visible={printerModalVisible} onRequestClose={() => setPrinterModalVisible(false)}>
        <View style={styles.printerOverlay}>
          <View style={styles.printerModal}>
            <Text style={styles.printerTitle}>Pilih Printer</Text>
            {printers.map((printer) => (
              <TouchableOpacity
                key={printer.inner_mac_address}
                style={styles.printerItem}
                onPress={() => handleSelectPrinter(printer)}
              >
                <Ionicons name="print-outline" size={22} color="#1E88E5" />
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
    backgroundColor: '#F5F7FA',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  listContent: {
    paddingBottom: 8,
  },
  cartItem: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginBottom: 8,
    borderRadius: 10,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
  },
  itemInfo: {
    flex: 1,
    marginRight: 8,
  },
  itemName: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 2,
  },
  itemPrice: {
    fontSize: 12,
    color: '#999',
    marginBottom: 2,
  },
  itemStok: {
    fontSize: 12,
    color: '#F57C00',
    fontWeight: '600',
    marginBottom: 2,
  },
  itemSubTotal: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4CAF50',
  },
  qtyControls: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  qtyBtn: {
    width: 30, height: 30, borderRadius: 15,
    borderWidth: 1.5, borderColor: '#1E88E5',
    justifyContent: 'center', alignItems: 'center', marginHorizontal: 2,
  },
  qtyText: {
    fontSize: 15, fontWeight: 'bold', color: '#333',
    minWidth: 26, textAlign: 'center',
  },
  deleteBtn: {
    width: 30, height: 30, borderRadius: 15,
    borderWidth: 1.5, borderColor: '#F44336',
    justifyContent: 'center', alignItems: 'center', marginLeft: 6,
  },
  emptyContainer: { alignItems: 'center', padding: 40 },
  emptyText: { color: '#ccc', fontSize: 16, marginTop: 8 },
  paymentSection: {
    padding: 20, backgroundColor: '#fff',
    borderTopLeftRadius: 20, borderTopRightRadius: 20,
    elevation: 12, shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.1, shadowRadius: 5,
  },
  totalRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: 16,
  },
  totalText: { fontSize: 16, color: '#666' },
  totalValue: { fontSize: 22, fontWeight: 'bold', color: '#1E88E5' },
  label: { fontSize: 13, color: '#333', marginBottom: 8, fontWeight: '600' },
  input: {
    borderWidth: 1, borderColor: '#ddd', borderRadius: 8,
    padding: 12, fontSize: 18, backgroundColor: '#fafafa',
    color: '#000', marginBottom: 16,
  },
  payBtn: {
    backgroundColor: '#4CAF50', padding: 16,
    borderRadius: 8, alignItems: 'center',
  },
  payBtnText: { color: '#fff', fontSize: 17, fontWeight: 'bold' },

  // Modal
  modalOverlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff', borderTopLeftRadius: 20,
    borderTopRightRadius: 20, maxHeight: '92%', padding: 20,
  },
  modalHeader: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: 12,
  },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: '#333' },
  receiptScroll: {
    backgroundColor: '#f5f5f5', borderRadius: 12, padding: 12,
  },
  kembalianBox: {
    alignItems: 'center', paddingVertical: 16,
  },
  kembalianLabel: { fontSize: 13, color: '#666', marginTop: 6 },
  kembalianValue: {
    fontSize: 28, fontWeight: 'bold', color: '#4CAF50', marginTop: 2,
  },
  printBtn: {
    backgroundColor: '#1E88E5', paddingVertical: 13, borderRadius: 8,
    marginTop: 16, width: '100%', alignItems: 'center',
    justifyContent: 'center', flexDirection: 'row',
  },
  printBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold', marginLeft: 8 },
  shareBtn: {
    backgroundColor: '#EFF6FF', borderWidth: 1, borderColor: '#BFDBFE',
    paddingVertical: 13, borderRadius: 8, marginTop: 10, width: '100%',
    alignItems: 'center', justifyContent: 'center', flexDirection: 'row',
  },
  shareBtnText: { color: '#1E88E5', fontSize: 16, fontWeight: 'bold', marginLeft: 8 },
  doneBtn: {
    backgroundColor: '#4CAF50', paddingVertical: 13, borderRadius: 8,
    marginTop: 10, marginBottom: 8, width: '100%', alignItems: 'center',
  },
  doneBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  disabledBtn: { opacity: 0.65 },

  // Printer Modal
  printerOverlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center', alignItems: 'center', padding: 20,
  },
  printerModal: {
    backgroundColor: '#fff', width: '100%', borderRadius: 14, padding: 18,
  },
  printerTitle: { fontSize: 20, fontWeight: 'bold', color: '#333', marginBottom: 12 },
  printerItem: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#eee',
  },
  printerInfo: { marginLeft: 10, flex: 1 },
  printerName: { fontSize: 15, fontWeight: 'bold', color: '#333' },
  printerAddress: { fontSize: 12, color: '#777', marginTop: 2 },
  cancelPrinterBtn: { paddingVertical: 12, alignItems: 'center', marginTop: 10 },
  cancelPrinterText: { color: '#F44336', fontWeight: 'bold' },
});
