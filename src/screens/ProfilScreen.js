import React, { useCallback, useState } from 'react';
import {
  Alert,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import ScreenHeader from '../components/ScreenHeader';
import { getStoreProfile, saveStoreProfile } from '../utils/storage';

export default function ProfilScreen({ navigation }) {
  const [name, setName] = useState('');
  const [businessType, setBusinessType] = useState('');
  const [address, setAddress] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const loadProfile = async () => {
    try {
      const profile = await getStoreProfile();
      setName(profile.name);
      setBusinessType(profile.businessType);
      setAddress(profile.address);
    } catch (error) {
      Alert.alert('Error', 'Gagal mengambil profil UMKM.');
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadProfile();
    }, [])
  );

  const handleSave = async () => {
    if (!name.trim() || !businessType.trim() || !address.trim()) {
      Alert.alert('Form Belum Lengkap', 'Nama UMKM, jenis usaha, dan alamat wajib diisi.');
      return;
    }

    setIsSaving(true);
    try {
      await saveStoreProfile({ name, businessType, address });
      Alert.alert('Sukses', 'Profil UMKM berhasil disimpan.');
    } catch (error) {
      Alert.alert('Error', 'Gagal menyimpan profil UMKM.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScreenHeader
        title="Profil"
        subtitle={name ? `Identitas ${name}` : 'Identitas UMKM'}
        onBack={() => navigation.goBack()}
      />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.summaryCard}>
          <View style={styles.storeIcon}>
            <Ionicons name="storefront-outline" size={28} color="#2563EB" />
          </View>
          <View style={styles.summaryInfo}>
            <Text style={styles.storeName} numberOfLines={1}>{name || 'Nama UMKM'}</Text>
            <Text style={styles.storeType} numberOfLines={1}>{businessType || 'Jenis usaha'}</Text>
          </View>
        </View>

        <View style={styles.formCard}>
          <Text style={styles.label}>Nama UMKM</Text>
          <TextInput
            style={styles.input}
            placeholder="Contoh: TOKO IBU"
            placeholderTextColor="#999"
            value={name}
            onChangeText={setName}
          />

          <Text style={styles.label}>Jenis Usaha</Text>
          <TextInput
            style={styles.input}
            placeholder="Contoh: GROSIR SEMBAKO DAN BERAS"
            placeholderTextColor="#999"
            value={businessType}
            onChangeText={setBusinessType}
          />

          <Text style={styles.label}>Alamat Singkat</Text>
          <TextInput
            style={[styles.input, styles.addressInput]}
            placeholder="Contoh: Jl. Raya Banyuwangi"
            placeholderTextColor="#999"
            value={address}
            onChangeText={setAddress}
            multiline
            textAlignVertical="top"
          />

          <TouchableOpacity
            style={[styles.saveButton, isSaving && styles.disabledButton]}
            onPress={handleSave}
            disabled={isSaving}
          >
            <Ionicons name="save-outline" size={20} color="#fff" />
            <Text style={styles.saveButtonText}>{isSaving ? 'Menyimpan...' : 'Simpan Profil'}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.noteCard}>
          <Text style={styles.noteTitle}>Dipakai di Struk</Text>
          <Text style={styles.noteText}>
            Nama UMKM, jenis usaha, dan alamat akan tampil di preview struk, cetak struk, dan bagikan struk.
          </Text>
        </View>

        <View style={styles.credit}>
          <Text style={styles.creditLabel}>Pembuat Aplikasi</Text>
          <Text style={styles.creditName}>Scendy_STIKOM PGRI Banyuwangi</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F9FC',
  },
  content: {
    padding: 16,
    paddingBottom: 28,
  },
  summaryCard: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    borderWidth: 1,
    borderColor: '#f0f0f0',
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  storeIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  summaryInfo: {
    flex: 1,
  },
  storeName: {
    fontSize: 18,
    fontWeight: '800',
    color: '#111827',
  },
  storeType: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 3,
  },
  formCard: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    borderWidth: 1,
    borderColor: '#f0f0f0',
  },
  label: {
    fontSize: 14,
    color: '#333',
    marginBottom: 8,
    fontWeight: '700',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#fafafa',
    color: '#000',
    marginBottom: 16,
  },
  addressInput: {
    minHeight: 86,
  },
  saveButton: {
    backgroundColor: '#2563EB',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  disabledButton: {
    opacity: 0.65,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  noteCard: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    borderRadius: 8,
    padding: 14,
    marginTop: 12,
  },
  noteTitle: {
    color: '#1D4ED8',
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 4,
  },
  noteText: {
    color: '#1E40AF',
    fontSize: 13,
    lineHeight: 19,
  },
  credit: {
    alignItems: 'center',
    marginTop: 22,
  },
  creditLabel: {
    color: '#9CA3AF',
    fontSize: 12,
  },
  creditName: {
    color: '#6B7280',
    fontSize: 13,
    fontWeight: '700',
    marginTop: 3,
  },
});
