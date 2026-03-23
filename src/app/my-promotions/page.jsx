'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import { Button } from '@/components/ui/button';
import { Loader2, Ticket, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function MyPromotionsPage() {
  const router = useRouter();
  const [promotions, setPromotions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState(null);

  useEffect(() => {
    const userStr = localStorage.getItem('user');
    if (!userStr) {
      router.push('/auth/login');
      return;
    }

    const user = JSON.parse(userStr);
    setUserId(user._id || user.id);
    fetchPromotions(user._id || user.id);
  }, [router]);

  const fetchPromotions = async (userId) => {
    try {
      const res = await fetch(`/api/promotions?userId=${userId}`);
      const data = await res.json();
      setPromotions(Array.isArray(data.data) ? data.data : []);
    } catch (error) {
      console.error('Failed to fetch promotions:', error);
      setPromotions([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCollectPromotion = async (promoId) => {
    if (!userId) return;

    try {
      const res = await fetch('/api/coupons', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          promoId
        })
      });

      if (res.ok) {
        alert('เก็บโปรโมชั่นเรียบร้อย');
        router.push('/coupons');
      } else if (res.status === 409) {
        alert('คุณเก็บโปรโมชั่นนี้ไปแล้ว');
        router.push('/coupons');
      } else {
        alert('เกิดข้อผิดพลาด');
      }
    } catch (error) {
      console.error('Error collecting promotion:', error);
      alert('เกิดข้อผิดพลาดในการเชื่อมต่อ');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FBFCFE] pt-40 flex justify-center">
        <Loader2 className="animate-spin text-blue-600" size={40} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FBFCFE] font-sans pb-20">
      <Navbar />

      <div className="pt-28 lg:pt-36 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3 mb-8">
          <Link href="/">
            <Button variant="ghost" size="sm" className="text-slate-600 hover:text-slate-900">
              <ArrowLeft size={18} className="mr-2" />
              กลับ
            </Button>
          </Link>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">โปรโมชั่นทั้งหมด</h1>
        </div>

        {promotions.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-100 p-12 text-center">
            <Ticket size={48} className="mx-auto mb-4 text-slate-300" />
            <h2 className="text-xl font-bold text-slate-900 mb-2">ไม่มีโปรโมชั่น</h2>
            <p className="text-slate-500 mb-6">ยังไม่มีโปรโมชั่นที่เปิดใช้งาน</p>
            <Link href="/">
              <Button className="bg-blue-600 text-white hover:bg-blue-700">
                กลับไปหน้าแรก
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {promotions.map((promo) => (
              <div key={promo._id} className="bg-white rounded-2xl border border-slate-100 p-6 hover:shadow-md transition-shadow">
                <div className="flex items-start gap-3 mb-4">
                  <div className="p-3 bg-orange-100 text-orange-600 rounded-xl">
                    <Ticket size={24} />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-slate-900 text-lg">{promo.title}</h3>
                    <p className="text-sm text-orange-600 font-bold">
                      ลด {promo.discountValue}{promo.discountType === 'percentage' ? '%' : '฿'}
                    </p>
                  </div>
                </div>

                {promo.description && (
                  <p className="text-sm text-slate-600 mb-4">{promo.description}</p>
                )}

                <div className="text-xs text-slate-500 space-y-1 mb-4">
                  {promo.startDate && (
                    <p>เริ่ม: {new Date(promo.startDate).toLocaleDateString('th-TH')}</p>
                  )}
                  {promo.endDate && (
                    <p>สิ้นสุด: {new Date(promo.endDate).toLocaleDateString('th-TH')}</p>
                  )}
                </div>

                <Button
                  onClick={() => handleCollectPromotion(promo._id)}
                  className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold"
                >
                  เก็บโปรโมชั่น
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
