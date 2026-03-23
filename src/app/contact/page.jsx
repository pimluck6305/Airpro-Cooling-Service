'use client';

import { useEffect, useState } from 'react';
import { Loader2, MapPin, Phone, Mail, Clock } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { Card, CardContent } from '@/components/ui/card';

export default function ContactPage() {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const res = await fetch('/api/settings');
      const data = await res.json();
      if (data.success) {
        setSettings(data.data);
      }
    } catch (error) {
      console.error('Failed to fetch settings:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
        <Navbar />
        <div className="pt-32 flex items-center justify-center">
          <Loader2 className="animate-spin text-blue-600" size={48} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <Navbar />

      <div className="pt-28 lg:pt-36 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        {/* Header */}
        <div className="mb-12 text-center">
          <h1 className="text-4xl lg:text-5xl font-black text-slate-900 mb-4">ติดต่อเรา</h1>
          <p className="text-slate-600 text-lg max-w-2xl mx-auto">
            มีคำถามหรือต้องการความช่วยเหลือ? เราพร้อมที่จะช่วยคุณ
          </p>
        </div>

        {/* Contact Info Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {/* Phone */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col items-center text-center">
                <div className="p-3 bg-blue-100 rounded-lg mb-3">
                  <Phone className="text-blue-600" size={24} />
                </div>
                <h3 className="font-bold text-slate-900 mb-1">โทรศัพท์</h3>
                <p className="text-slate-600 text-sm">{settings?.storePhone}</p>
                <p className="text-xs text-slate-500 mt-2">จันทร์-ศุกร์ 09:00-18:00</p>
              </div>
            </CardContent>
          </Card>

          {/* Email */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col items-center text-center">
                <div className="p-3 bg-green-100 rounded-lg mb-3">
                  <Mail className="text-green-600" size={24} />
                </div>
                <h3 className="font-bold text-slate-900 mb-1">อีเมล</h3>
                <p className="text-slate-600 text-sm">{settings?.storeEmail}</p>
                <p className="text-xs text-slate-500 mt-2">ตอบกลับภายใน 24 ชั่วโมง</p>
              </div>
            </CardContent>
          </Card>

          {/* Address */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col items-center text-center">
                <div className="p-3 bg-red-100 rounded-lg mb-3">
                  <MapPin className="text-red-600" size={24} />
                </div>
                <h3 className="font-bold text-slate-900 mb-1">ที่อยู่</h3>
                <p className="text-slate-600 text-xs line-clamp-2">{settings?.storeAddress}</p>
              </div>
            </CardContent>
          </Card>

          {/* Hours */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col items-center text-center">
                <div className="p-3 bg-purple-100 rounded-lg mb-3">
                  <Clock className="text-purple-600" size={24} />
                </div>
                <h3 className="font-bold text-slate-900 mb-1">เวลาทำการ</h3>
                <p className="text-slate-600 text-xs">จันทร์-ศุกร์: 09:00-18:00</p>
                <p className="text-slate-600 text-xs">เสาร์-อาทิตย์: ปิด</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Google Map - Full Width */}
        {settings?.googleMapUrl && (
          <div>
            <h2 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-2">
              <MapPin className="text-red-600" size={28} />
              ตำแหน่งร้าน
            </h2>
            <div className="rounded-lg overflow-hidden shadow-xl border border-slate-200">
              <iframe
                src={settings.googleMapUrl.includes('embed') ? settings.googleMapUrl : `https://maps.google.com/maps?q=${encodeURIComponent(settings.storeAddress || '')}&output=embed`}
                width="100%"
                height="600"
                style={{ border: 0 }}
                allowFullScreen=""
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="แผนที่ร้าน"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
