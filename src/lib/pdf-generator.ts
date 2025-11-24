import jsPDF from 'jspdf';
import { calculateOdometerDiff, calculateRefuelCost } from './calculations';

// 日本語テキストを適切に処理する関数
const safeText = (text: string): string => {
  // 日本語文字をローマ字や英語に変換する簡易マッピング
  const japaneseMap: { [key: string]: string } = {
    トヨタ: 'Toyota',
    アクア: 'Aqua',
    プリウス: 'Prius',
    ヴィッツ: 'Vitz',
    カローラ: 'Corolla',
    ホンダ: 'Honda',
    フィット: 'Fit',
    赤: 'Red',
    青: 'Blue',
    白: 'White',
    黒: 'Black',
    銀: 'Silver',
    灰: 'Gray',
    緑: 'Green',
    黄: 'Yellow',
    店舗: 'Store',
    レンタカー: 'Rent-a-Car',
    太郎: 'Taro',
    花子: 'Hanako',
    田中: 'Tanaka',
    佐藤: 'Sato',
    山田: 'Yamada',
    東京都: 'Tokyo',
    大阪府: 'Osaka',
    神奈川県: 'Kanagawa',
    愛知県: 'Aichi',
  };

  let result = text;

  // 日本語マッピングを適用
  Object.entries(japaneseMap).forEach(([japanese, english]) => {
    result = result.replace(new RegExp(japanese, 'g'), english);
  });

  // 残りの日本語文字を処理
  try {
    // Unicode正規化を適用
    result = result.normalize('NFKC');

    // ASCII以外の文字をASCII近似に変換
    result = result.replace(/[^\x00-\x7F]/g, (char) => {
      // 一般的な日本語文字の近似変換
      const code = char.charCodeAt(0);
      if (code >= 0x3040 && code <= 0x309f) return '[Hiragana]'; // ひらがな
      if (code >= 0x30a0 && code <= 0x30ff) return '[Katakana]'; // カタカナ
      if (code >= 0x4e00 && code <= 0x9faf) return '[Kanji]'; // 漢字
      return '?'; // その他
    });
  } catch (e) {
    console.warn('Text processing error:', e);
  }

  return result;
};

// PDF用の日本語フォント設定
const setupJapaneseFont = (doc: jsPDF) => {
  // 標準フォントを使用（日本語は一部制限あり）
  doc.setFont('helvetica');
};

interface InspectionData {
  type: 'RENTAL' | 'RETURN';
  vehicle: {
    make: string;
    model: string;
    licensePlate: string;
    color: string;
  };
  customer: {
    name: string;
    email?: string;
    phone?: string;
  };
  staff: {
    name: string;
  };
  odometer: number;
  previousOdometer?: number;
  isFuelFull: boolean;
  damages: Array<{
    type: string;
    size: string;
    description: string;
  }>;
  checklist: { [key: string]: boolean };
  signature?: string;
  completedAt: string;
  store: {
    name: string;
    address: string;
    phone: string;
  };
}

export function generateRentalPDF(data: InspectionData): jsPDF {
  const doc = new jsPDF();
  setupJapaneseFont(doc);

  // ヘッダー
  doc.setFontSize(20);
  doc.text('Rental Inspection Report', 20, 30);

  doc.setFontSize(12);
  doc.text(`Date: ${new Date(data.completedAt).toLocaleDateString()}`, 20, 45);
  doc.text(`Document Type: Vehicle Rental Checklist`, 20, 55);

  // 店舗情報
  doc.setFontSize(14);
  doc.text('Store Information', 20, 75);
  doc.setFontSize(10);
  doc.text(`Store Name: ${safeText(data.store.name)}`, 20, 85);
  doc.text(`Address: ${safeText(data.store.address)}`, 20, 95);
  doc.text(`Phone: ${safeText(data.store.phone)}`, 20, 105);

  // 車両情報
  doc.setFontSize(14);
  doc.text('Vehicle Information', 20, 125);
  doc.setFontSize(10);
  doc.text(`Make/Model: ${safeText(data.vehicle.make)} ${safeText(data.vehicle.model)}`, 20, 135);
  doc.text(`License Plate: ${safeText(data.vehicle.licensePlate)}`, 20, 145);
  doc.text(`Color: ${safeText(data.vehicle.color)}`, 20, 155);
  doc.text(`Odometer: ${data.odometer.toLocaleString()} km`, 20, 165);

  // 顧客情報
  doc.setFontSize(14);
  doc.text('Customer Information', 120, 125);
  doc.setFontSize(10);
  doc.text(`Name: ${safeText(data.customer.name)}`, 120, 135);
  if (data.customer.phone) {
    doc.text(`Phone: ${data.customer.phone}`, 120, 145);
  }
  if (data.customer.email) {
    doc.text(`Email: ${data.customer.email}`, 120, 155);
  }
  doc.text(`Staff: ${safeText(data.staff.name)}`, 120, 165);

  // 燃料状態
  doc.setFontSize(14);
  doc.text('Fuel Status', 20, 185);
  doc.setFontSize(10);
  doc.text(`Fuel Level: ${data.isFuelFull ? 'Full Tank' : 'Not Full'}`, 20, 195);

  // 損傷情報
  let yPos = 215;
  doc.setFontSize(14);
  doc.text('Damage Records', 20, yPos);
  yPos += 10;

  if (data.damages.length === 0) {
    doc.setFontSize(10);
    doc.text('No damages recorded', 20, yPos);
  } else {
    data.damages.forEach((damage, index) => {
      doc.setFontSize(10);
      doc.text(
        `${index + 1}. Type: ${safeText(damage.type)}, Size: ${safeText(damage.size)}`,
        20,
        yPos
      );
      yPos += 10;
      doc.text(`   Description: ${safeText(damage.description)}`, 20, yPos);
      yPos += 15;
    });
  }

  // チェックリスト
  yPos += 10;
  doc.setFontSize(14);
  doc.text('Checklist Results', 20, yPos);
  yPos += 10;

  Object.entries(data.checklist).forEach(([item, checked]) => {
    doc.setFontSize(10);
    doc.text(`${checked ? '✓' : '✗'} ${item}`, 20, yPos);
    yPos += 10;
  });

  // 署名欄
  if (yPos > 250) {
    doc.addPage();
    yPos = 30;
  }

  yPos += 20;
  doc.setFontSize(12);
  doc.text('Customer Signature:', 20, yPos);
  doc.line(20, yPos + 15, 100, yPos + 15); // 署名線

  doc.text('Staff Signature:', 120, yPos);
  doc.line(120, yPos + 15, 200, yPos + 15); // 署名線

  return doc;
}

export function generateReturnPDF(data: InspectionData): jsPDF {
  const doc = new jsPDF();
  setupJapaneseFont(doc);

  // ヘッダー
  doc.setFontSize(20);
  doc.text('Return Inspection Report', 20, 30);

  doc.setFontSize(12);
  doc.text(`Date: ${new Date(data.completedAt).toLocaleDateString()}`, 20, 45);
  doc.text(`Document Type: Vehicle Return Checklist`, 20, 55);

  // 店舗情報
  doc.setFontSize(14);
  doc.text('Store Information', 20, 75);
  doc.setFontSize(10);
  doc.text(`Store Name: ${safeText(data.store.name)}`, 20, 85);
  doc.text(`Address: ${safeText(data.store.address)}`, 20, 95);
  doc.text(`Phone: ${safeText(data.store.phone)}`, 20, 105);

  // 車両情報
  doc.setFontSize(14);
  doc.text('Vehicle Information', 20, 125);
  doc.setFontSize(10);
  doc.text(`Make/Model: ${safeText(data.vehicle.make)} ${safeText(data.vehicle.model)}`, 20, 135);
  doc.text(`License Plate: ${safeText(data.vehicle.licensePlate)}`, 20, 145);
  doc.text(`Color: ${safeText(data.vehicle.color)}`, 20, 155);

  // 走行距離情報
  const odometerDiff = data.previousOdometer
    ? calculateOdometerDiff(data.odometer, data.previousOdometer)
    : 0;

  doc.text(
    `Rental Start Odometer: ${data.previousOdometer?.toLocaleString() || 'N/A'} km`,
    20,
    165
  );
  doc.text(`Return Odometer: ${data.odometer.toLocaleString()} km`, 20, 175);
  doc.text(`Distance Driven: ${odometerDiff.toLocaleString()} km`, 20, 185);

  // 顧客情報
  doc.setFontSize(14);
  doc.text('Customer Information', 120, 125);
  doc.setFontSize(10);
  doc.text(`Name: ${safeText(data.customer.name)}`, 120, 135);
  if (data.customer.phone) {
    doc.text(`Phone: ${data.customer.phone}`, 120, 145);
  }
  if (data.customer.email) {
    doc.text(`Email: ${data.customer.email}`, 120, 155);
  }
  doc.text(`Staff: ${safeText(data.staff.name)}`, 120, 165);

  // 燃料状態と料金
  const fuelCost = data.isFuelFull ? 0 : calculateRefuelCost('THREE_QUARTER');

  doc.setFontSize(14);
  doc.text('Fuel & Charges', 20, 205);
  doc.setFontSize(10);
  doc.text(`Fuel Level: ${data.isFuelFull ? 'Full Tank' : 'Refuel Required'}`, 20, 215);
  doc.text(`Fuel Charge: ¥${fuelCost.toLocaleString()}`, 20, 225);

  // 新規損傷情報
  let yPos = 245;
  doc.setFontSize(14);
  doc.text('New Damages Found', 20, yPos);
  yPos += 10;

  if (data.damages.length === 0) {
    doc.setFontSize(10);
    doc.text('No new damages found', 20, yPos);
  } else {
    data.damages.forEach((damage, index) => {
      if (yPos > 270) {
        doc.addPage();
        yPos = 30;
      }
      doc.setFontSize(10);
      doc.text(
        `${index + 1}. Type: ${safeText(damage.type)}, Size: ${safeText(damage.size)}`,
        20,
        yPos
      );
      yPos += 10;
      doc.text(`   Description: ${safeText(damage.description)}`, 20, yPos);
      yPos += 15;
    });
  }

  // 署名欄
  if (yPos > 250) {
    doc.addPage();
    yPos = 30;
  }

  yPos += 20;
  doc.setFontSize(12);
  doc.text('Customer Signature:', 20, yPos);
  doc.line(20, yPos + 15, 100, yPos + 15);

  doc.text('Staff Signature:', 120, yPos);
  doc.line(120, yPos + 15, 200, yPos + 15);

  // 料金サマリー
  yPos += 40;
  doc.setFontSize(14);
  doc.text('Charge Summary', 20, yPos);
  yPos += 15;

  doc.setFontSize(12);
  doc.text(`Fuel Charge: ¥${fuelCost.toLocaleString()}`, 20, yPos);
  yPos += 10;

  if (data.damages.length > 0) {
    const estimatedRepairCost = data.damages.length * 15000; // 簡易見積もり
    doc.text(`Estimated Repair Cost: ¥${estimatedRepairCost.toLocaleString()}`, 20, yPos);
    yPos += 10;
    doc.text(
      `Total Additional Charges: ¥${(fuelCost + estimatedRepairCost).toLocaleString()}`,
      20,
      yPos
    );
  } else {
    doc.text(`Total Additional Charges: ¥${fuelCost.toLocaleString()}`, 20, yPos);
  }

  return doc;
}

export function downloadPDF(doc: jsPDF, filename: string) {
  doc.save(filename);
}

export function getPDFBlob(doc: jsPDF): Blob {
  return doc.output('blob');
}
