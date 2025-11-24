'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { storesApi } from '@/lib/api';
import { ArrowRight, Store, Phone, Mail, Lock, Clock, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface StoreData {
  name: string;
  postal_code: string;
  address: string;
  phone: string;
  email: string;
  password: string;
  business_hours: string;
  closed_days: string;
}

export default function SetupPage() {
  const router = useRouter();
  const [storeData, setStoreData] = useState<StoreData>({
    name: '',
    postal_code: '',
    address: '',
    phone: '',
    email: '',
    password: '',
    business_hours: '',
    closed_days: '',
  });
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [loading, setLoading] = useState(false);

  const handleInputChange = (field: keyof StoreData, value: string) => {
    setStoreData((prev) => ({
      ...prev,
      [field]: value,
    }));

    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({
        ...prev,
        [field]: '',
      }));
    }
  };

  const handlePostalCodeChange = async (value: string) => {
    setStoreData((prev) => ({
      ...prev,
      postal_code: value,
    }));

    // 郵便番号の自動補完（簡易版）
    if (value.length === 7 && value.match(/^\d{7}$/)) {
      // 実際のアプリでは郵便番号APIを使用
      const mockAddresses: { [key: string]: string } = {};

      if (mockAddresses[value]) {
        setStoreData((prev) => ({
          ...prev,
          address: mockAddresses[value],
        }));
      }
    }
  };

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};

    if (!storeData.name.trim()) {
      newErrors.name = '店舗名を入力してください';
    }

    if (!storeData.postal_code.trim()) {
      newErrors.postal_code = '郵便番号を入力してください';
    } else if (!storeData.postal_code.match(/^\d{7}$/)) {
      newErrors.postal_code = '郵便番号は7桁の数字で入力してください';
    }

    if (!storeData.address.trim()) {
      newErrors.address = '住所を入力してください';
    }

    if (!storeData.phone.trim()) {
      newErrors.phone = '電話番号を入力してください';
    } else if (!storeData.phone.match(/^[\d-]+$/)) {
      newErrors.phone = '正しい電話番号を入力してください';
    }

    if (!storeData.email.trim()) {
      newErrors.email = 'メールアドレスを入力してください';
    } else if (!storeData.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
      newErrors.email = '正しいメールアドレスを入力してください';
    }

    if (!storeData.password.trim()) {
      newErrors.password = 'パスワードを入力してください';
    } else if (storeData.password.length < 6) {
      newErrors.password = 'パスワードは6文字以上で入力してください';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = async () => {
    if (!validateForm()) return;

    setLoading(true);

    try {
      // 店舗情報をAPIで保存
      const store = await storesApi.create({
        name: storeData.name,
        postalCode: storeData.postal_code,
        address: storeData.address,
        phone: storeData.phone,
        email: storeData.email,
        password: storeData.password,
        isActive: true,
        businessHours: storeData.business_hours,
        closedDays: storeData.closed_days,
      });

      // 店舗IDをセッションストレージに保存（車両登録で使用）
      sessionStorage.setItem('setup_store_id', store.id);

      // 店舗データもローカルストレージに保存（ページ遷移チェック用）
      localStorage.setItem('setup_store_data', JSON.stringify(store));

      router.push('/setup/vehicles');
    } catch (error) {
      console.error('Store creation error:', error);
      alert('店舗の登録に失敗しました。もう一度お試しください。');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Store className="h-8 w-8 text-primary" />
              <div>
                <h1 className="text-2xl font-bold">レンタカー管理システム - 初期設定</h1>
                <p className="text-muted-foreground">ステップ 1/3: 店舗情報登録</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-2xl">
        {/* Progress */}
        <div className="mb-8">
          <div className="flex justify-between text-sm text-muted-foreground mb-2">
            <span>店舗情報</span>
            <span>車両登録</span>
            <span>確認</span>
          </div>
          <Progress value={33} className="w-full" />
        </div>

        {/* Welcome Message */}
        <Alert className="mb-8">
          <Store className="h-4 w-4" />
          <AlertDescription>
            はじめまして！まず店舗の基本情報を登録してください。
            この情報は貸出・返却時の書類に自動的に記載されます。
          </AlertDescription>
        </Alert>

        {/* Store Information Form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Store className="h-5 w-5 mr-2" />
              店舗基本情報
            </CardTitle>
            <CardDescription>レンタカー事業者としての基本情報を入力してください</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Store Name */}
            <div className="space-y-2">
              <Label htmlFor="name">
                店舗名 <span className="text-destructive">*</span>
              </Label>
              <Input
                id="name"
                value={storeData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                placeholder="例: 東京レンタカー 渋谷店"
                className={errors.name ? 'border-destructive' : ''}
              />
              {errors.name && <p className="text-sm text-destructive">{errors.name}</p>}
            </div>

            {/* Postal Code */}
            <div className="space-y-2">
              <Label htmlFor="postal_code">
                郵便番号 <span className="text-destructive">*</span>
              </Label>
              <Input
                id="postal_code"
                value={storeData.postal_code}
                onChange={(e) => handlePostalCodeChange(e.target.value)}
                placeholder="1234567"
                maxLength={7}
                className={errors.postal_code ? 'border-destructive' : ''}
              />
              {errors.postal_code && (
                <p className="text-sm text-destructive">{errors.postal_code}</p>
              )}
              <p className="text-xs text-muted-foreground">ハイフンなしの7桁で入力してください</p>
            </div>

            {/* Address */}
            <div className="space-y-2">
              <Label htmlFor="address">
                住所 <span className="text-destructive">*</span>
              </Label>
              <Input
                id="address"
                value={storeData.address}
                onChange={(e) => handleInputChange('address', e.target.value)}
                placeholder="例: 東京都渋谷区渋谷1-1-1"
                className={errors.address ? 'border-destructive' : ''}
              />
              {errors.address && <p className="text-sm text-destructive">{errors.address}</p>}
            </div>

            {/* Phone */}
            <div className="space-y-2">
              <Label htmlFor="phone">
                電話番号 <span className="text-destructive">*</span>
              </Label>
              <div className="flex items-center space-x-2">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <Input
                  id="phone"
                  value={storeData.phone}
                  onChange={(e) => handleInputChange('phone', e.target.value)}
                  placeholder="03-1234-5678"
                  className={errors.phone ? 'border-destructive' : ''}
                />
              </div>
              {errors.phone && <p className="text-sm text-destructive">{errors.phone}</p>}
            </div>

            {/* Email */}
            <div className="space-y-2">
              <Label htmlFor="email">
                メールアドレス <span className="text-destructive">*</span>
              </Label>
              <div className="flex items-center space-x-2">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  value={storeData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  placeholder="info@example.com"
                  className={errors.email ? 'border-destructive' : ''}
                />
              </div>
              {errors.email && <p className="text-sm text-destructive">{errors.email}</p>}
            </div>

            {/* Password */}
            <div className="space-y-2">
              <Label htmlFor="password">
                パスワード <span className="text-destructive">*</span>
              </Label>
              <div className="flex items-center space-x-2">
                <Lock className="h-4 w-4 text-muted-foreground" />
                <Input
                  id="password"
                  type="password"
                  value={storeData.password}
                  onChange={(e) => handleInputChange('password', e.target.value)}
                  placeholder="6文字以上のパスワード"
                  className={errors.password ? 'border-destructive' : ''}
                />
              </div>
              {errors.password && <p className="text-sm text-destructive">{errors.password}</p>}
              <p className="text-xs text-muted-foreground">ログイン時に使用します</p>
            </div>

            {/* Business Hours */}
            <div className="space-y-2">
              <Label htmlFor="business_hours">
                営業時間 <span className="text-muted-foreground">(任意)</span>
              </Label>
              <div className="flex items-center space-x-2">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <Input
                  id="business_hours"
                  value={storeData.business_hours}
                  onChange={(e) => handleInputChange('business_hours', e.target.value)}
                  placeholder="例: 9:00〜18:00"
                />
              </div>
            </div>

            {/* Closed Days */}
            <div className="space-y-2">
              <Label htmlFor="closed_days">
                定休日 <span className="text-muted-foreground">(任意)</span>
              </Label>
              <div className="flex items-center space-x-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <Input
                  id="closed_days"
                  value={storeData.closed_days}
                  onChange={(e) => handleInputChange('closed_days', e.target.value)}
                  placeholder="例: 年中無休、水曜日"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Navigation Buttons */}
        <div className="flex justify-between mt-8">
          <Button variant="outline" onClick={() => router.push('/login')} disabled={loading}>
            ログイン画面に戻る
          </Button>
          <Button onClick={handleNext} disabled={loading} size="lg">
            {loading ? '保存中...' : '次へ進む'}
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        </div>
      </main>
    </div>
  );
}
