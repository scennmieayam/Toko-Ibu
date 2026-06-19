export const RECEIPT_WIDTH = 32;

export const DEFAULT_RECEIPT_PROFILE = {
  name: 'TOKO IBU',
  businessType: 'GROSIR SEMBAKO DAN BERAS',
  address: 'Perumahan Permata Candi Permai - Kota Wongsorejo',
};

const pad = (value) => value.toString().padStart(2, '0');

export const formatReceiptDate = (isoString) => {
  const date = new Date(isoString);
  const day = pad(date.getDate());
  const month = pad(date.getMonth() + 1);
  const year = date.getFullYear();
  const hour = pad(date.getHours());
  const minute = pad(date.getMinutes());
  const second = pad(date.getSeconds());

  return `${day}.${month}.${year}-${hour}:${minute}:${second}`;
};

export const formatReceiptNumber = (transactionId) => {
  const id = transactionId ? transactionId.toString() : Date.now().toString();
  return id.slice(-6);
};

export const formatReceiptCurrency = (amount) => {
  const value = Number(amount) || 0;
  return `Rp. ${value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;
};

const centerText = (text, width = RECEIPT_WIDTH) => {
  if (text.length >= width) return text;
  const left = Math.floor((width - text.length) / 2);
  return `${' '.repeat(left)}${text}`;
};

const twoColumns = (leftText, rightText, width = RECEIPT_WIDTH) => {
  const left = leftText.toString();
  const right = rightText.toString();
  const gap = Math.max(width - left.length - right.length, 1);
  return `${left}${' '.repeat(gap)}${right}`;
};

const wrapText = (text, width = RECEIPT_WIDTH) => {
  const words = text.split(' ');
  const lines = [];
  let currentLine = '';

  words.forEach((word) => {
    const nextLine = currentLine ? `${currentLine} ${word}` : word;

    if (nextLine.length <= width) {
      currentLine = nextLine;
    } else {
      if (currentLine) lines.push(currentLine);
      currentLine = word;
    }
  });

  if (currentLine) lines.push(currentLine);
  return lines;
};

const normalizeStoreProfile = (storeProfile = {}) => ({
  name: storeProfile.name?.trim() || DEFAULT_RECEIPT_PROFILE.name,
  businessType: storeProfile.businessType?.trim() || DEFAULT_RECEIPT_PROFILE.businessType,
  address: storeProfile.address?.trim() || DEFAULT_RECEIPT_PROFILE.address,
});

export const buildReceiptLines = (transaction, storeProfile) => {
  const profile = normalizeStoreProfile(storeProfile);
  const line = '-'.repeat(RECEIPT_WIDTH);
  const doubleLine = '='.repeat(RECEIPT_WIDTH);
  const lines = [
    centerText(profile.name.toUpperCase()),
    centerText(profile.businessType.toUpperCase()),
    centerText(profile.address),
    doubleLine,
    `No. Struk : ${formatReceiptNumber(transaction.id)}`,
    formatReceiptDate(transaction.date).padStart(RECEIPT_WIDTH, ' '),
    line,
  ];

  transaction.items.forEach((item) => {
    wrapText(item.namaBarang, RECEIPT_WIDTH).forEach((nameLine) => lines.push(nameLine));
    lines.push(
      twoColumns(
        `${item.qty} x ${formatReceiptCurrency(item.harga).replace('Rp. ', '')}`,
        formatReceiptCurrency(item.qty * item.harga)
      )
    );
  });

  lines.push(doubleLine);
  lines.push(twoColumns('Subtotal', formatReceiptCurrency(transaction.totalHarga)));
  lines.push(twoColumns('Bayar', formatReceiptCurrency(transaction.uangBayar)));
  lines.push(twoColumns('Kembali', formatReceiptCurrency(transaction.kembalian)));
  lines.push('');
  lines.push(centerText('TERIMA KASIH'));
  lines.push(centerText(`TELAH BELANJA DI ${profile.name.toUpperCase()}`));

  return lines;
};

export const buildReceiptText = (transaction, storeProfile) => {
  return `${buildReceiptLines(transaction, storeProfile).join('\n')}\n\n\n`;
};
