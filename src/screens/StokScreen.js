import React, { useCallback, useState } from 'react';
import {
  Alert,
  FlatList,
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
import ProductFormSheet from '../components/ProductFormSheet';
import ScreenHeader from '../components/ScreenHeader';
import EmptyState from '../components/EmptyState';
import { colors } from '../utils/theme';
import {
  addRestockItem,
  completeRestockItem,
  deleteProduct,
  deleteRestockItem,
  getRestockItems,
  loadProducts,
  updateRestockQty,
  upsertProduct,
} from '../utils/storage';
import { getStockStatus, sortProductsByStockPriority } from '../utils/productMeta';

export default function StokScreen() {
  const [products, setProducts] = useState([]);
  const [restockItems, setRestockItems] = useState([]);
  const [activeTab, setActiveTab] = useState('produk');
  const [searchQuery, setSearchQuery] = useState('');
  const [formVisible, setFormVisible] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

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

  const pendingRestockCount = restockItems.filter((item) => Number(item.completed) === 0).length;
  const keyword = searchQuery.trim().toLowerCase();
  const filteredProducts = sortProductsByStockPriority(
    products.filter((product) => product.namaBarang.toLowerCase().includes(keyword))
  );

  const openAddProduct = () => {
    setEditingProduct(null);
    setFormVisible(true);
  };

  const openEditProduct = (product) => {
    setEditingProduct(product);
    setFormVisible(true);
  };

  const closeProductForm = () => {
    setEditingProduct(null);
    setFormVisible(false);
  };

  const handleSaveProduct = async (data) => {
    try {
      await upsertProduct({
        id: editingProduct?.id || Date.now().toString(),
        ...data,
        kategori: editingProduct?.kategori || 'Lainnya',
      });
      closeProductForm();
      await fetchData();
    } catch (error) {
      Alert.alert('Error', 'Gagal menyimpan barang.');
    }
  };

  const handleDeleteProduct = async (product) => {
    try {
      await deleteProduct(product.id);
      closeProductForm();
      await fetchData();
    } catch (error) {
      Alert.alert('Error', 'Gagal menghapus barang.');
    }
  };

  const handleAddRestock = async (product) => {
    const existingPending = restockItems.find(
      (item) => String(item.productId) === String(product.id) && Number(item.completed) === 0
    );

    if (!existingPending) {
      try {
        await addRestockItem(product, 1);
        await fetchData();
      } catch (error) {
        Alert.alert('Error', 'Gagal menambahkan daftar belanja.');
        return;
      }
    }

    setActiveTab('belanja');
  };

  const handleChangeRestockQty = async (item, delta) => {
    if (Number(item.completed) === 1) return;
    const nextQty = Math.max(1, (Number(item.qty) || 1) + delta);

    try {
      await updateRestockQty(item.id, nextQty);
      await fetchData();
    } catch (error) {
      Alert.alert('Error', 'Gagal mengubah jumlah belanja.');
    }
  };

  const handleCompleteRestock = async (item) => {
    try {
      await completeRestockItem(item.id);
      await fetchData();
    } catch (error) {
      Alert.alert('Error', 'Gagal menambahkan stok.');
    }
  };

  const handleDeleteRestock = async (item) => {
    try {
      await deleteRestockItem(item.id);
      await fetchData();
    } catch (error) {
      Alert.alert('Error', 'Gagal menghapus daftar belanja.');
    }
  };

  const renderProduct = ({ item }) => {
    const stockStatus = getStockStatus(item.sisaStok);
    const shouldShowRestockButton = stockStatus.key === 'habis' || stockStatus.key === 'menipis';

    return (
      <ProductCard
        namaBarang={item.namaBarang}
        harga={item.harga}
        sisaStok={item.sisaStok}
        gambar={item.gambar}
        mode="stok"
        showRestockButton={shouldShowRestockButton}
        onPress={() => openEditProduct(item)}
        onRestock={() => handleAddRestock(item)}
      />
    );
  };

  const renderRestockItem = ({ item }) => {
    const isCompleted = Number(item.completed) === 1;

    return (
      <View style={[styles.restockCard, isCompleted && styles.restockCardDone]}>
        <View style={styles.restockInfo}>
          <Text style={[styles.restockName, isCompleted && styles.restockDoneText]} numberOfLines={1}>
            {item.productName}
          </Text>
          {!isCompleted ? (
            <View style={styles.qtyRow}>
              <TouchableOpacity style={styles.qtyButton} onPress={() => handleChangeRestockQty(item, -1)}>
                <Ionicons name="remove" size={13} color={colors.primaryDark} />
              </TouchableOpacity>
              <Text style={styles.qtyText}>{item.qty}</Text>
              <TouchableOpacity style={styles.qtyButton} onPress={() => handleChangeRestockQty(item, 1)}>
                <Ionicons name="add" size={13} color={colors.primaryDark} />
              </TouchableOpacity>
              <Text style={styles.qtyUnit}>pcs</Text>
            </View>
          ) : (
            <Text style={styles.completedText}>Selesai ditambahkan ke stok</Text>
          )}
        </View>

        {!isCompleted ? (
          <View style={styles.restockActions}>
            <TouchableOpacity style={styles.doneButton} onPress={() => handleCompleteRestock(item)}>
              <Ionicons name="checkmark" size={18} color={colors.primaryDark} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.deleteRestockButton} onPress={() => handleDeleteRestock(item)}>
              <Ionicons name="trash-outline" size={18} color={colors.danger} />
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity style={styles.deleteRestockButton} onPress={() => handleDeleteRestock(item)}>
            <Ionicons name="trash-outline" size={18} color={colors.danger} />
          </TouchableOpacity>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScreenHeader
        title="Stok Barang"
        rightAction={
          <TouchableOpacity style={styles.addHeaderButton} onPress={openAddProduct} activeOpacity={0.85}>
            <Ionicons name="add" size={17} color="#fff" />
            <Text style={styles.addHeaderText}>Tambah</Text>
          </TouchableOpacity>
        }
      />

      <View style={styles.segment}>
        <TouchableOpacity
          style={[styles.segmentButton, activeTab === 'produk' && styles.segmentButtonActive]}
          onPress={() => setActiveTab('produk')}
          activeOpacity={0.85}
        >
          <Text style={[styles.segmentText, activeTab === 'produk' && styles.segmentTextActive]}>Produk</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.segmentButton, activeTab === 'belanja' && styles.segmentButtonActive]}
          onPress={() => setActiveTab('belanja')}
          activeOpacity={0.85}
        >
          <Text style={[styles.segmentText, activeTab === 'belanja' && styles.segmentTextActive]}>
            Daftar Belanja{pendingRestockCount > 0 ? ` (${pendingRestockCount})` : ''}
          </Text>
        </TouchableOpacity>
      </View>

      {activeTab === 'produk' ? (
        <View style={styles.searchContainer}>
          <Ionicons name="search-outline" size={18} color={colors.muted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Cari barang..."
            placeholderTextColor={colors.muted}
            value={searchQuery}
            onChangeText={setSearchQuery}
            returnKeyType="search"
          />
          {searchQuery.length > 0 ? (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={20} color={colors.muted} />
            </TouchableOpacity>
          ) : null}
        </View>
      ) : null}

      {activeTab === 'produk' ? (
        <FlatList
          data={filteredProducts}
          keyExtractor={(item) => item.id}
          ListEmptyComponent={
            <EmptyState
              icon="cube-outline"
              title={products.length === 0 ? 'Belum ada barang' : 'Barang tidak ditemukan'}
            />
          }
          renderItem={renderProduct}
          contentContainerStyle={styles.listContainer}
        />
      ) : (
        <FlatList
          data={restockItems}
          keyExtractor={(item) => item.id.toString()}
          ListEmptyComponent={
            <EmptyState
              icon="bag-handle-outline"
              title="Daftar belanja kosong"
            />
          }
          renderItem={renderRestockItem}
          contentContainerStyle={styles.listContainer}
        />
      )}

      <ProductFormSheet
        visible={formVisible}
        product={editingProduct}
        onClose={closeProductForm}
        onSave={handleSaveProduct}
        onDelete={handleDeleteProduct}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  addHeaderButton: {
    backgroundColor: colors.primary,
    borderRadius: 18,
    paddingHorizontal: 12,
    paddingVertical: 7,
    flexDirection: 'row',
    alignItems: 'center',
  },
  addHeaderText: {
    color: '#fff',
    fontWeight: '900',
    fontSize: 12,
    marginLeft: 4,
  },
  segment: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    marginHorizontal: 14,
    marginTop: 8,
    marginBottom: 10,
    overflow: 'hidden',
  },
  segmentButton: {
    flex: 1,
    paddingVertical: 9,
    alignItems: 'center',
  },
  segmentButtonActive: {
    backgroundColor: colors.primary,
  },
  segmentText: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '900',
  },
  segmentTextActive: {
    color: '#fff',
  },
  searchContainer: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    marginHorizontal: 14,
    marginBottom: 10,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    paddingVertical: 10,
    marginHorizontal: 8,
    color: colors.text,
    fontWeight: '700',
  },
  listContainer: {
    paddingBottom: 92,
    paddingTop: 2,
  },
  restockCard: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 12,
    marginHorizontal: 14,
    marginBottom: 9,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
  },
  restockCardDone: {
    opacity: 0.62,
  },
  restockInfo: {
    flex: 1,
    marginRight: 10,
  },
  restockName: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '900',
  },
  restockDoneText: {
    color: colors.muted,
    textDecorationLine: 'line-through',
  },
  qtyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  qtyButton: {
    width: 27,
    height: 27,
    borderRadius: 9,
    backgroundColor: colors.surfaceSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyText: {
    width: 30,
    textAlign: 'center',
    color: colors.text,
    fontSize: 13,
    fontWeight: '900',
  },
  qtyUnit: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '800',
    marginLeft: 7,
  },
  completedText: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '800',
    marginTop: 6,
  },
  restockActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  doneButton: {
    width: 35,
    height: 35,
    borderRadius: 12,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 7,
  },
  deleteRestockButton: {
    width: 35,
    height: 35,
    borderRadius: 12,
    backgroundColor: colors.dangerSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
