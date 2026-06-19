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
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import ProductCard from '../components/ProductCard';
import ScreenHeader from '../components/ScreenHeader';
import ProfileHeaderButton from '../components/ProfileHeaderButton';
import {
  addRestockItem,
  completeRestockItem,
  deleteRestockItem,
  getRestockItems,
  loadProducts,
  updateRestockQty,
} from '../utils/storage';
import { getStockStatus, sortProductsByStockPriority } from '../utils/productMeta';

export default function StokScreen({ navigation }) {
  const [products, setProducts] = useState([]);
  const [restockItems, setRestockItems] = useState([]);
  const [activeTab, setActiveTab] = useState('barang');
  const [qtyModalVisible, setQtyModalVisible] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedRestock, setSelectedRestock] = useState(null);
  const [qtyInput, setQtyInput] = useState('1');
  const [searchQuery, setSearchQuery] = useState('');

  const fetchData = async () => {
    const [productData, restockData] = await Promise.all([
      loadProducts(),
      getRestockItems(),
    ]);
    setProducts(productData);
    setRestockItems(restockData);
  };

  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [])
  );

  const keyword = searchQuery.trim().toLowerCase();
  const filteredProducts = sortProductsByStockPriority(
    products.filter((product) => product.namaBarang.toLowerCase().includes(keyword))
  );
  const filteredRestockItems = restockItems.filter((item) =>
    item.productName.toLowerCase().includes(keyword)
  );

  const openAddRestockModal = (product) => {
    setSelectedProduct(product);
    setSelectedRestock(null);
    setQtyInput('1');
    setQtyModalVisible(true);
  };

  const openEditRestockModal = (item) => {
    setSelectedProduct(null);
    setSelectedRestock(item);
    setQtyInput(String(item.qty || 1));
    setQtyModalVisible(true);
  };

  const closeQtyModal = () => {
    setSelectedProduct(null);
    setSelectedRestock(null);
    setQtyInput('1');
    setQtyModalVisible(false);
  };

  const handleSaveQty = async () => {
    const qty = parseInt(qtyInput, 10);
    if (Number.isNaN(qty) || qty <= 0) {
      Alert.alert('Jumlah Tidak Valid', 'Masukkan jumlah beli minimal 1.');
      return;
    }

    try {
      if (selectedRestock) {
        await updateRestockQty(selectedRestock.id, qty);
      } else if (selectedProduct) {
        await addRestockItem(selectedProduct, qty);
        setActiveTab('belanja');
      }
      closeQtyModal();
      await fetchData();
    } catch (error) {
      Alert.alert('Error', 'Gagal menyimpan daftar belanja.');
    }
  };

  const handleCompleteRestock = (item) => {
    Alert.alert(
      'Belanja Selesai',
      `Tambahkan ${item.qty} stok ke ${item.productName}?`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Tambahkan',
          onPress: async () => {
            try {
              await completeRestockItem(item.id);
              await fetchData();
            } catch (error) {
              Alert.alert('Error', 'Gagal menambahkan stok.');
            }
          },
        },
      ]
    );
  };

  const handleDeleteRestock = (item) => {
    Alert.alert(
      'Hapus Belanja',
      `Hapus ${item.productName} dari daftar belanja?`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteRestockItem(item.id);
              await fetchData();
            } catch (error) {
              Alert.alert('Error', 'Gagal menghapus daftar belanja.');
            }
          },
        },
      ]
    );
  };

  const renderProduct = ({ item }) => {
    const stockStatus = getStockStatus(item.sisaStok);
    const shouldShowRestockButton = stockStatus.key === 'habis' || stockStatus.key === 'menipis';

    return (
      <View style={styles.productWrapper}>
        <ProductCard
          namaBarang={item.namaBarang}
          harga={item.harga}
          sisaStok={item.sisaStok}
          kategori={item.kategori}
          gambar={item.gambar}
          mode="stok"
          onPress={() => navigation.navigate('FormProduk', { productToEdit: item })}
        />
        {shouldShowRestockButton ? (
          <TouchableOpacity
            style={styles.restockButton}
            onPress={() => openAddRestockModal(item)}
            activeOpacity={0.85}
          >
            <Ionicons name="bag-add-outline" size={17} color="#2563EB" />
            <Text style={styles.restockButtonText}>Tambah Belanja</Text>
          </TouchableOpacity>
        ) : null}
      </View>
    );
  };

  const renderRestockItem = ({ item }) => {
    const isCompleted = Number(item.completed) === 1;

    return (
      <View style={[styles.restockCard, isCompleted && styles.restockCardDone]}>
        <TouchableOpacity
          style={styles.restockInfo}
          onPress={() => !isCompleted && handleCompleteRestock(item)}
          activeOpacity={0.8}
        >
          <Ionicons
            name={isCompleted ? 'checkmark-circle' : 'ellipse-outline'}
            size={28}
            color={isCompleted ? '#15803D' : '#2563EB'}
          />
          <View style={styles.restockTextBlock}>
            <Text style={[styles.restockName, isCompleted && styles.restockDoneText]} numberOfLines={1}>
              {item.productName}
            </Text>
            <Text style={styles.restockMeta}>
              Beli {item.qty} item{item.sisaStok !== null && item.sisaStok !== undefined ? ` - Stok sekarang ${item.sisaStok}` : ''}
            </Text>
          </View>
        </TouchableOpacity>

        <View style={styles.restockActions}>
          {!isCompleted ? (
            <TouchableOpacity style={styles.iconButton} onPress={() => openEditRestockModal(item)}>
              <Ionicons name="create-outline" size={20} color="#2563EB" />
            </TouchableOpacity>
          ) : null}
          <TouchableOpacity style={styles.iconButton} onPress={() => handleDeleteRestock(item)}>
            <Ionicons name="trash-outline" size={20} color="#EF4444" />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScreenHeader
        title="Stok"
        subtitle="Pantau stok dan daftar belanja restock"
        rightAction={<ProfileHeaderButton navigation={navigation} />}
      />

      <View style={styles.segment}>
        <TouchableOpacity
          style={[styles.segmentButton, activeTab === 'barang' && styles.segmentButtonActive]}
          onPress={() => setActiveTab('barang')}
          activeOpacity={0.85}
        >
          <Text style={[styles.segmentText, activeTab === 'barang' && styles.segmentTextActive]}>Barang</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.segmentButton, activeTab === 'belanja' && styles.segmentButtonActive]}
          onPress={() => setActiveTab('belanja')}
          activeOpacity={0.85}
        >
          <Text style={[styles.segmentText, activeTab === 'belanja' && styles.segmentTextActive]}>
            Belanja ({restockItems.filter((item) => Number(item.completed) === 0).length})
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.searchContainer}>
        <Ionicons name="search-outline" size={19} color="#777" />
        <TextInput
          style={styles.searchInput}
          placeholder={activeTab === 'barang' ? 'Cari nama barang...' : 'Cari daftar belanja...'}
          placeholderTextColor="#999"
          value={searchQuery}
          onChangeText={setSearchQuery}
          returnKeyType="search"
        />
        {searchQuery.length > 0 ? (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={20} color="#999" />
          </TouchableOpacity>
        ) : null}
      </View>

      {activeTab === 'barang' ? (
        <>
          <FlatList
            data={filteredProducts}
            keyExtractor={(item) => item.id}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Ionicons name="cube-outline" size={56} color="#ccc" />
                <Text style={styles.emptyText}>
                  {products.length === 0 ? 'Belum ada barang' : 'Barang tidak ditemukan'}
                </Text>
              </View>
            }
            renderItem={renderProduct}
            contentContainerStyle={styles.listContainer}
          />

          <TouchableOpacity
            style={styles.fab}
            onPress={() => navigation.navigate('FormProduk')}
            activeOpacity={0.85}
          >
            <Ionicons name="add" size={32} color="#fff" />
          </TouchableOpacity>
        </>
      ) : (
        <FlatList
          data={filteredRestockItems}
          keyExtractor={(item) => item.id.toString()}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="bag-handle-outline" size={56} color="#ccc" />
              <Text style={styles.emptyText}>
                {restockItems.length === 0 ? 'Belum ada daftar belanja' : 'Daftar belanja tidak ditemukan'}
              </Text>
            </View>
          }
          renderItem={renderRestockItem}
          contentContainerStyle={styles.listContainer}
        />
      )}

      <Modal
        animationType="none"
        transparent={true}
        visible={qtyModalVisible}
        onRequestClose={closeQtyModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {selectedRestock ? 'Edit Jumlah Belanja' : 'Tambah ke Daftar Belanja'}
            </Text>
            <Text style={styles.modalSubtitle}>
              {selectedRestock?.productName || selectedProduct?.namaBarang || 'Produk'}
            </Text>
            <TextInput
              style={styles.qtyInput}
              keyboardType="numeric"
              value={qtyInput}
              onChangeText={setQtyInput}
              placeholder="Jumlah beli"
              placeholderTextColor="#999"
              autoFocus
            />
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.cancelButton} onPress={closeQtyModal}>
                <Text style={styles.cancelButtonText}>Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveButton} onPress={handleSaveQty}>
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
  segment: {
    flexDirection: 'row',
    backgroundColor: '#EAF1FF',
    borderRadius: 8,
    padding: 4,
    marginHorizontal: 16,
    marginBottom: 8,
  },
  searchContainer: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginBottom: 8,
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
    color: '#111827',
  },
  segmentButton: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 6,
    alignItems: 'center',
  },
  segmentButtonActive: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  segmentText: {
    color: '#64748B',
    fontSize: 14,
    fontWeight: '800',
  },
  segmentTextActive: {
    color: '#2563EB',
  },
  listContainer: {
    paddingBottom: 90,
    paddingTop: 2,
  },
  productWrapper: {
    marginBottom: 1,
  },
  restockButton: {
    alignSelf: 'flex-start',
    marginLeft: 96,
    marginTop: -2,
    marginBottom: 8,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 7,
    flexDirection: 'row',
    alignItems: 'center',
  },
  restockButtonText: {
    color: '#2563EB',
    fontSize: 12,
    fontWeight: '800',
    marginLeft: 5,
  },
  restockCard: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 13,
    marginHorizontal: 16,
    marginBottom: 9,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  restockCardDone: {
    opacity: 0.75,
    backgroundColor: '#F8FAFC',
  },
  restockInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 8,
  },
  restockTextBlock: {
    flex: 1,
    marginLeft: 10,
  },
  restockName: {
    color: '#111827',
    fontSize: 15,
    fontWeight: '800',
  },
  restockDoneText: {
    color: '#9CA3AF',
    textDecorationLine: 'line-through',
  },
  restockMeta: {
    color: '#6B7280',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 3,
  },
  restockActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 2,
  },
  emptyContainer: {
    alignItems: 'center',
    padding: 40,
    marginTop: 30,
  },
  emptyText: {
    color: '#999',
    fontSize: 16,
    marginTop: 10,
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#2563EB',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    width: '100%',
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 18,
  },
  modalTitle: {
    color: '#111827',
    fontSize: 19,
    fontWeight: '800',
  },
  modalSubtitle: {
    color: '#6B7280',
    fontSize: 14,
    marginTop: 4,
    marginBottom: 14,
  },
  qtyInput: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    padding: 12,
    fontSize: 17,
    backgroundColor: '#F9FAFB',
    color: '#000',
    marginBottom: 16,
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
    color: '#6B7280',
    fontWeight: '800',
  },
  saveButton: {
    backgroundColor: '#2563EB',
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 8,
  },
  saveButtonText: {
    color: '#fff',
    fontWeight: '800',
  },
});
