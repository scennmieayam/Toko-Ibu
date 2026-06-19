import { PermissionsAndroid, Platform } from 'react-native';
import { buildReceiptText } from './receipt';

const loadBlePrinter = () => {
  try {
    const printerModule = require('react-native-thermal-receipt-printer-image-qr');
    return printerModule.BLEPrinter;
  } catch (error) {
    throw new Error('Library printer belum tersedia. Jalankan aplikasi dari APK/development build, bukan Expo Go.');
  }
};

const requestAndroidBluetoothPermissions = async () => {
  if (Platform.OS !== 'android') {
    throw new Error('Cetak Bluetooth thermal saat ini hanya disiapkan untuk Android.');
  }

  const permissions = [PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION];
  
  // Android 12 (API 31) ke atas membutuhkan izin spesifik Bluetooth
  if (Platform.Version >= 31) {
    permissions.push(
      PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
      PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT
    );
  }

  if (permissions.length === 0) return true;

  const result = await PermissionsAndroid.requestMultiple(permissions);
  return permissions.every(
    (permission) => result[permission] === PermissionsAndroid.RESULTS.GRANTED
  );
};

export const getBluetoothPrinters = async () => {
  const granted = await requestAndroidBluetoothPermissions();
  if (!granted) {
    throw new Error('Izin Bluetooth ditolak. Aktifkan izin Bluetooth untuk mencetak struk.');
  }

  const BLEPrinter = loadBlePrinter();
  await BLEPrinter.init();
  const devices = await BLEPrinter.getDeviceList();

  return Array.isArray(devices) ? devices : [];
};

export const printReceiptToBluetooth = async (transaction, printer, storeProfile) => {
  if (!printer?.inner_mac_address) {
    throw new Error('Printer belum dipilih.');
  }

  const granted = await requestAndroidBluetoothPermissions();
  if (!granted) {
    throw new Error('Izin Bluetooth ditolak. Aktifkan izin Bluetooth untuk mencetak struk.');
  }

  const BLEPrinter = loadBlePrinter();
  await BLEPrinter.init();
  await BLEPrinter.connectPrinter(printer.inner_mac_address);
  BLEPrinter.printBill(buildReceiptText(transaction, storeProfile), {
    beep: false,
    cut: true,
    tailingLine: true,
    encoding: 'UTF8',
  });
};
