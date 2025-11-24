import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Start seeding...');

  // 既存データをクリア
  await prisma.damagePhoto.deleteMany();
  await prisma.vehiclePhoto.deleteMany();
  await prisma.damage.deleteMany();
  await prisma.inspection.deleteMany();
  await prisma.checklistItem.deleteMany();
  await prisma.vehicle.deleteMany();
  await prisma.store.deleteMany();

  // パスワードのハッシュ化
  const hashedPassword1 = await bcrypt.hash('password123', 12);
  const hashedPassword2 = await bcrypt.hash('password456', 12);
  const hashedPassword3 = await bcrypt.hash('password789', 12);

  // 店舗データの作成
  const store1 = await prisma.store.create({
    data: {
      name: '東京本店',
      postalCode: '100-0001',
      address: '東京都千代田区千代田1-1',
      phone: '03-1234-5678',
      email: 'tokyo@rental.com',
      password: hashedPassword1,
      businessHours: '9:00-18:00',
      closedDays: '年中無休',
      isActive: true,
    },
  });

  const store2 = await prisma.store.create({
    data: {
      name: '渋谷支店',
      postalCode: '150-0041',
      address: '東京都渋谷区神宮前1-2-3',
      phone: '03-9876-5432',
      email: 'shibuya@rental.com',
      password: hashedPassword2,
      businessHours: '8:00-20:00',
      closedDays: '火曜日',
      isActive: true,
    },
  });

  const store3 = await prisma.store.create({
    data: {
      name: '横浜店',
      postalCode: '220-0012',
      address: '神奈川県横浜市西区みなとみらい2-3-4',
      phone: '045-1122-3344',
      email: 'yokohama@rental.com',
      password: hashedPassword3,
      businessHours: '9:00-19:00',
      closedDays: '水曜日',
      isActive: true,
    },
  });

  console.log('Created stores:', { store1, store2, store3 });

  // より多様な車両データの作成
  const vehicles = await Promise.all([
    // 東京本店の車両 (15台)
    prisma.vehicle.create({
      data: {
        storeId: store1.id,
        nickname: 'プリウス1号',
        make: 'トヨタ',
        model: 'プリウス',
        licensePlate: '品川123あ4567',
        color: '白',
        year: 2023,
        fuelType: 'HYBRID',
        transmission: 'AT',
        inspectionDate: new Date('2024-12-31'),
        insuranceDate: new Date('2024-12-31'),
        initialOdometer: 0,
        currentOdometer: 15000,
        status: 'AVAILABLE',
      },
    }),

    prisma.vehicle.create({
      data: {
        storeId: store1.id,
        nickname: 'プリウス2号',
        make: 'トヨタ',
        model: 'プリウス',
        licensePlate: '品川124あ5678',
        color: 'シルバー',
        year: 2023,
        fuelType: 'HYBRID',
        transmission: 'AT',
        inspectionDate: new Date('2024-12-31'),
        insuranceDate: new Date('2024-12-31'),
        initialOdometer: 0,
        currentOdometer: 12000,
        status: 'AVAILABLE',
      },
    }),

    prisma.vehicle.create({
      data: {
        storeId: store1.id,
        nickname: 'アクア青',
        make: 'トヨタ',
        model: 'アクア',
        licensePlate: '品川456あ7890',
        color: '青',
        year: 2022,
        fuelType: 'HYBRID',
        transmission: 'AT',
        inspectionDate: new Date('2024-11-30'),
        insuranceDate: new Date('2024-11-30'),
        initialOdometer: 0,
        currentOdometer: 25000,
        status: 'RENTED',
      },
    }),

    prisma.vehicle.create({
      data: {
        storeId: store1.id,
        nickname: 'アクア緑',
        make: 'トヨタ',
        model: 'アクア',
        licensePlate: '品川567あ8901',
        color: '緑',
        year: 2022,
        fuelType: 'HYBRID',
        transmission: 'AT',
        inspectionDate: new Date('2024-11-30'),
        insuranceDate: new Date('2024-11-30'),
        initialOdometer: 0,
        currentOdometer: 18500,
        status: 'AVAILABLE',
      },
    }),

    prisma.vehicle.create({
      data: {
        storeId: store1.id,
        nickname: 'カローラ赤',
        make: 'トヨタ',
        model: 'カローラ',
        licensePlate: '品川678あ9012',
        color: '赤',
        year: 2021,
        fuelType: 'GASOLINE',
        transmission: 'AT',
        inspectionDate: new Date('2024-10-31'),
        insuranceDate: new Date('2024-10-31'),
        initialOdometer: 0,
        currentOdometer: 35000,
        status: 'AVAILABLE',
      },
    }),

    prisma.vehicle.create({
      data: {
        storeId: store1.id,
        nickname: 'フィット赤',
        make: 'ホンダ',
        model: 'フィット',
        licensePlate: '品川789あ1234',
        color: '赤',
        year: 2021,
        fuelType: 'GASOLINE',
        transmission: 'AT',
        inspectionDate: new Date('2024-10-31'),
        insuranceDate: new Date('2024-10-31'),
        initialOdometer: 0,
        currentOdometer: 35000,
        status: 'MAINTENANCE',
      },
    }),

    prisma.vehicle.create({
      data: {
        storeId: store1.id,
        nickname: 'フィット白',
        make: 'ホンダ',
        model: 'フィット',
        licensePlate: '品川890あ2345',
        color: '白',
        year: 2022,
        fuelType: 'GASOLINE',
        transmission: 'AT',
        inspectionDate: new Date('2024-12-15'),
        insuranceDate: new Date('2024-12-15'),
        initialOdometer: 0,
        currentOdometer: 22000,
        status: 'AVAILABLE',
      },
    }),

    prisma.vehicle.create({
      data: {
        storeId: store1.id,
        nickname: 'ヴェゼル黒',
        make: 'ホンダ',
        model: 'ヴェゼル',
        licensePlate: '品川901あ3456',
        color: '黒',
        year: 2023,
        fuelType: 'HYBRID',
        transmission: 'AT',
        inspectionDate: new Date('2024-12-31'),
        insuranceDate: new Date('2024-12-31'),
        initialOdometer: 0,
        currentOdometer: 8000,
        status: 'AVAILABLE',
      },
    }),

    prisma.vehicle.create({
      data: {
        storeId: store1.id,
        nickname: 'ノート青',
        make: '日産',
        model: 'ノート',
        licensePlate: '品川012あ4567',
        color: '青',
        year: 2022,
        fuelType: 'GASOLINE',
        transmission: 'AT',
        inspectionDate: new Date('2024-11-15'),
        insuranceDate: new Date('2024-11-15'),
        initialOdometer: 0,
        currentOdometer: 28000,
        status: 'AVAILABLE',
      },
    }),

    prisma.vehicle.create({
      data: {
        storeId: store1.id,
        nickname: 'セレナ白',
        make: '日産',
        model: 'セレナ',
        licensePlate: '品川134あ5678',
        color: '白',
        year: 2021,
        fuelType: 'GASOLINE',
        transmission: 'AT',
        inspectionDate: new Date('2024-10-20'),
        insuranceDate: new Date('2024-10-20'),
        initialOdometer: 0,
        currentOdometer: 42000,
        status: 'RENTED',
      },
    }),

    prisma.vehicle.create({
      data: {
        storeId: store1.id,
        nickname: 'デミオ黄',
        make: 'マツダ',
        model: 'デミオ',
        licensePlate: '品川234あ6789',
        color: '黄',
        year: 2020,
        fuelType: 'GASOLINE',
        transmission: 'MT',
        inspectionDate: new Date('2024-09-30'),
        insuranceDate: new Date('2024-09-30'),
        initialOdometer: 0,
        currentOdometer: 38000,
        status: 'AVAILABLE',
      },
    }),

    prisma.vehicle.create({
      data: {
        storeId: store1.id,
        nickname: 'CX-5 灰',
        make: 'マツダ',
        model: 'CX-5',
        licensePlate: '品川345あ7890',
        color: 'グレー',
        year: 2022,
        fuelType: 'GASOLINE',
        transmission: 'AT',
        inspectionDate: new Date('2024-11-30'),
        insuranceDate: new Date('2024-11-30'),
        initialOdometer: 0,
        currentOdometer: 20000,
        status: 'AVAILABLE',
      },
    }),

    prisma.vehicle.create({
      data: {
        storeId: store1.id,
        nickname: 'ヤリス緑',
        make: 'トヨタ',
        model: 'ヤリス',
        licensePlate: '品川467あ8901',
        color: '緑',
        year: 2023,
        fuelType: 'HYBRID',
        transmission: 'AT',
        inspectionDate: new Date('2024-12-31'),
        insuranceDate: new Date('2024-12-31'),
        initialOdometer: 0,
        currentOdometer: 9000,
        status: 'AVAILABLE',
      },
    }),

    prisma.vehicle.create({
      data: {
        storeId: store1.id,
        nickname: 'スイフト赤',
        make: 'スズキ',
        model: 'スイフト',
        licensePlate: '品川578あ9012',
        color: '赤',
        year: 2021,
        fuelType: 'GASOLINE',
        transmission: 'AT',
        inspectionDate: new Date('2024-10-15'),
        insuranceDate: new Date('2024-10-15'),
        initialOdometer: 0,
        currentOdometer: 31000,
        status: 'AVAILABLE',
      },
    }),

    prisma.vehicle.create({
      data: {
        storeId: store1.id,
        nickname: 'ハスラー橙',
        make: 'スズキ',
        model: 'ハスラー',
        licensePlate: '品川689あ0123',
        color: 'オレンジ',
        year: 2022,
        fuelType: 'GASOLINE',
        transmission: 'AT',
        inspectionDate: new Date('2024-11-20'),
        insuranceDate: new Date('2024-11-20'),
        initialOdometer: 0,
        currentOdometer: 16000,
        status: 'AVAILABLE',
      },
    }),

    // 渋谷支店の車両 (12台)
    prisma.vehicle.create({
      data: {
        storeId: store2.id,
        nickname: 'ヴィッツ黒',
        make: 'トヨタ',
        model: 'ヴィッツ',
        licensePlate: '世田谷101か2345',
        color: '黒',
        year: 2020,
        fuelType: 'GASOLINE',
        transmission: 'MT',
        inspectionDate: new Date('2024-09-30'),
        insuranceDate: new Date('2024-09-30'),
        initialOdometer: 0,
        currentOdometer: 45000,
        status: 'AVAILABLE',
      },
    }),

    prisma.vehicle.create({
      data: {
        storeId: store2.id,
        nickname: 'ノート銀',
        make: '日産',
        model: 'ノート',
        licensePlate: '世田谷202き3456',
        color: '銀',
        year: 2022,
        fuelType: 'GASOLINE',
        transmission: 'AT',
        inspectionDate: new Date('2025-01-31'),
        insuranceDate: new Date('2025-01-31'),
        initialOdometer: 0,
        currentOdometer: 18000,
        status: 'AVAILABLE',
      },
    }),

    prisma.vehicle.create({
      data: {
        storeId: store2.id,
        nickname: 'フリード白',
        make: 'ホンダ',
        model: 'フリード',
        licensePlate: '世田谷303く4567',
        color: '白',
        year: 2021,
        fuelType: 'HYBRID',
        transmission: 'AT',
        inspectionDate: new Date('2024-10-25'),
        insuranceDate: new Date('2024-10-25'),
        initialOdometer: 0,
        currentOdometer: 33000,
        status: 'RENTED',
      },
    }),

    prisma.vehicle.create({
      data: {
        storeId: store2.id,
        nickname: 'シエンタ青',
        make: 'トヨタ',
        model: 'シエンタ',
        licensePlate: '世田谷404け5678',
        color: '青',
        year: 2022,
        fuelType: 'HYBRID',
        transmission: 'AT',
        inspectionDate: new Date('2024-12-10'),
        insuranceDate: new Date('2024-12-10'),
        initialOdometer: 0,
        currentOdometer: 21000,
        status: 'AVAILABLE',
      },
    }),

    prisma.vehicle.create({
      data: {
        storeId: store2.id,
        nickname: 'タント紫',
        make: 'ダイハツ',
        model: 'タント',
        licensePlate: '世田谷505こ6789',
        color: '紫',
        year: 2021,
        fuelType: 'GASOLINE',
        transmission: 'AT',
        inspectionDate: new Date('2024-10-10'),
        insuranceDate: new Date('2024-10-10'),
        initialOdometer: 0,
        currentOdometer: 27000,
        status: 'AVAILABLE',
      },
    }),

    prisma.vehicle.create({
      data: {
        storeId: store2.id,
        nickname: 'ムーヴ白',
        make: 'ダイハツ',
        model: 'ムーヴ',
        licensePlate: '世田谷606さ7890',
        color: '白',
        year: 2020,
        fuelType: 'GASOLINE',
        transmission: 'AT',
        inspectionDate: new Date('2024-09-15'),
        insuranceDate: new Date('2024-09-15'),
        initialOdometer: 0,
        currentOdometer: 41000,
        status: 'MAINTENANCE',
      },
    }),

    prisma.vehicle.create({
      data: {
        storeId: store2.id,
        nickname: 'アルファード黒',
        make: 'トヨタ',
        model: 'アルファード',
        licensePlate: '世田谷707し8901',
        color: '黒',
        year: 2023,
        fuelType: 'HYBRID',
        transmission: 'AT',
        inspectionDate: new Date('2024-12-31'),
        insuranceDate: new Date('2024-12-31'),
        initialOdometer: 0,
        currentOdometer: 5000,
        status: 'AVAILABLE',
      },
    }),

    prisma.vehicle.create({
      data: {
        storeId: store2.id,
        nickname: 'ハイエース白',
        make: 'トヨタ',
        model: 'ハイエース',
        licensePlate: '世田谷808す9012',
        color: '白',
        year: 2021,
        fuelType: 'GASOLINE',
        transmission: 'AT',
        inspectionDate: new Date('2024-10-30'),
        insuranceDate: new Date('2024-10-30'),
        initialOdometer: 0,
        currentOdometer: 55000,
        status: 'AVAILABLE',
      },
    }),

    prisma.vehicle.create({
      data: {
        storeId: store2.id,
        nickname: 'ステップワゴン銀',
        make: 'ホンダ',
        model: 'ステップワゴン',
        licensePlate: '世田谷909せ0123',
        color: '銀',
        year: 2022,
        fuelType: 'GASOLINE',
        transmission: 'AT',
        inspectionDate: new Date('2024-11-25'),
        insuranceDate: new Date('2024-11-25'),
        initialOdometer: 0,
        currentOdometer: 24000,
        status: 'AVAILABLE',
      },
    }),

    prisma.vehicle.create({
      data: {
        storeId: store2.id,
        nickname: 'ミライース黄',
        make: 'ダイハツ',
        model: 'ミライース',
        licensePlate: '世田谷010そ1234',
        color: '黄',
        year: 2021,
        fuelType: 'GASOLINE',
        transmission: 'AT',
        inspectionDate: new Date('2024-10-05'),
        insuranceDate: new Date('2024-10-05'),
        initialOdometer: 0,
        currentOdometer: 29000,
        status: 'AVAILABLE',
      },
    }),

    prisma.vehicle.create({
      data: {
        storeId: store2.id,
        nickname: 'ジムニー緑',
        make: 'スズキ',
        model: 'ジムニー',
        licensePlate: '世田谷111た2345',
        color: '緑',
        year: 2020,
        fuelType: 'GASOLINE',
        transmission: 'MT',
        inspectionDate: new Date('2024-09-20'),
        insuranceDate: new Date('2024-09-20'),
        initialOdometer: 0,
        currentOdometer: 48000,
        status: 'AVAILABLE',
      },
    }),

    prisma.vehicle.create({
      data: {
        storeId: store2.id,
        nickname: 'ソリオ青',
        make: 'スズキ',
        model: 'ソリオ',
        licensePlate: '世田谷212ち3456',
        color: '青',
        year: 2022,
        fuelType: 'GASOLINE',
        transmission: 'AT',
        inspectionDate: new Date('2024-11-30'),
        insuranceDate: new Date('2024-11-30'),
        initialOdometer: 0,
        currentOdometer: 15000,
        status: 'AVAILABLE',
      },
    }),

    // 横浜店の車両 (10台)
    prisma.vehicle.create({
      data: {
        storeId: store3.id,
        nickname: 'プリウス横浜1',
        make: 'トヨタ',
        model: 'プリウス',
        licensePlate: '横浜100な4567',
        color: '白',
        year: 2023,
        fuelType: 'HYBRID',
        transmission: 'AT',
        inspectionDate: new Date('2024-12-31'),
        insuranceDate: new Date('2024-12-31'),
        initialOdometer: 0,
        currentOdometer: 8500,
        status: 'AVAILABLE',
      },
    }),

    prisma.vehicle.create({
      data: {
        storeId: store3.id,
        nickname: 'アクア横浜1',
        make: 'トヨタ',
        model: 'アクア',
        licensePlate: '横浜200に5678',
        color: 'シルバー',
        year: 2022,
        fuelType: 'HYBRID',
        transmission: 'AT',
        inspectionDate: new Date('2024-11-30'),
        insuranceDate: new Date('2024-11-30'),
        initialOdometer: 0,
        currentOdometer: 19000,
        status: 'RENTED',
      },
    }),

    prisma.vehicle.create({
      data: {
        storeId: store3.id,
        nickname: 'フィット横浜1',
        make: 'ホンダ',
        model: 'フィット',
        licensePlate: '横浜300ぬ6789',
        color: '赤',
        year: 2021,
        fuelType: 'GASOLINE',
        transmission: 'AT',
        inspectionDate: new Date('2024-10-15'),
        insuranceDate: new Date('2024-10-15'),
        initialOdometer: 0,
        currentOdometer: 32000,
        status: 'AVAILABLE',
      },
    }),

    prisma.vehicle.create({
      data: {
        storeId: store3.id,
        nickname: 'ヴェゼル横浜1',
        make: 'ホンダ',
        model: 'ヴェゼル',
        licensePlate: '横浜400ね7890',
        color: '黒',
        year: 2023,
        fuelType: 'HYBRID',
        transmission: 'AT',
        inspectionDate: new Date('2024-12-25'),
        insuranceDate: new Date('2024-12-25'),
        initialOdometer: 0,
        currentOdometer: 7000,
        status: 'AVAILABLE',
      },
    }),

    prisma.vehicle.create({
      data: {
        storeId: store3.id,
        nickname: 'ノート横浜1',
        make: '日産',
        model: 'ノート',
        licensePlate: '横浜500の8901',
        color: '青',
        year: 2022,
        fuelType: 'GASOLINE',
        transmission: 'AT',
        inspectionDate: new Date('2024-11-20'),
        insuranceDate: new Date('2024-11-20'),
        initialOdometer: 0,
        currentOdometer: 23000,
        status: 'AVAILABLE',
      },
    }),

    prisma.vehicle.create({
      data: {
        storeId: store3.id,
        nickname: 'セレナ横浜1',
        make: '日産',
        model: 'セレナ',
        licensePlate: '横浜600は9012',
        color: '白',
        year: 2021,
        fuelType: 'GASOLINE',
        transmission: 'AT',
        inspectionDate: new Date('2024-10-31'),
        insuranceDate: new Date('2024-10-31'),
        initialOdometer: 0,
        currentOdometer: 39000,
        status: 'MAINTENANCE',
      },
    }),

    prisma.vehicle.create({
      data: {
        storeId: store3.id,
        nickname: 'デミオ横浜1',
        make: 'マツダ',
        model: 'デミオ',
        licensePlate: '横浜700ひ0123',
        color: '青',
        year: 2020,
        fuelType: 'GASOLINE',
        transmission: 'MT',
        inspectionDate: new Date('2024-09-25'),
        insuranceDate: new Date('2024-09-25'),
        initialOdometer: 0,
        currentOdometer: 44000,
        status: 'AVAILABLE',
      },
    }),

    prisma.vehicle.create({
      data: {
        storeId: store3.id,
        nickname: 'CX-5横浜1',
        make: 'マツダ',
        model: 'CX-5',
        licensePlate: '横浜800ふ1234',
        color: 'グレー',
        year: 2022,
        fuelType: 'GASOLINE',
        transmission: 'AT',
        inspectionDate: new Date('2024-12-05'),
        insuranceDate: new Date('2024-12-05'),
        initialOdometer: 0,
        currentOdometer: 17000,
        status: 'AVAILABLE',
      },
    }),

    prisma.vehicle.create({
      data: {
        storeId: store3.id,
        nickname: 'ヤリス横浜1',
        make: 'トヨタ',
        model: 'ヤリス',
        licensePlate: '横浜900へ2345',
        color: '緑',
        year: 2023,
        fuelType: 'HYBRID',
        transmission: 'AT',
        inspectionDate: new Date('2024-12-31'),
        insuranceDate: new Date('2024-12-31'),
        initialOdometer: 0,
        currentOdometer: 6500,
        status: 'AVAILABLE',
      },
    }),

    prisma.vehicle.create({
      data: {
        storeId: store3.id,
        nickname: 'スイフト横浜1',
        make: 'スズキ',
        model: 'スイフト',
        licensePlate: '横浜000ほ3456',
        color: '赤',
        year: 2021,
        fuelType: 'GASOLINE',
        transmission: 'AT',
        inspectionDate: new Date('2024-10-10'),
        insuranceDate: new Date('2024-10-10'),
        initialOdometer: 0,
        currentOdometer: 34000,
        status: 'AVAILABLE',
      },
    }),
  ]);

  console.log('Created vehicles:', vehicles.length);

  // より多様な検査記録データの作成
  const inspection1 = await prisma.inspection.create({
    data: {
      type: 'RENTAL',
      vehicleId: vehicles[0].id,
      storeId: store1.id,
      customerName: '田中太郎',
      customerEmail: 'tanaka@example.com',
      customerPhone: '090-1234-5678',
      staffName: '山田店員',
      odometer: 10000,
      fuelLevel: 'FULL',
      isFuelFull: true,
      signature: 'sample_signature_data',
      notes: '外観良好、問題なし',
      checklistData: {
        エンジン: true,
        ライト: true,
        清掃状態: true,
        タイヤ: true,
        エアコン: true,
      },
      completedAt: new Date('2024-10-20T10:00:00Z'),
    },
  });

  const inspection2 = await prisma.inspection.create({
    data: {
      type: 'RETURN',
      vehicleId: vehicles[0].id,
      storeId: store1.id,
      customerName: '田中太郎',
      customerEmail: 'tanaka@example.com',
      customerPhone: '090-1234-5678',
      staffName: '佐藤店員',
      odometer: 10500,
      fuelLevel: 'FULL',
      isFuelFull: true,
      signature: 'sample_signature_data',
      notes: '正常に返却、追加料金なし',
      checklistData: {
        エンジン: true,
        ライト: true,
        清掃状態: true,
        タイヤ: true,
        エアコン: true,
      },
      completedAt: new Date('2024-10-22T16:00:00Z'),
    },
  });

  const inspection3 = await prisma.inspection.create({
    data: {
      type: 'RENTAL',
      vehicleId: vehicles[2].id,
      storeId: store1.id,
      customerName: '鈴木花子',
      customerEmail: 'suzuki@example.com',
      customerPhone: '080-9876-5432',
      staffName: '田中店員',
      odometer: 24000,
      fuelLevel: 'FULL',
      isFuelFull: true,
      signature: 'sample_signature_data',
      notes: '新規損傷1件あり、記録済み',
      checklistData: {
        エンジン: true,
        ライト: true,
        清掃状態: false,
        タイヤ: true,
        エアコン: true,
      },
      completedAt: new Date('2024-10-24T14:30:00Z'),
    },
  });

  const inspection4 = await prisma.inspection.create({
    data: {
      type: 'RENTAL',
      vehicleId: vehicles[17].id,
      storeId: store2.id,
      customerName: '高橋一郎',
      customerEmail: 'takahashi@example.com',
      customerPhone: '070-1111-2222',
      staffName: '渡辺店員',
      odometer: 32000,
      fuelLevel: 'FULL',
      isFuelFull: true,
      signature: 'sample_signature_data',
      notes: 'フリード貸出、家族旅行用',
      checklistData: {
        エンジン: true,
        ライト: true,
        清掃状態: true,
        タイヤ: true,
        エアコン: true,
      },
      completedAt: new Date('2024-10-25T09:00:00Z'),
    },
  });

  const inspection5 = await prisma.inspection.create({
    data: {
      type: 'RENTAL',
      vehicleId: vehicles[28].id,
      storeId: store3.id,
      customerName: '伊藤美咲',
      customerEmail: 'itou@example.com',
      customerPhone: '080-3333-4444',
      staffName: '横浜太郎',
      odometer: 18500,
      fuelLevel: 'FULL',
      isFuelFull: true,
      signature: 'sample_signature_data',
      notes: 'アクア貸出、通勤用',
      checklistData: {
        エンジン: true,
        ライト: true,
        清掃状態: true,
        タイヤ: true,
        エアコン: true,
      },
      completedAt: new Date('2024-10-26T11:30:00Z'),
    },
  });

  console.log('Created inspections:', {
    inspection1,
    inspection2,
    inspection3,
    inspection4,
    inspection5,
  });

  // より多様な損傷記録データの作成
  const damages = await Promise.all([
    prisma.damage.create({
      data: {
        vehicleId: vehicles[0].id,
        inspectionId: inspection1.id,
        positionX: 50,
        positionY: 30,
        type: 'SCRATCH',
        size: 'SMALL',
        description: 'フロントバンパー左側に小さな擦り傷',
        isExisting: true,
      },
    }),

    prisma.damage.create({
      data: {
        vehicleId: vehicles[2].id,
        inspectionId: inspection3.id,
        positionX: 80,
        positionY: 20,
        type: 'DENT',
        size: 'MEDIUM',
        description: 'リアドア右側にへこみ',
        isExisting: false,
      },
    }),

    prisma.damage.create({
      data: {
        vehicleId: vehicles[5].id,
        positionX: 30,
        positionY: 70,
        type: 'PAINT',
        size: 'LARGE',
        description: 'ボンネット中央部の塗装剥がれ（メンテナンス要因）',
        isExisting: true,
      },
    }),

    prisma.damage.create({
      data: {
        vehicleId: vehicles[17].id,
        positionX: 60,
        positionY: 40,
        type: 'SCRATCH',
        size: 'SMALL',
        description: 'サイドドア左側に軽微な擦り傷',
        isExisting: true,
      },
    }),

    prisma.damage.create({
      data: {
        vehicleId: vehicles[21].id,
        positionX: 25,
        positionY: 60,
        type: 'DENT',
        size: 'SMALL',
        description: 'リアバンパーに小さなへこみ',
        isExisting: true,
      },
    }),

    prisma.damage.create({
      data: {
        vehicleId: vehicles[33].id,
        positionX: 70,
        positionY: 50,
        type: 'SCRATCH',
        size: 'MEDIUM',
        description: 'フロントフェンダーに傷',
        isExisting: true,
      },
    }),
  ]);

  console.log('Created damages:', damages.length);

  // 車両写真データの作成
  const vehiclePhotos = await Promise.all([
    // 東京本店の車両写真
    prisma.vehiclePhoto.create({
      data: {
        vehicleId: vehicles[0].id,
        type: 'FRONT',
        url: '/images/vehicles/prius1_front.jpg',
        filename: 'prius1_front.jpg',
      },
    }),

    prisma.vehiclePhoto.create({
      data: {
        vehicleId: vehicles[0].id,
        type: 'BACK',
        url: '/images/vehicles/prius1_back.jpg',
        filename: 'prius1_back.jpg',
      },
    }),

    prisma.vehiclePhoto.create({
      data: {
        vehicleId: vehicles[1].id,
        type: 'FRONT',
        url: '/images/vehicles/prius2_front.jpg',
        filename: 'prius2_front.jpg',
      },
    }),

    prisma.vehiclePhoto.create({
      data: {
        vehicleId: vehicles[2].id,
        type: 'FRONT',
        url: '/images/vehicles/aqua_blue_front.jpg',
        filename: 'aqua_blue_front.jpg',
      },
    }),

    prisma.vehiclePhoto.create({
      data: {
        vehicleId: vehicles[2].id,
        type: 'RIGHT',
        url: '/images/vehicles/aqua_blue_right.jpg',
        filename: 'aqua_blue_right.jpg',
      },
    }),

    // 渋谷支店の車両写真
    prisma.vehiclePhoto.create({
      data: {
        vehicleId: vehicles[17].id,
        type: 'FRONT',
        url: '/images/vehicles/freed_white_front.jpg',
        filename: 'freed_white_front.jpg',
      },
    }),

    prisma.vehiclePhoto.create({
      data: {
        vehicleId: vehicles[23].id,
        type: 'FRONT',
        url: '/images/vehicles/alphard_black_front.jpg',
        filename: 'alphard_black_front.jpg',
      },
    }),

    // 横浜店の車両写真
    prisma.vehiclePhoto.create({
      data: {
        vehicleId: vehicles[28].id,
        type: 'FRONT',
        url: '/images/vehicles/aqua_yokohama_front.jpg',
        filename: 'aqua_yokohama_front.jpg',
      },
    }),

    prisma.vehiclePhoto.create({
      data: {
        vehicleId: vehicles[30].id,
        type: 'FRONT',
        url: '/images/vehicles/vezel_yokohama_front.jpg',
        filename: 'vezel_yokohama_front.jpg',
      },
    }),

    prisma.vehiclePhoto.create({
      data: {
        vehicleId: vehicles[30].id,
        type: 'LEFT',
        url: '/images/vehicles/vezel_yokohama_left.jpg',
        filename: 'vezel_yokohama_left.jpg',
      },
    }),
  ]);

  console.log('Created vehicle photos:', vehiclePhotos.length);

  // 損傷写真データの作成
  const damagePhotos = await Promise.all([
    prisma.damagePhoto.create({
      data: {
        damageId: damages[0].id,
        url: '/images/damages/scratch_front_bumper.jpg',
        filename: 'scratch_front_bumper.jpg',
      },
    }),

    prisma.damagePhoto.create({
      data: {
        damageId: damages[1].id,
        url: '/images/damages/dent_rear_door.jpg',
        filename: 'dent_rear_door.jpg',
      },
    }),

    prisma.damagePhoto.create({
      data: {
        damageId: damages[1].id,
        url: '/images/damages/dent_rear_door_close.jpg',
        filename: 'dent_rear_door_close.jpg',
      },
    }),

    prisma.damagePhoto.create({
      data: {
        damageId: damages[2].id,
        url: '/images/damages/paint_damage_hood.jpg',
        filename: 'paint_damage_hood.jpg',
      },
    }),

    prisma.damagePhoto.create({
      data: {
        damageId: damages[3].id,
        url: '/images/damages/side_door_scratch.jpg',
        filename: 'side_door_scratch.jpg',
      },
    }),

    prisma.damagePhoto.create({
      data: {
        damageId: damages[4].id,
        url: '/images/damages/rear_bumper_dent.jpg',
        filename: 'rear_bumper_dent.jpg',
      },
    }),

    prisma.damagePhoto.create({
      data: {
        damageId: damages[5].id,
        url: '/images/damages/front_fender_scratch.jpg',
        filename: 'front_fender_scratch.jpg',
      },
    }),

    prisma.damagePhoto.create({
      data: {
        damageId: damages[5].id,
        url: '/images/damages/front_fender_detail.jpg',
        filename: 'front_fender_detail.jpg',
      },
    }),
  ]);

  console.log('Created damage photos:', damagePhotos.length);

  // より豊富なチェックリスト項目データの作成
  const checklistItems = await Promise.all([
    // 全店舗共通のデフォルトチェックリスト項目
    prisma.checklistItem.create({
      data: {
        name: 'interior_clean',
        label: '車内清掃',
        description: '車内がきれいに清掃されているか',
        icon: '🧹',
        category: 'interior',
        order: 1,
        isActive: true,
      },
    }),

    prisma.checklistItem.create({
      data: {
        name: 'tires_ok',
        label: 'タイヤ状態',
        description: 'タイヤの空気圧・溝・損傷等に問題がないか',
        icon: '🚘',
        category: 'exterior',
        order: 2,
        isActive: true,
      },
    }),

    prisma.checklistItem.create({
      data: {
        name: 'lights_ok',
        label: 'ライト類',
        description: 'ヘッドライト・テールライト・ウインカー等が正常に動作するか',
        icon: '💡',
        category: 'electrical',
        order: 3,
        isActive: true,
      },
    }),

    prisma.checklistItem.create({
      data: {
        name: 'wipers_ok',
        label: 'ワイパー',
        description: 'ワイパーとウォッシャー液が正常に動作するか',
        icon: '🌧️',
        category: 'electrical',
        order: 4,
        isActive: true,
      },
    }),

    prisma.checklistItem.create({
      data: {
        name: 'navi_etc_ok',
        label: 'ナビ・ETC',
        description: 'カーナビゲーション・ETC等の機器が正常に動作するか',
        icon: '📱',
        category: 'equipment',
        order: 5,
        isActive: true,
      },
    }),

    prisma.checklistItem.create({
      data: {
        name: 'air_condition_ok',
        label: 'エアコン',
        description: '冷暖房・送風機能が正常に動作するか',
        icon: '❄️',
        category: 'mechanical',
        order: 6,
        isActive: true,
      },
    }),

    prisma.checklistItem.create({
      data: {
        name: 'spare_tire_ok',
        label: 'スペアタイヤ',
        description: 'スペアタイヤ・ジャッキ等の工具が揃っているか',
        icon: '🔧',
        category: 'equipment',
        order: 7,
        isActive: true,
      },
    }),

    prisma.checklistItem.create({
      data: {
        name: 'emergency_kit_ok',
        label: '緊急用品',
        description: '三角表示板・非常信号灯等の緊急用品が揃っているか',
        icon: '⚠️',
        category: 'safety',
        order: 8,
        isActive: true,
      },
    }),

    prisma.checklistItem.create({
      data: {
        name: 'engine_ok',
        label: 'エンジン状態',
        description: 'エンジンの始動・アイドリング状態が正常か',
        icon: '🔧',
        category: 'mechanical',
        order: 9,
        isActive: true,
      },
    }),

    prisma.checklistItem.create({
      data: {
        name: 'brake_ok',
        label: 'ブレーキ',
        description: 'ブレーキの効き・異音がないか',
        icon: '🛑',
        category: 'mechanical',
        order: 10,
        isActive: true,
      },
    }),

    // 東京本店専用のカスタム項目
    prisma.checklistItem.create({
      data: {
        name: 'car_mat_ok',
        label: 'フロアマット',
        description: 'フロアマットが正しく設置されているか',
        icon: '🟫',
        category: 'interior',
        order: 11,
        isActive: true,
        storeId: store1.id,
      },
    }),

    prisma.checklistItem.create({
      data: {
        name: 'seat_cover_ok',
        label: 'シートカバー',
        description: 'シートカバーが適切に装着されているか',
        icon: '💺',
        category: 'interior',
        order: 12,
        isActive: true,
        storeId: store1.id,
      },
    }),

    // 渋谷支店専用のカスタム項目
    prisma.checklistItem.create({
      data: {
        name: 'dash_cam_ok',
        label: 'ドライブレコーダー',
        description: 'ドライブレコーダーが正常に動作するか',
        icon: '📹',
        category: 'equipment',
        order: 11,
        isActive: true,
        storeId: store2.id,
      },
    }),

    prisma.checklistItem.create({
      data: {
        name: 'parking_sensor_ok',
        label: 'パーキングセンサー',
        description: 'パーキングセンサーが正常に動作するか',
        icon: '📡',
        category: 'equipment',
        order: 12,
        isActive: true,
        storeId: store2.id,
      },
    }),

    // 横浜店専用のカスタム項目
    prisma.checklistItem.create({
      data: {
        name: 'backup_camera_ok',
        label: 'バックカメラ',
        description: 'バックカメラが正常に映るか',
        icon: '📸',
        category: 'equipment',
        order: 11,
        isActive: true,
        storeId: store3.id,
      },
    }),

    prisma.checklistItem.create({
      data: {
        name: 'child_seat_ok',
        label: 'チャイルドシート',
        description: 'チャイルドシート設置箇所の安全確認',
        icon: '👶',
        category: 'safety',
        order: 12,
        isActive: true,
        storeId: store3.id,
      },
    }),
  ]);

  console.log('Created checklist items:', checklistItems.length);

  console.log('Seeding finished.');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
