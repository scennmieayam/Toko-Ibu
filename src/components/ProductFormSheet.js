import React, { useEffect, useState } from 'react';
import {
  Alert,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../utils/theme';
import PrimaryButton from './PrimaryButton';

export default function ProductFormSheet({ visible, product, onClose, onSave, onDelete }) {
  const [namaBarang, setNamaBarang] = useState('');
  const [hargaBeli, setHargaBeli] = useState('');
  const [hargaJual, setHargaJual] = useState('');
  const [sisaStok, setSisaStok] = useState('');
  const [gambar, setGambar] = useState('');

  useEffect(() => {
    if (!visible) return;
    setNamaBarang(product?.namaBarang || '');
    setHargaBeli(product ? String(product.hargaBeli || 0) : '');
    setHargaJual(product ? String(product.hargaJual || product.harga || 0) : '');
    setSisaStok(product ? String(product.sisaStok || 0) : '');
    setGambar(product?.gambar || '');
  }, [product, visible]);

  const pickImage = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      Alert.alert('Izin Ditolak', 'Aplikasi membutuhkan izin untuk mengakses galeri.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.55,
    });

    if (!result.canceled) setGambar(result.assets[0].uri);
  };

  const takePhoto = async () => {
    const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
    if (!permissionResult.granted) {
      Alert.alert('Izin Ditolak', 'Aplikasi membutuhkan izin untuk mengakses kamera.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.55,
    });

    if (!result.canceled) setGambar(result.assets[0].uri);
  };

  const handleSubmit = () => {
    const parsedHargaBeli = parseInt(hargaBeli, 10);
    const parsedHargaJual = parseInt(hargaJual, 10);
    const parsedStok = parseInt(sisaStok, 10);

    if (!namaBarang.trim() || Number.isNaN(parsedHargaBeli) || Number.isNaN(parsedHargaJual) || Number.isNaN(parsedStok)) {
      Alert.alert('Form Belum Lengkap', 'Nama, harga beli, harga jual, dan stok wajib diisi dengan benar.');
      return;
    }

    onSave({
      namaBarang: namaBarang.trim(),
      hargaBeli: parsedHargaBeli,
      hargaJual: parsedHargaJual,
      harga: parsedHargaJual,
      sisaStok: parsedStok,
      gambar,
    });
  };

  const handleDelete = () => {
    if (!product) return;
    Alert.alert(
      'Hapus Barang',
      `Hapus ${product.namaBarang}?`,
      [
        { text: 'Batal', style: 'cancel' },
        { text: 'Hapus', style: 'destructive', onPress: () => onDelete?.(product) },
      ]
    );
  };

  return (
    <Modal animationType="fade" transparent visible={visible} onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.title}>{product ? 'Edit Barang' : 'Tambah Barang'}</Text>
            <TouchableOpacity style={styles.closeButton} onPress={onClose}>
              <Ionicons name="close" size={20} color={colors.text} />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            <TouchableOpacity style={styles.photoBox} onPress={pickImage} activeOpacity={0.86}>
              {gambar ? (
                <Image source={{ uri: gambar }} style={styles.photo} />
              ) : (
                <View style={styles.photoEmpty}>
                  <Ionicons name="camera-outline" size={25} color={colors.primary} />
                  <Text style={styles.photoText}>Pilih Foto</Text>
                </View>
              )}
            </TouchableOpacity>

            <View style={styles.photoActions}>
              <PrimaryButton title="Galeri" icon="images-outline" variant="ghost" onPress={pickImage} style={styles.photoAction} />
              <PrimaryButton title="Kamera" icon="camera-outline" variant="ghost" onPress={takePhoto} style={styles.photoAction} />
            </View>

            <Text style={styles.label}>Nama Barang</Text>
            <TextInput
              style={styles.input}
              placeholder="Contoh: Beras 5kg"
              placeholderTextColor={colors.muted}
              value={namaBarang}
              onChangeText={setNamaBarang}
            />

            <View style={styles.row}>
              <View style={styles.half}>
                <Text style={styles.label}>Harga Beli</Text>
                <TextInput
                  style={styles.input}
                  placeholder="0"
                  placeholderTextColor={colors.muted}
                  keyboardType="numeric"
                  value={hargaBeli}
                  onChangeText={(text) => setHargaBeli(text.replace(/\D/g, ''))}
                />
              </View>
              <View style={styles.half}>
                <Text style={styles.label}>Harga Jual</Text>
                <TextInput
                  style={styles.input}
                  placeholder="0"
                  placeholderTextColor={colors.muted}
                  keyboardType="numeric"
                  value={hargaJual}
                  onChangeText={(text) => setHargaJual(text.replace(/\D/g, ''))}
                />
              </View>
            </View>

            <Text style={styles.label}>Sisa Stok</Text>
            <TextInput
              style={styles.input}
              placeholder="0"
              placeholderTextColor={colors.muted}
              keyboardType="numeric"
              value={sisaStok}
              onChangeText={(text) => setSisaStok(text.replace(/\D/g, ''))}
            />

            <PrimaryButton
              title={product ? 'Simpan Perubahan' : 'Simpan Barang'}
              icon="save-outline"
              onPress={handleSubmit}
              style={styles.saveButton}
            />

            {product ? (
              <TouchableOpacity style={styles.deleteButton} onPress={handleDelete} activeOpacity={0.85}>
                <Ionicons name="trash-outline" size={18} color={colors.danger} />
                <Text style={styles.deleteText}>Hapus Barang</Text>
              </TouchableOpacity>
            ) : null}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.42)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  sheet: {
    width: '100%',
    maxHeight: '90%',
    backgroundColor: colors.bg,
    borderRadius: 24,
    paddingHorizontal: 18,
    paddingBottom: 22,
    paddingTop: 18,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  title: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '900',
  },
  closeButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoBox: {
    width: 94,
    height: 94,
    borderRadius: 18,
    overflow: 'hidden',
    alignSelf: 'center',
    backgroundColor: colors.surfaceSoft,
    borderWidth: 1,
    borderColor: colors.primaryBorder,
    marginVertical: 10,
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  photoEmpty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoText: {
    color: colors.primary,
    fontSize: 10,
    fontWeight: '900',
    marginTop: 5,
  },
  photoActions: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  photoAction: {
    flex: 1,
  },
  label: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '900',
    marginBottom: 7,
  },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    color: colors.text,
    fontSize: 14,
    fontWeight: '700',
    padding: 12,
    marginBottom: 13,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  half: {
    flex: 1,
  },
  saveButton: {
    marginTop: 3,
  },
  deleteButton: {
    minHeight: 44,
    marginTop: 10,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    backgroundColor: colors.dangerSoft,
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 12,
  },
  deleteText: {
    color: colors.danger,
    fontWeight: '900',
    marginLeft: 6,
  },
});
