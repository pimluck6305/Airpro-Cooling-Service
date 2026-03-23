'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Loader2, Package, Calendar, MapPin, Phone, Settings, Heart, TicketPercent, LogOut, ChevronRight, ChevronDown, Check, Truck, Home, X, MessageSquare, FileText, Receipt, RotateCcw, CheckCircle2, XCircle, Clock } from 'lucide-react';
import { Kanit } from 'next/font/google';
import Link from 'next/link';
import InvoiceViewer from '@/components/InvoiceViewer';

const kanit = Kanit({ subsets: ['latin', 'thai'], weight: ['300', '400', '500', '600', '700'] });

export default function OrdersHistoryPage() {
  const router = useRouter();
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [expandedOrder, setExpandedOrder] = useState(null);
  const [cancellingOrderId, setCancellingOrderId] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [returnRequests, setReturnRequests] = useState({}); // { orderId: returnRequest }
  const [invoiceProfile, setInvoiceProfile] = useState(null);

  // Filter states
  const [startDate, setStartDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  });
  const [endDate, setEndDate] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const statusSteps = [
    { key: 'pending', label: 'รอชำระเงิน', icon: '📋' },
    { key: 'confirmed', label: 'ชำระเงินแล้ว', icon: '✓' },
    { key: 'processing', label: 'กำลังเตรียม', icon: '📦' },
    { key: 'shipped', label: 'จัดส่งแล้ว', icon: '🚚' },
    { key: 'delivered', label: 'ส่งถึงแล้ว', icon: '🏠' },
  ];

  const getStatusIndex = (status) => {
    return statusSteps.findIndex(step => step.key === status);
  };

  useEffect(() => {
    const userStr = localStorage.getItem('user');
    if (!userStr) {
      router.push('/auth/login');
      return;
    }

    const user = JSON.parse(userStr);
    setUserId(user._id || user.id);
    setCurrentUser(user);
    fetchOrders(user._id || user.id);
    fetchInvoiceProfile(user._id || user.id);
  }, [router]);

  const fetchInvoiceProfile = async (uid) => {
    try {
      const res = await fetch(`/api/user/profile?userId=${uid}`);
      if (res.ok) {
        const data = await res.json();
        const userData = data.user || data;
        if (userData.invoiceProfile) {
          setInvoiceProfile(userData.invoiceProfile);
        }
      }
    } catch (error) {
      console.error('Error fetching invoice profile:', error);
    }
  };

  useEffect(() => {
    filterOrders();
  }, [orders, startDate, endDate, statusFilter]);

  const filterOrders = () => {
    let filtered = [...orders];

    // Filter by date range
    if (startDate) {
      const start = new Date(startDate);
      start.setHours(0, 0, 0, 0);
      filtered = filtered.filter(order => new Date(order.createdAt) >= start);
    }

    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      filtered = filtered.filter(order => new Date(order.createdAt) <= end);
    }

    // Filter by status
    if (statusFilter) {
      filtered = filtered.filter(order => order.status === statusFilter);
    }

    setFilteredOrders(filtered);
  };

  const clearFilters = () => {
    setStartDate('');
    setEndDate('');
    setStatusFilter('');
  };

  const fetchOrders = async (userId) => {
    try {
      const res = await fetch(`/api/user/orders?userId=${userId}`);
      const data = await res.json();
      const orderList = Array.isArray(data) ? data : data.data || [];
      setOrders(orderList);

      // ดึง return requests ของ user ทั้งหมด
      const retRes = await fetch(`/api/returns?userId=${userId}`);
      const retData = await retRes.json();
      if (retData.success && Array.isArray(retData.data)) {
        const retMap = {};
        retData.data.forEach(r => { retMap[r.orderId?.toString()] = r; });
        setReturnRequests(retMap);
      }
    } catch (error) {
      console.error('Failed to fetch orders:', error);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    window.dispatchEvent(new Event('local-storage-update'));
    router.push('/');
  };

  const handlePayment = (orderId, amount) => {
    router.push(`/payment?orderId=${orderId}&amount=${amount}`);
  };

  const handleViewInvoice = async (orderId) => {
    try {
      const res = await fetch(`/api/invoices?orderId=${orderId}`);
      if (res.ok) {
        const data = await res.json();
        if (data.data) {
          setSelectedInvoice(data.data);
        } else {
          // If invoice doesn't exist, create one
          await handleCreateInvoice(orderId);
        }
      } else {
        alert('ไม่สามารถดึงข้อมูลใบกำกับภาษี');
      }
    } catch (error) {
      console.error('Error fetching invoice:', error);
      alert('เกิดข้อผิดพลาดในการดึงข้อมูลใบกำกับภาษี');
    }
  };

  const handleCreateInvoice = async (orderId) => {
    try {
      const order = orders.find(o => o._id === orderId);
      if (!order) {
        alert('ไม่พบคำสั่งซื้อ');
        return;
      }

      const res = await fetch('/api/invoices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: order._id,
          userId: userId || order.userId,
          customerName: invoiceProfile?.companyName || order.invoiceRequest?.customerName || order.shippingAddress?.name || currentUser?.name || 'ลูกค้า',
          customerEmail: invoiceProfile?.email || order.invoiceRequest?.customerEmail || currentUser?.email || '',
          customerPhone: invoiceProfile?.phone || order.invoiceRequest?.customerPhone || order.shippingAddress?.phone || '',
          customerAddress: invoiceProfile?.address || order.invoiceRequest?.customerAddress || order.shippingAddress?.address || '',
          customerTaxId: invoiceProfile?.taxId || order.invoiceRequest?.customerTaxId || '',
          issueInvoice: true
        })
      });

      if (res.ok) {
        const data = await res.json();
        if (data.data) {
          setSelectedInvoice(data.data);
        } else {
          alert('ไม่สามารถสร้างใบกำกับภาษี');
        }
      } else {
        alert('ไม่สามารถสร้างใบกำกับภาษี');
      }
    } catch (error) {
      console.error('Error creating invoice:', error);
      alert('เกิดข้อผิดพลาดในการสร้างใบกำกับภาษี');
    }
  };

  const handleCancelOrder = async () => {
    if (!cancelReason.trim()) {
      alert('กรุณาระบุเหตุผลในการยกเลิก');
      return;
    }

    try {
      const res = await fetch(`/api/orders/${cancellingOrderId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: 'cancelled',
          cancelReason: cancelReason
        })
      });

      if (res.ok) {
        alert('ยกเลิกคำสั่งซื้อเรียบร้อย');
        setShowCancelModal(false);
        setCancelReason('');
        setCancellingOrderId(null);
        fetchOrders(userId);
      } else {
        alert('ไม่สามารถยกเลิกคำสั่งซื้อได้');
      }
    } catch (error) {
      console.error('Error cancelling order:', error);
      alert('เกิดข้อผิดพลาดในการยกเลิก');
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
    <div className={`min-h-screen bg-[#FBFCFE] font-sans pb-20 ${kanit.className}`}>
      <Navbar />

      <div className="pt-28 lg:pt-36 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">ประวัติการสั่งซื้อ</h1>
            <p className="text-slate-500 mt-1">ดูรายละเอียดคำสั่งซื้อของคุณ</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-3 space-y-6">
            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm relative overflow-hidden hidden lg:block">
              <div className="absolute top-0 left-0 w-full h-20 bg-gradient-to-r from-blue-500 to-indigo-600 opacity-10"></div>
              <div className="relative flex flex-col items-center mt-4">
                <div className="w-20 h-20 mb-3 rounded-full p-1 bg-white shadow-sm">
                  <div className="w-full h-full rounded-full overflow-hidden bg-slate-100 flex items-center justify-center text-slate-300 text-xl font-bold border border-slate-100">
                    {currentUser?.avatar ? (
                      <img src={currentUser.avatar} alt="Profile" className="w-full h-full object-cover" />
                    ) : (
                      currentUser?.name ? currentUser.name.substring(0, 2).toUpperCase() : "US"
                    )}
                  </div>
                </div>
                <h2 className="font-bold text-slate-900 text-base">{currentUser?.name}</h2>
                <p className="text-slate-500 text-xs mb-2">{currentUser?.email}</p>
              </div>
            </div>

            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden p-2">
              <div className="space-y-1">
                <button onClick={() => router.push('/profile')} className="w-full flex items-center justify-between px-4 py-3 rounded-2xl hover:bg-slate-50 text-slate-600 hover:text-slate-900 font-medium text-sm transition-all group">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-slate-50 group-hover:bg-white flex items-center justify-center text-slate-500 group-hover:text-blue-600 transition-colors"><Settings size={16} /></div>
                    ข้อมูลส่วนตัว
                  </div>
                  <ChevronRight size={16} className="text-slate-300 group-hover:text-slate-500" />
                </button>

                <button className="w-full flex items-center justify-between px-4 py-3 rounded-2xl bg-slate-50 text-slate-900 font-bold text-sm">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-slate-700 shadow-sm"><Package size={16} /></div>
                    ประวัติการสั่งซื้อ
                  </div>
                  <ChevronRight size={16} className="text-slate-400" />
                </button>

                <button onClick={() => router.push('/wishlist')} className="w-full flex items-center justify-between px-4 py-3 rounded-2xl hover:bg-slate-50 text-slate-600 hover:text-slate-900 font-medium text-sm transition-all group">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-slate-50 group-hover:bg-white flex items-center justify-center text-slate-500 group-hover:text-rose-500 transition-colors"><Heart size={16} /></div>
                    สินค้าที่ถูกใจ
                  </div>
                  <ChevronRight size={16} className="text-slate-300 group-hover:text-slate-500" />
                </button>

                <button onClick={() => router.push('/coupons')} className="w-full flex items-center justify-between px-4 py-3 rounded-2xl hover:bg-slate-50 text-slate-600 hover:text-slate-900 font-medium text-sm transition-all group">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-slate-50 group-hover:bg-white flex items-center justify-center text-slate-500 group-hover:text-orange-500 transition-colors"><TicketPercent size={16} /></div>
                    คูปองของฉัน
                  </div>
                  <ChevronRight size={16} className="text-slate-300 group-hover:text-slate-500" />
                </button>

                <button onClick={() => router.push('/my-services')} className="w-full flex items-center justify-between px-4 py-3 rounded-2xl hover:bg-slate-50 text-slate-600 hover:text-slate-900 font-medium text-sm transition-all group">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-slate-50 group-hover:bg-white flex items-center justify-center text-slate-500 group-hover:text-indigo-500 transition-colors"><Package size={16} /></div>
                    บริการของฉัน
                  </div>
                  <ChevronRight size={16} className="text-slate-300 group-hover:text-slate-500" />
                </button>

                <button onClick={() => router.push('/my-messages')} className="w-full flex items-center justify-between px-4 py-3 rounded-2xl hover:bg-slate-50 text-slate-600 hover:text-slate-900 font-medium text-sm transition-all group">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-slate-50 group-hover:bg-white flex items-center justify-center text-slate-500 group-hover:text-purple-500 transition-colors"><MessageSquare size={16} /></div>
                    ข้อความ
                  </div>
                  <ChevronRight size={16} className="text-slate-300 group-hover:text-slate-500" />
                </button>
              </div>

              <div className="h-px bg-slate-100 my-2 mx-4"></div>

              <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-red-600 hover:bg-red-50 font-medium text-sm transition-colors">
                <div className="w-8 h-8 rounded-full bg-red-50 flex items-center justify-center text-red-500"><LogOut size={16} /></div>
                ออกจากระบบ
              </button>
            </div>
          </div>

          <div className="lg:col-span-9">
            {filteredOrders.length === 0 && orders.length === 0 ? (
              <div className="bg-white rounded-3xl border border-slate-100 p-12 text-center">
                <Package size={48} className="mx-auto mb-4 text-slate-300" />
                <h2 className="text-xl font-bold text-slate-900 mb-2">ยังไม่มีคำสั่งซื้อ</h2>
                <p className="text-slate-500 mb-6">คุณยังไม่มีประวัติการสั่งซื้อ</p>
                <Button onClick={() => router.push('/shop')} className="bg-blue-600 text-white hover:bg-blue-700">
                  เลือกซื้อสินค้า
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Filter Section */}
                <div className="bg-white rounded-2xl border border-slate-100 p-4 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="text-sm font-medium text-slate-700 mb-2 block">วันที่เริ่มต้น</label>
                      <div className="relative">
                        <Calendar size={16} className="absolute left-3 top-3 text-slate-400" />
                        <Input
                          type="date"
                          value={startDate}
                          onChange={(e) => setStartDate(e.target.value)}
                          className="pl-10 h-10"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-sm font-medium text-slate-700 mb-2 block">วันที่สิ้นสุด</label>
                      <div className="relative">
                        <Calendar size={16} className="absolute left-3 top-3 text-slate-400" />
                        <Input
                          type="date"
                          value={endDate}
                          onChange={(e) => setEndDate(e.target.value)}
                          className="pl-10 h-10"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-sm font-medium text-slate-700 mb-2 block">สถานะ</label>
                      <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="w-full h-10 px-3 border border-slate-200 rounded-lg text-sm"
                      >
                        <option value="">ทั้งหมด</option>
                        <option value="pending">รอชำระเงิน</option>
                        <option value="confirmed">ชำระเงินแล้ว</option>
                        <option value="processing">กำลังเตรียม</option>
                        <option value="shipped">จัดส่งแล้ว</option>
                        <option value="delivered">ส่งถึงแล้ว</option>
                        <option value="cancelled">ยกเลิก</option>
                      </select>
                    </div>
                  </div>

                  {(startDate || endDate || statusFilter) && (
                    <div className="flex justify-end">
                      <Button
                        onClick={clearFilters}
                        variant="outline"
                        size="sm"
                        className="text-slate-600"
                      >
                        <X size={14} className="mr-2" />
                        ล้างตัวกรอง
                      </Button>
                    </div>
                  )}
                </div>

                {/* Orders Count */}
                <div className="text-sm text-slate-600">
                  แสดง {filteredOrders.length} จาก {orders.length} คำสั่งซื้อ
                </div>

                {/* Orders List */}
                {filteredOrders.length === 0 ? (
                  <div className="bg-white rounded-2xl border border-slate-100 p-8 text-center">
                    <Package size={40} className="mx-auto mb-3 text-slate-300" />
                    <p className="text-slate-500">ไม่มีคำสั่งซื้อที่ตรงกับเงื่อนไข</p>
                  </div>
                ) : (
                  filteredOrders.map((order) => {
                    const statusIndex = getStatusIndex(order.status);
                    const isExpanded = expandedOrder === order._id;

                    return (
                      <div
                        key={order._id}
                        className="bg-white rounded-2xl border border-slate-100 overflow-hidden hover:shadow-md transition-shadow"
                      >
                        <button
                          onClick={() => setExpandedOrder(isExpanded ? null : order._id)}
                          className="w-full p-6 text-left hover:bg-slate-50 transition-colors"
                        >
                          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-start">
                            <div>
                              <p className="text-xs text-slate-500 uppercase font-bold mb-1">Order ID</p>
                              <p className="font-bold text-slate-900">#{order._id?.slice(-8) || order._id}</p>
                            </div>

                            <div>
                              <p className="text-xs text-slate-500 uppercase font-bold mb-1">วันที่สั่ง</p>
                              <div className="flex items-center gap-2 text-slate-900">
                                <Calendar size={16} className="text-slate-400" />
                                <p className="font-medium">
                                  {order.createdAt
                                    ? new Date(order.createdAt).toLocaleDateString('th-TH', {
                                        year: 'numeric',
                                        month: 'short',
                                        day: 'numeric',
                                      })
                                    : '-'}
                                </p>
                              </div>
                            </div>

                            <div>
                              <p className="text-xs text-slate-500 uppercase font-bold mb-1">สถานะ</p>
                              <span
                                className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${
                                  order.status === 'delivered'
                                    ? 'bg-green-100 text-green-700'
                                    : order.status === 'shipped'
                                    ? 'bg-blue-100 text-blue-700'
                                    : order.status === 'processing'
                                    ? 'bg-purple-100 text-purple-700'
                                    : order.status === 'confirmed'
                                    ? 'bg-orange-100 text-orange-700'
                                    : order.status === 'pending'
                                    ? 'bg-yellow-100 text-yellow-700'
                                    : order.status === 'cancelled'
                                    ? 'bg-red-100 text-red-700'
                                    : 'bg-slate-100 text-slate-700'
                                }`}
                              >
                                {order.status === 'delivered'
                                  ? 'ส่งถึงแล้ว'
                                  : order.status === 'shipped'
                                  ? 'จัดส่งแล้ว'
                                  : order.status === 'processing'
                                  ? 'กำลังเตรียม'
                                  : order.status === 'confirmed'
                                  ? 'ชำระเงินแล้ว'
                                  : order.status === 'pending'
                                  ? 'รอชำระเงิน'
                                  : order.status === 'cancelled'
                                  ? 'ยกเลิก'
                                  : order.status}
                              </span>
                            </div>

                            <div className="flex justify-between items-end">
                              <div className="text-right">
                                <p className="text-xs text-slate-500 uppercase font-bold mb-1">ยอดรวม</p>
                                <p className="text-2xl font-black text-blue-600">฿{(order.totalAmount || order.total)?.toLocaleString() || '0'}</p>
                              </div>
                              <ChevronDown
                                size={20}
                                className={`text-slate-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                              />
                            </div>
                          </div>
                        </button>

                        {isExpanded && (
                          <div className="border-t border-slate-100 p-6 space-y-6 bg-slate-50/50">
                            {/* Action Buttons */}
                            {order.status === 'pending' && (
                              <div className="flex gap-3">
                                <Button
                                  onClick={() => handlePayment(order._id, order.totalAmount || order.total)}
                                  className="flex-1 bg-green-600 text-white hover:bg-green-700"
                                >
                                  ชำระเงิน
                                </Button>
                                <Button
                                  onClick={() => {
                                    setCancellingOrderId(order._id);
                                    setShowCancelModal(true);
                                  }}
                                  variant="outline"
                                  className="flex-1 text-red-600 border-red-200 hover:bg-red-50"
                                >
                                  ยกเลิก
                                </Button>
                              </div>
                            )}

                            {/* Return Request Section */}
                            {(() => {
                              const ret = returnRequests[order._id?.toString()];
                              const orderDate = new Date(order.createdAt);
                              const daysDiff = Math.floor((new Date() - orderDate) / (1000 * 60 * 60 * 24));
                              const canReturn = (order.status === 'delivered' || order.status === 'confirmed' || order.status === 'shipped') && daysDiff <= 7;

                              if (ret) {
                                // มีคำขออยู่แล้ว แสดงสถานะ
                                const statusConfig = {
                                  pending:  { label: 'รอการอนุมัติ',    color: 'bg-orange-100 text-orange-700', Icon: Clock },
                                  approved: { label: 'อนุมัติแล้ว',      color: 'bg-green-100 text-green-700',  Icon: CheckCircle2 },
                                  rejected: { label: 'ปฏิเสธ',           color: 'bg-red-100 text-red-700',      Icon: XCircle },
                                  received: { label: 'ได้รับสินค้าคืน',  color: 'bg-blue-100 text-blue-700',    Icon: Package },
                                  refunded: { label: 'คืนเงินแล้ว',      color: 'bg-emerald-100 text-emerald-700', Icon: CheckCircle2 },
                                };
                                const cfg = statusConfig[ret.status] || { label: ret.status, color: 'bg-slate-100 text-slate-700', Icon: RotateCcw };
                                const StatusIcon = cfg.Icon;

                                return (
                                  <div className="bg-white rounded-xl p-4">
                                    <p className="text-xs text-slate-500 uppercase font-bold mb-3">การคืนสินค้า</p>
                                    <div className="flex items-center justify-between">
                                      <div className="flex items-center gap-2">
                                        <span className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold ${cfg.color}`}>
                                          <StatusIcon size={13} />
                                          {cfg.label}
                                        </span>
                                        <span className="text-xs text-slate-500">{ret.returnNumber}</span>
                                      </div>
                                      <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() => router.push(`/return-request/${order._id}`)}
                                        className="text-xs"
                                      >
                                        ดูรายละเอียด
                                      </Button>
                                    </div>
                                    {ret.status === 'approved' && (
                                      <p className="text-xs text-green-700 mt-2 bg-green-50 rounded-lg px-3 py-2">
                                        กรุณาส่งสินค้าคืนมาที่ร้าน พร้อมแนบเลขที่คำขอ {ret.returnNumber}
                                      </p>
                                    )}
                                    {ret.status === 'rejected' && ret.rejectionReason && (
                                      <p className="text-xs text-red-700 mt-2 bg-red-50 rounded-lg px-3 py-2">
                                        เหตุผล: {ret.rejectionReason}
                                      </p>
                                    )}
                                  </div>
                                );
                              }

                              if (canReturn) {
                                return (
                                  <div className="bg-white rounded-xl p-4">
                                    <p className="text-xs text-slate-500 uppercase font-bold mb-3">การคืนสินค้า</p>
                                    <div className="flex items-center justify-between">
                                      <p className="text-sm text-slate-600">เหลือเวลาคืนสินค้า <span className="font-bold text-orange-600">{7 - daysDiff} วัน</span></p>
                                      <Button
                                        size="sm"
                                        onClick={() => router.push(`/return-request/${order._id}`)}
                                        className="bg-orange-600 hover:bg-orange-700 text-white flex items-center gap-1.5"
                                      >
                                        <RotateCcw size={14} />
                                        คืนสินค้า
                                      </Button>
                                    </div>
                                  </div>
                                );
                              }

                              return null;
                            })()}

                            {/* Status Timeline */}
                            <div>
                              <p className="text-xs text-slate-500 uppercase font-bold mb-4">ขั้นตอนการจัดส่ง</p>
                              <div className="space-y-3">
                                {statusSteps.map((step, idx) => {
                                  const isCompleted = statusIndex >= idx;
                                  const isCurrent = statusIndex === idx;

                                  return (
                                    <div key={step.key} className="flex items-start gap-4">
                                      <div className="flex flex-col items-center">
                                        <div
                                          className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg transition-all ${
                                            isCompleted
                                              ? 'bg-green-500 text-white'
                                              : isCurrent
                                              ? 'bg-blue-500 text-white ring-2 ring-blue-300'
                                              : 'bg-slate-200 text-slate-500'
                                          }`}
                                        >
                                          {isCompleted && !isCurrent ? '✓' : step.icon}
                                        </div>
                                        {idx < statusSteps.length - 1 && (
                                          <div
                                            className={`w-1 h-8 mt-2 ${
                                              isCompleted ? 'bg-green-500' : 'bg-slate-200'
                                            }`}
                                          ></div>
                                        )}
                                      </div>
                                      <div className="pt-1">
                                        <p
                                          className={`font-bold ${
                                            isCompleted ? 'text-slate-900' : 'text-slate-500'
                                          }`}
                                        >
                                          {step.label}
                                        </p>
                                        <p className="text-xs text-slate-500 mt-1">
                                          {isCurrent ? 'กำลังดำเนินการ' : isCompleted ? 'เสร็จสิ้น' : 'รอดำเนินการ'}
                                        </p>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>

                            {/* Order Items */}
                            {order.items && order.items.length > 0 && (
                              <div className="bg-white rounded-xl p-4">
                                <p className="text-xs text-slate-500 uppercase font-bold mb-3">รายการสินค้า</p>
                                <div className="space-y-3">
                                  {order.items.map((item, idx) => {
                                    const hasDiscount = item.originalPrice && item.discount;
                                    const discountAmount = hasDiscount ? item.originalPrice - item.price : 0;
                                    
                                    return (
                                      <div key={idx} className="py-3 border-b border-slate-100 last:border-0">
                                        <div className="flex justify-between items-start mb-2">
                                          <div className="flex-1">
                                            <p className="text-sm font-medium text-slate-900">{item.name || 'สินค้า'}</p>
                                            <p className="text-xs text-slate-500">จำนวน: {item.quantity} ชิ้น</p>
                                          </div>
                                          <p className="text-sm font-bold text-slate-900">฿{(item.price * item.quantity).toLocaleString()}</p>
                                        </div>
                                        
                                        {hasDiscount && (
                                          <div className="flex justify-between items-center text-xs bg-blue-50 rounded p-2">
                                            <div className="space-y-1">
                                              <p className="text-slate-600">ราคาเดิม: <span className="line-through">฿{(item.originalPrice * item.quantity).toLocaleString()}</span></p>
                                              <p className="text-blue-600 font-medium">
                                                ส่วนลด: {item.discountType === 'percentage' ? `${item.discount}%` : `฿${item.discount}`}
                                              </p>
                                            </div>
                                            <p className="text-green-600 font-bold">ประหยัด ฿{(discountAmount * item.quantity).toLocaleString()}</p>
                                          </div>
                                        )}
                                      </div>
                                    );
                                  })}
                                </div>

                                {/* Invoice Buttons */}
                                <div className="mt-4 pt-4 border-t border-slate-100 flex gap-2">
                                  <Button
                                    onClick={() => handleViewInvoice(order._id)}
                                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center gap-2"
                                  >
                                    <FileText size={16} />
                                    ใบกำกับภาษี
                                  </Button>
                                  <Button
                                    onClick={() => handleViewInvoice(order._id)}
                                    variant="outline"
                                    className="flex-1 flex items-center justify-center gap-2"
                                  >
                                    <Receipt size={16} />
                                    ใบเสร็จ
                                  </Button>
                                </div>
                              </div>
                            )}

                            {/* Shipping Address */}
                            {order.shippingAddress && (
                              <div className="bg-white rounded-xl p-4">
                                <p className="text-xs text-slate-500 uppercase font-bold mb-3">ที่อยู่จัดส่ง</p>
                                <div className="space-y-2">
                                  {order.shippingAddress.phone && (
                                    <div className="flex gap-2 text-sm text-slate-600">
                                      <Phone size={16} className="text-slate-400 shrink-0 mt-0.5" />
                                      <p>{order.shippingAddress.phone}</p>
                                    </div>
                                  )}
                                  {order.shippingAddress.address && (
                                    <div className="flex gap-2 text-sm text-slate-600">
                                      <MapPin size={16} className="text-slate-400 shrink-0 mt-0.5" />
                                      <p>{order.shippingAddress.address}</p>
                                    </div>
                                  )}
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Invoice Viewer Modal */}
      {selectedInvoice && (
        <InvoiceViewer 
          invoice={selectedInvoice} 
          onClose={() => setSelectedInvoice(null)} 
        />
      )}

      {/* Cancel Modal */}
      {showCancelModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-lg font-bold text-slate-900">ยกเลิกคำสั่งซื้อ</h3>
            <p className="text-sm text-slate-600">กรุณาระบุเหตุผลในการยกเลิก</p>
            
            <textarea
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="เหตุผลในการยกเลิก..."
              className="w-full h-24 p-3 border border-slate-200 rounded-lg text-sm resize-none focus:outline-none focus:border-blue-500"
            />

            <div className="flex gap-3">
              <Button
                onClick={() => {
                  setShowCancelModal(false);
                  setCancelReason('');
                  setCancellingOrderId(null);
                }}
                variant="outline"
                className="flex-1"
              >
                ยกเลิก
              </Button>
              <Button
                onClick={handleCancelOrder}
                className="flex-1 bg-red-600 text-white hover:bg-red-700"
              >
                ยืนยันการยกเลิก
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
