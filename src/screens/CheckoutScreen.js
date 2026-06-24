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
import ScreenHeader from '../components/ScreenHeader';
import { colors } from '../utils/theme';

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
      <ScreenHeader
        title="Pembayaran"
        onBack={() => navigation.goBack()}
      />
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
            <Text style={styles.sectionTitle}>Pesanan</Text>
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
                <Text style={styles.itemPrice}>{formatRupiah(item.harga)}</Text>
              </View>
              <View style={styles.qtyControls}>
                <TouchableOpacity style={styles.qtyBtn} onPress={() => decrementFromCart(item.id)}>
                  <Ionicons name="remove" size={18} color="#2563EB" />
                </TouchableOpacity>
                <Text style={styles.qtyText}>{item.qty}</Text>
                <TouchableOpacity style={styles.qtyBtn} onPress={() => incrementInCart(item.id)}>
                  <Ionicons name="add" size={18} color="#2563EB" />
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
            <Text style={styles.totalText}>Total</Text>
            <Text style={styles.totalValue}>{formatRupiah(totalHarga)}</Text>
          </View>
          <Text style={styles.label}>Uang Diterima</Text>
          <TextInput
            style={styles.input}
            keyboardType="numeric"
            placeholder="Rp 0"
            placeholderTextColor={colors.muted}
            value={uangBayar}
            onChangeText={setUangBayar}
          />
          <View style={styles.changeBox}>
            <Text style={styles.changeLabel}>Kembalian</Text>
            <Text style={styles.changeValue}>
              {formatRupiah(Math.max((parseInt(uangBayar.replace(/\D/g, ''), 10) || 0) - totalHarga, 0))}
            </Text>
          </View>
          <TouchableOpacity style={styles.payBtn} onPress={handlePayment}>
            <Text style={styles.payBtnText}>Bayar Sekarang</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>

      {/* Modal Struk Berhasil */}
      <Modal animationType="none" transparent={true} visible={modalVisible} onRequestClose={() => {}}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.successIcon}>
              <Ionicons name="checkmark" size={32} color={colors.primary} />
            </View>
            <Text style={styles.modalTitle}>Pembayaran Berhasil!</Text>
            <Text style={styles.modalSubtitle}>Transaksi tersimpan</Text>

            {currentTransaction && (
              <ScrollView style={styles.receiptScroll} showsVerticalScrollIndicator={false}>
                <ReceiptPreview transaction={currentTransaction} storeProfile={storeProfile} />

                <View style={styles.receiptActions}>
                  <TouchableOpacity
                    style={[styles.actionOutline, isPrinting && styles.disabledBtn]}
                    onPress={handlePrintReceipt}
                    disabled={isPrinting}
                  >
                    <Ionicons name="print-outline" size={18} color={colors.primaryDark} />
                    <Text style={styles.actionOutlineText}>{isPrinting ? 'Mencetak...' : 'Cetak'}</Text>
                  </TouchableOpacity>

                  <TouchableOpacity style={styles.actionOutline} onPress={handleShareReceipt}>
                    <Ionicons name="share-social-outline" size={18} color={colors.primaryDark} />
                    <Text style={styles.actionOutlineText}>Bagikan</Text>
                  </TouchableOpacity>
                </View>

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
    backgroundColor: colors.bg,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '900',
    color: colors.text,
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 8,
  },
  listContent: {
    paddingBottom: 8,
  },
  cartItem: {
    backgroundColor: colors.surface,
    marginHorizontal: 14,
    marginBottom: 10,
    borderRadius: 12,
    padding: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: colors.border,
  },
  itemInfo: {
    flex: 1,
    marginRight: 8,
  },
  itemName: {
    fontSize: 13,
    fontWeight: '900',
    color: colors.text,
    marginBottom: 2,
  },
  itemPrice: {
    fontSize: 12,
    color: colors.primary,
    marginBottom: 2,
  },
  itemSubTotal: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.primary,
  },
  qtyControls: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  qtyBtn: {
    width: 30, height: 30, borderRadius: 15,
    backgroundColor: colors.primarySoft,
    justifyContent: 'center', alignItems: 'center', marginHorizontal: 2,
  },
  qtyText: {
    fontSize: 14, fontWeight: '900', color: colors.text,
    minWidth: 26, textAlign: 'center',
  },
  deleteBtn: {
    width: 30, height: 30, borderRadius: 15,
    backgroundColor: '#FFF1F1',
    justifyContent: 'center', alignItems: 'center', marginLeft: 6,
  },
  emptyContainer: { alignItems: 'center', padding: 40 },
  emptyText: { color: '#ccc', fontSize: 16, marginTop: 8 },
  paymentSection: {
    padding: 18, backgroundColor: colors.surface,
    borderTopLeftRadius: 18, borderTopRightRadius: 18,
    borderTopWidth: 1,
    borderColor: colors.border,
  },
  totalRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: 16,
  },
  totalText: { fontSize: 14, color: colors.text, fontWeight: '700' },
  totalValue: { fontSize: 17, fontWeight: '900', color: colors.text },
  label: { fontSize: 12, color: colors.text, marginBottom: 8, fontWeight: '900' },
  input: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 12, fontSize: 16, backgroundColor: colors.surface,
    color: colors.text, marginBottom: 10,
    fontWeight: '800',
  },
  changeBox: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 12,
    marginBottom: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  changeLabel: {
    color: colors.text,
    fontWeight: '800',
  },
  changeValue: {
    color: colors.primary,
    fontWeight: '900',
  },
  payBtn: {
    backgroundColor: colors.primary, padding: 15,
    borderRadius: 8, alignItems: 'center',
  },
  payBtnText: { color: '#fff', fontSize: 17, fontWeight: 'bold' },

  // Modal
  modalOverlay: {
    flex: 1, backgroundColor: colors.bg,
    justifyContent: 'flex-start',
  },
  modalContent: {
    flex: 1,
    backgroundColor: colors.bg,
    padding: 22,
    paddingTop: 64,
  },
  modalHeader: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: 12,
  },
  successIcon: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: colors.primarySoft,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  modalTitle: { fontSize: 18, fontWeight: '900', color: colors.text, textAlign: 'center' },
  modalSubtitle: { fontSize: 13, fontWeight: '700', color: colors.primary, textAlign: 'center', marginTop: 4, marginBottom: 18 },
  receiptScroll: {
    backgroundColor: 'transparent',
  },
  kembalianBox: {
    alignItems: 'center', paddingVertical: 16,
  },
  kembalianLabel: { fontSize: 13, color: '#666', marginTop: 6 },
  kembalianValue: {
    fontSize: 28, fontWeight: 'bold', color: '#4CAF50', marginTop: 2,
  },
  receiptActions: {
    flexDirection: 'row',
    marginTop: 14,
    gap: 10,
  },
  actionOutline: {
    flex: 1,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  actionOutlineText: { color: colors.primaryDark, fontSize: 14, fontWeight: '900', marginLeft: 7 },
  doneBtn: {
    backgroundColor: colors.primary, paddingVertical: 14, borderRadius: 8,
    marginTop: 14, marginBottom: 8, width: '100%', alignItems: 'center',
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
