'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Package, Image, Megaphone, ShoppingCart } from 'lucide-react';
import Toast from '@/components/Toast';
import { useOrderNotification } from '@/hooks/useOrderNotification';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    products: 0,
    banners: 0,
    promotions: 0,
    orders: 0
  });
  const [toasts, setToasts] = useState([]);

  const handleNewOrder = (count, orders) => {
    // Play sound notification
    playNotificationSound();
    
    // Get the latest order
    const latestOrder = orders?.[0];
    const customerName = latestOrder?.userId?.name || 'ลูกค้า';
    
    // Add toast notification
    const toastId = Date.now();
    setToasts(prev => [...prev, {
      id: toastId,
      message: `🎉 มีออร์เดอร์เข้ามา! ${count} รายการ จาก ${customerName}`,
      type: 'success'
    }]);

    // Refresh stats
    fetchStats();
  };

  const playNotificationSound = () => {
    // Create a simple beep sound using Web Audio API
    try {
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.frequency.value = 800;
      oscillator.type = 'sine';
      
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.5);
    } catch (error) {
      console.error('Error playing notification sound:', error);
    }
  };

  useOrderNotification(handleNewOrder);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [productsRes, bannersRes, promotionsRes, ordersRes] = await Promise.all([
        fetch('/api/products'),
        fetch('/api/banners'),
        fetch('/api/promotions'),
        fetch('/api/orders')
      ]);

      if (!productsRes.ok || !bannersRes.ok || !promotionsRes.ok || !ordersRes.ok) {
        throw new Error('Failed to fetch');
      }

      const productsData = await productsRes.json();
      const bannersData = await bannersRes.json();
      const promotionsData = await promotionsRes.json();
      const ordersData = await ordersRes.json();

      setStats({
        products: productsData.data?.length || 0,
        banners: bannersData.data?.length || 0,
        promotions: promotionsData.data?.length || 0,
        orders: ordersData.data?.length || 0
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
      setStats({ products: 0, banners: 0, promotions: 0, orders: 0 });
    }
  };

  const statCards = [
    {
      title: 'สินค้า',
      value: stats.products,
      icon: Package,
      color: 'bg-blue-50 text-blue-600',
      href: '/admin/products'
    },
    {
      title: 'แบนเนอร์',
      value: stats.banners,
      icon: Image,
      color: 'bg-purple-50 text-purple-600',
      href: '/admin/banners'
    },
    {
      title: 'โปรโมชั่น',
      value: stats.promotions,
      icon: Megaphone,
      color: 'bg-orange-50 text-orange-600',
      href: '/admin/promotions'
    },
    {
      title: 'คำสั่งซื้อ',
      value: stats.orders,
      icon: ShoppingCart,
      color: 'bg-green-50 text-green-600',
      href: '/admin/orders'
    }
  ];

  return (
    <div>
      {/* Toast Notifications */}
      {toasts.map(toast => (
        <Toast
          key={toast.id}
          message={toast.message}
          type={toast.type}
          duration={6000}
          onClose={() => setToasts(prev => prev.filter(t => t.id !== toast.id))}
        />
      ))}

      <h1 className="text-3xl font-bold mb-8">Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <a key={stat.title} href={stat.href}>
              <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-slate-600 text-sm font-medium">{stat.title}</p>
                      <p className="text-3xl font-bold text-slate-900 mt-2">{stat.value}</p>
                    </div>
                    <div className={`p-3 rounded-lg ${stat.color}`}>
                      <Icon size={24} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </a>
          );
        })}
      </div>

      <div className="mt-12">
        <Card>
          <CardHeader>
            <CardTitle>ยินดีต้อนรับสู่ Airpro Admin Panel</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-slate-600">
              ใช้เมนูด้านซ้ายเพื่อจัดการสินค้า แบนเนอร์ โปรโมชั่น และคำสั่งซื้อของคุณ
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
