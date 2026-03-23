'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LayoutDashboard, Package, Image, Megaphone, Users, ShoppingCart, MessageSquare, Settings, LogOut, Menu, X, Layers, FileText, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useState, useEffect } from 'react';

export default function AdminLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [pendingOrdersCount, setPendingOrdersCount] = useState(0);
  const [pendingMessagesCount, setPendingMessagesCount] = useState(0);

  useEffect(() => {
    setMounted(true);
    fetchPendingOrdersCount();
    fetchPendingMessagesCount();
    
    // Poll for new orders and messages every 30 seconds
    const interval = setInterval(() => {
      fetchPendingOrdersCount();
      fetchPendingMessagesCount();
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchPendingOrdersCount = async () => {
    try {
      const res = await fetch('/api/orders', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        const orders = Array.isArray(data.data) ? data.data : [];
        
        // นับ order ที่ยังรอดำเนินการทั้งหมด
        const count = orders.filter(order => 
          order.status === 'pending' || 
          order.status === 'pending_verification' || 
          order.status === 'confirmed'
        ).length;
        setPendingOrdersCount(count);
      }
    } catch (error) {
      console.error('Error fetching pending orders:', error);
    }
  };

  const fetchPendingMessagesCount = async () => {
    try {
      const res = await fetch('/api/admin/messages', { method: 'POST', cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        const messages = Array.isArray(data.data) ? data.data : [];
        
        // Count messages with status 'new' or not replied
        const count = messages.filter(msg => 
          msg.status === 'new' || (msg.status !== 'replied' && !msg.conversationClosed)
        ).length;
        setPendingMessagesCount(count);
      }
    } catch (error) {
      console.error('Error fetching pending messages:', error);
    }
  };

  const menuItems = [
    { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/admin/products', label: 'สินค้า', icon: Package },
    { href: '/admin/services', label: 'บริการล้าง/ซ่อม', icon: Package },
    { href: '/admin/categories', label: 'จัดการหมวดหมู่', icon: Layers },
    { href: '/admin/banners', label: 'แบนเนอร์', icon: Image },
    { href: '/admin/promotions', label: 'โปรโมชั่น', icon: Megaphone },
    { href: '/admin/orders', label: 'คำสั่งซื้อ', icon: ShoppingCart, badge: pendingOrdersCount },
    { href: '/admin/messages', label: 'ข้อความ', icon: MessageSquare, badge: pendingMessagesCount },
    { href: '/admin/users', label: 'ผู้ใช้', icon: Users },
    { href: '/admin/admins', label: 'Admin', icon: Users },
    { href: '/admin/invoices', label: 'ใบกำกับภาษี/ใบเสร็จ', icon: FileText },
    { href: '/admin/returns', label: 'คืนสินค้า', icon: RotateCcw },
    { href: '/admin/settings', label: 'ตั้งค่า', icon: Settings },
  ];

  const handleLogout = () => {
    localStorage.removeItem('user');
    window.location.href = '/';
  };

  if (!mounted) {
    return <div>{children}</div>;
  }

  return (
    <div className="flex h-screen bg-slate-100">
      {/* Sidebar */}
      <div className={`${sidebarOpen ? 'w-64' : 'w-20'} bg-gradient-to-b from-slate-900 to-slate-800 text-white flex flex-col transition-all duration-300 shadow-lg`}>
        {/* Logo */}
        <div className="p-6 border-b border-slate-700 flex items-center justify-between">
          {sidebarOpen && <h1 className="text-2xl font-bold">Airpro</h1>}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-1 hover:bg-slate-700 rounded"
          >
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 relative group ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-lg'
                    : 'text-slate-300 hover:bg-slate-700 hover:text-white'
                }`}
                title={item.label}
              >
                <Icon size={20} className="flex-shrink-0" />
                {sidebarOpen && <span className="text-sm font-medium">{item.label}</span>}
                {item.badge > 0 && sidebarOpen && (
                  <span className="ml-auto bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full animate-pulse">
                    {item.badge}
                  </span>
                )}
                {item.badge > 0 && !sidebarOpen && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full animate-pulse">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Logout */}
        <div className="p-4 border-t border-slate-700">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-slate-300 hover:bg-slate-700 hover:text-white transition-all duration-200"
            title="Logout"
          >
            <LogOut size={20} className="flex-shrink-0" />
            {sidebarOpen && <span className="text-sm font-medium">ออกจากระบบ</span>}
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-white border-b border-slate-200 px-8 py-4 flex justify-between items-center shadow-sm">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              {menuItems.find(item => item.href === pathname)?.label || 'Admin Panel'}
            </h2>
            <p className="text-sm text-slate-500 mt-1">จัดการระบบของคุณ</p>
          </div>
          <div className="text-sm text-slate-600">
            {new Date().toLocaleDateString('th-TH', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-auto">
          <div className="p-8 max-w-7xl mx-auto w-full">
            {children}
          </div>
        </div>

        {/* Footer */}
        <div className="bg-white border-t border-slate-200 px-8 py-4 text-center text-sm text-slate-600">
          <p>© 2024 Airpro Admin Panel. All rights reserved.</p>
        </div>
      </div>
    </div>
  );
}
