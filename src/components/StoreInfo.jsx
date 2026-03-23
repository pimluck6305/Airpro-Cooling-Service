'use client';

import { useEffect, useState } from 'react';
import { MapPin, Phone, Mail, Facebook, MessageCircle, Instagram, Loader2 } from 'lucide-react';

export default function StoreInfo() {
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

  if (loading || !settings) {
    return null;
  }

  return (
    <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Info Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          {/* Store Info */}
          <div>
            <h3 className="text-xl font-bold mb-4">เกี่ยวกับเรา</h3>
            <p className="text-slate-300 text-sm leading-relaxed mb-4">
              {settings.storeDescription}
            </p>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <Phone size={18} className="text-blue-400 mt-1 flex-shrink-0" />
                <div>
                  <p className="text-xs text-slate-400">โทรศัพท์</p>
                  <p className="text-sm font-semibold">{settings.storePhone}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail size={18} className="text-blue-400 mt-1 flex-shrink-0" />
                <div>
                  <p className="text-xs text-slate-400">อีเมล</p>
                  <p className="text-sm font-semibold">{settings.storeEmail}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Address */}
          <div>
            <h3 className="text-xl font-bold mb-4">ที่อยู่</h3>
            <div className="flex items-start gap-3">
              <MapPin size={18} className="text-blue-400 mt-1 flex-shrink-0" />
              <p className="text-slate-300 text-sm leading-relaxed">
                {settings.storeAddress}
              </p>
            </div>
          </div>

          {/* Shipping Methods */}
          <div>
            <h3 className="text-xl font-bold mb-4">วิธีจัดส่ง</h3>
            <div className="space-y-2">
              {settings.shippingMethods?.filter(m => m.isActive).map((method, index) => (
                <div key={index} className="text-sm">
                  <p className="font-semibold text-blue-300">{method.name}</p>
                  <p className="text-slate-400 text-xs">
                    ฿{method.basePrice} ({method.estimatedDays})
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Social Media */}
          <div>
            <h3 className="text-xl font-bold mb-4">ติดตามเรา</h3>
            <div className="flex gap-4">
              {settings.facebookUrl && (
                <a
                  href={settings.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3 bg-slate-700 hover:bg-blue-600 rounded-lg transition-colors"
                  title="Facebook"
                >
                  <Facebook size={20} />
                </a>
              )}
              {settings.lineId && (
                <a
                  href={`https://line.me/ti/p/${settings.lineId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3 bg-slate-700 hover:bg-green-600 rounded-lg transition-colors"
                  title="Line"
                >
                  <MessageCircle size={20} />
                </a>
              )}
              {settings.instagramUrl && (
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3 bg-slate-700 hover:bg-pink-600 rounded-lg transition-colors"
                  title="Instagram"
                >
                  <Instagram size={20} />
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Google Map */}
        {settings.googleMapEmbed && (
          <div className="pt-12 border-t border-slate-700">
            <h3 className="text-2xl font-bold mb-6">ตำแหน่งร้าน</h3>
            <div className="rounded-lg overflow-hidden shadow-2xl">
              <div
                className="w-full h-96"
                dangerouslySetInnerHTML={{ __html: settings.googleMapEmbed }}
              />
            </div>
          </div>
        )}

        {/* Footer Bottom */}
        <div className="mt-12 pt-8 border-t border-slate-700 text-center text-slate-400 text-sm">
          <p>&copy; 2024 {settings.storeName}. All rights reserved.</p>
        </div>
      </div>
    </div>
  );
}
