'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ChevronDown, MapPin, Phone, Package, Calendar, X, Image as ImageIcon, CheckCircle, Loader2, Search, ShieldCheck, ShieldX } from 'lucide-react';

const ORDER_STATUSES = [
  { value: 'pending', label: 'รอชำระเงิน', color: 'bg-yellow-100 text-yellow-700' },
  { value: 'pending_verification', label: 'รอตรวจสอบสลิป', color: 'bg-amber-100 text-amber-700' },
  { value: 'confirmed', label: 'ชำระเงินแล้ว', color: 'bg-orange-100 text-orange-700' },
  { value: 'processing', label: 'กำลังเตรียม', color: 'bg-purple-100 text-purple-700' },
  { value: 'shipped', label: 'จัดส่งแล้ว', color: 'bg-blue-100 text-blue-700' },
  { value: 'delivered', label: 'ส่งถึงแล้ว', color: 'bg-green-100 text-green-700' },
  { value: 'cancelled', label: 'ยกเลิก', color: 'bg-red-100 text-red-700' },
];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [expandedOrder, setExpandedOrder] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);
  const [cancelReasonInput, setCancelReasonInput] = useState({});
  const [showCancelReason, setShowCancelReason] = useState({});
  const [verifyingSlip, setVerifyingSlip] = useState({});
  const [slipResults, setSlipResults] = useState({});
  
  // Filter states
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    setMounted(true);
    fetchOrders();
  }, []);

  useEffect(() => {
    filterOrders();
  }, [orders, startDate, endDate, statusFilter, searchQuery]);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/orders', { cache: 'no-store' });
      if (!res.ok) throw new Error('Failed to fetch');
      const data = await res.json();
      setOrders(Array.isArray(data.data) ? data.data : []);
    } catch (error) {
      console.error('Error fetching orders:', error);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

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

    // Filter by search query (order ID or customer name)
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(order => 
        order._id?.toLowerCase().includes(query) ||
        order.userId?.name?.toLowerCase().includes(query) ||
        order.userId?.email?.toLowerCase().includes(query)
      );
    }

    // เรียงลำดับ: order ใหม่สุดก่อน
    filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    setFilteredOrders(filtered);
  };

  const clearFilters = () => {
    setStartDate('');
    setEndDate('');
    setStatusFilter('');
    setSearchQuery('');
  };

  const updateOrderStatus = async (orderId, newStatus, reason = '') => {
    if (newStatus === 'cancelled' && !reason.trim()) {
      alert('กรุณาระบุเหตุผลการยกเลิก');
      return;
    }

    setUpdatingId(orderId);
    try {
      const body = { status: newStatus };
      if (newStatus === 'cancelled') {
        body.cancelReason = reason;
      }

      console.log('Sending update:', body);

      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (res.ok) {
        const responseData = await res.json();
        console.log('Response from API:', responseData);
        setOrders(orders.map(o => o._id === orderId ? { ...o, status: newStatus, cancelReason: reason } : o));
        setShowCancelReason({ ...showCancelReason, [orderId]: false });
        setCancelReasonInput({ ...cancelReasonInput, [orderId]: '' });
      } else {
        alert('เกิดข้อผิดพลาดในการอัปเดต');
      }
    } catch (error) {
      console.error('Error updating order:', error);
      alert('เกิดข้อผิดพลาดในการเชื่อมต่อ');
    } finally {
      setUpdatingId(null);
    }
  };

  const getStatusLabel = (status) => {
    return ORDER_STATUSES.find(s => s.value === status)?.label || status;
  };

  const getStatusColor = (status) => {
    return ORDER_STATUSES.find(s => s.value === status)?.color || 'bg-gray-100';
  };

  const handleVerifySlip = async (orderId, slipUrl) => {
    setVerifyingSlip(prev => ({ ...prev, [orderId]: true }));
    setSlipResults(prev => ({ ...prev, [orderId]: null }));
    try {
      const res = await fetch('/api/verify-slip', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, slipUrl }),
      });
      const data = await res.json();
      setSlipResults(prev => ({ ...prev, [orderId]: data }));

      if (data.verified) {
        // อัปเดต order ใน state
        setOrders(prev => prev.map(o => o._id === orderId ? { ...o, status: 'confirmed', paymentStatus: 'completed' } : o));
      }
    } catch (error) {
      setSlipResults(prev => ({ ...prev, [orderId]: { success: false, error: error.message } }));
    } finally {
      setVerifyingSlip(prev => ({ ...prev, [orderId]: false }));
    }
  };

  if (!mounted) {
    return null;
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p>กำลังโหลดข้อมูล...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-8">จัดการคำสั่งซื้อ</h1>
      
      {/* Filter Section */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>ตัวกรอง</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-4">
            <div>
              <label className="text-sm font-medium text-slate-700 mb-2 block">ค้นหา (Order ID / ชื่อ / Email)</label>
              <Input
                type="text"
                placeholder="ค้นหา..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-10"
              />
            </div>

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
                {ORDER_STATUSES.map(status => (
                  <option key={status.value} value={status.value}>
                    {status.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-end">
              <Button
                onClick={clearFilters}
                variant="outline"
                className="w-full h-10"
              >
                <X size={16} className="mr-2" />
                ล้างตัวกรอง
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Orders List */}
      <Card>
        <CardHeader>
          <CardTitle>รายการคำสั่งซื้อ ({filteredOrders.length} / {orders.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {filteredOrders.length === 0 ? (
            <p className="text-slate-500">ไม่มีคำสั่งซื้อที่ตรงกับเงื่อนไข</p>
          ) : (
            <div className="space-y-4">
              {filteredOrders.map((order) => {
                const isExpanded = expandedOrder === order._id;
                const userName = order.userId?.name || 'ไม่ระบุ';
                const userEmail = order.userId?.email || '-';

                return (
                  <div key={order._id} className="border border-slate-200 rounded-lg overflow-hidden hover:shadow-md transition-shadow">
                    <button
                      onClick={() => setExpandedOrder(isExpanded ? null : order._id)}
                      className="w-full p-4 hover:bg-slate-50 transition-colors text-left"
                    >
                      <div className="flex justify-between items-start gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <p className="font-bold text-lg">Order #{order._id?.slice(-8)}</p>
                            <span className={`px-3 py-1 rounded-full text-xs font-bold ${getStatusColor(order.status)}`}>
                              {getStatusLabel(order.status)}
                            </span>
                          </div>
                          <p className="text-sm text-gray-600">
                            {new Date(order.createdAt).toLocaleDateString('th-TH', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </p>
                          {order.status === 'cancelled' && order.cancelReason && (
                            <p className="text-sm text-red-600 mt-2 font-medium">เหตุผล: {order.cancelReason}</p>
                          )}
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-blue-600">฿{order.totalAmount?.toLocaleString()}</p>
                          <ChevronDown
                            size={20}
                            className={`text-slate-400 transition-transform ml-auto mt-2 ${isExpanded ? 'rotate-180' : ''}`}
                          />
                        </div>
                      </div>
                    </button>

                    {isExpanded && (
                      <div className="border-t border-slate-200 bg-slate-50 p-4 space-y-4">
                        {/* Customer Info */}
                        <div className="bg-white rounded-lg p-4">
                          <p className="text-xs text-slate-500 uppercase font-bold mb-3">ข้อมูลลูกค้า</p>
                          <div className="space-y-2">
                            <p className="font-medium text-slate-900">{userName}</p>
                            <p className="text-sm text-slate-600">{userEmail}</p>
                          </div>
                        </div>

                        {/* Order Items */}
                        {order.items && order.items.length > 0 && (
                          <div className="bg-white rounded-lg p-4">
                            <p className="text-xs text-slate-500 uppercase font-bold mb-3 flex items-center gap-2">
                              <Package size={14} /> รายการสินค้า
                            </p>
                            <div className="space-y-3">
                              {order.items.map((item, idx) => {
                                const hasDiscount = item.originalPrice && item.discount;
                                const discountAmount = hasDiscount ? item.originalPrice - item.price : 0;
                                const discountPercent = hasDiscount ? Math.round((discountAmount / item.originalPrice) * 100) : 0;
                                
                                return (
                                  <div key={idx} className="py-3 border-b border-slate-100 last:border-0">
                                    <div className="flex justify-between items-start mb-2">
                                      <div className="flex-1">
                                        <p className="font-medium text-slate-900">{item.productId?.name || item.name || 'สินค้า'}</p>
                                        <p className="text-xs text-slate-500">จำนวน: {item.quantity} ชิ้น</p>
                                      </div>
                                      <div className="text-right">
                                        <p className="font-bold text-slate-900">฿{(item.price * item.quantity).toLocaleString()}</p>
                                      </div>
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
                          </div>
                        )}

                        {/* Shipping Address */}
                        {order.shippingAddress && (
                          <div className="bg-white rounded-lg p-4">
                            <p className="text-xs text-slate-500 uppercase font-bold mb-3 flex items-center gap-2">
                              <MapPin size={14} /> ที่อยู่จัดส่ง
                            </p>
                            <div className="space-y-2">
                              {order.shippingAddress.phone && (
                                <div className="flex items-center gap-2">
                                  <Phone size={14} className="text-slate-400" />
                                  <p className="text-sm text-slate-600">{order.shippingAddress.phone}</p>
                                </div>
                              )}
                              {order.shippingAddress.address && (
                                <p className="text-sm text-slate-600">{order.shippingAddress.address}</p>
                              )}
                            </div>
                          </div>
                        )}

                        {/* Slip Verification */}
                        {order.notes && order.notes.startsWith('/uploads/slips/') && (
                          <div className="bg-white rounded-lg p-4">
                            <p className="text-xs text-slate-500 uppercase font-bold mb-3 flex items-center gap-2">
                              <ImageIcon size={14} /> สลิปการโอนเงิน
                            </p>
                            <div className="flex items-start gap-4">
                              <a href={order.notes} target="_blank" rel="noopener noreferrer" className="block">
                                <img
                                  src={order.notes}
                                  alt="สลิปการโอนเงิน"
                                  className="w-48 h-auto rounded-lg border border-slate-200 hover:opacity-80 transition-opacity cursor-pointer"
                                />
                              </a>
                              <div className="flex-1 space-y-3">
                                <p className="text-sm text-slate-600">ลูกค้าแนบสลิปการโอนเงินมาแล้ว</p>

                                {order.status === 'confirmed' && !slipResults[order._id] && (
                                  <div className="flex items-center gap-2 text-green-600">
                                    <CheckCircle size={16} />
                                    <span className="text-sm font-semibold">ยืนยันการชำระเงินแล้ว</span>
                                  </div>
                                )}

                                {/* ปุ่มตรวจสอบสลิปอัตโนมัติ (Slip2Go) */}
                                <Button
                                  size="sm"
                                  onClick={() => handleVerifySlip(order._id, order.notes)}
                                  disabled={verifyingSlip[order._id]}
                                  className="bg-indigo-600 hover:bg-indigo-700"
                                >
                                  {verifyingSlip[order._id] ? (
                                    <><Loader2 size={14} className="mr-1 animate-spin" /> กำลังตรวจสอบ...</>
                                  ) : (
                                    <><Search size={14} className="mr-1" /> ตรวจสอบสลิปอัตโนมัติ</>
                                  )}
                                </Button>

                                {/* ปุ่มยืนยันด้วยตนเอง */}
                                {(order.status === 'pending' || order.status === 'pending_verification') && (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => updateOrderStatus(order._id, 'confirmed')}
                                    disabled={updatingId === order._id}
                                  >
                                    <CheckCircle size={14} className="mr-1" /> ยืนยันด้วยตนเอง
                                  </Button>
                                )}

                                {/* ผลตรวจสอบสลิป */}
                                {slipResults[order._id] && (
                                  <div className={`mt-2 p-3 rounded-lg border text-sm ${
                                    slipResults[order._id].verified
                                      ? 'bg-green-50 border-green-200'
                                      : 'bg-red-50 border-red-200'
                                  }`}>
                                    {slipResults[order._id].verified ? (
                                      <div className="space-y-1">
                                        <p className="font-bold text-green-800 flex items-center gap-1">
                                          <ShieldCheck size={16} /> ตรวจสอบสลิปสำเร็จ
                                        </p>
                                        {slipResults[order._id].data && (
                                          <div className="text-green-700 text-xs space-y-0.5">
                                            {slipResults[order._id].data.amount && (
                                              <p>💰 จำนวนเงิน: {Number(slipResults[order._id].data.amount).toLocaleString()} บาท</p>
                                            )}
                                            {slipResults[order._id].data.senderName && (
                                              <p>👤 ผู้โอน: {slipResults[order._id].data.senderName}</p>
                                            )}
                                            {slipResults[order._id].data.receiverName && (
                                              <p>👥 ผู้รับ: {slipResults[order._id].data.receiverName}</p>
                                            )}
                                            {slipResults[order._id].data.transRef && (
                                              <p>🔖 เลขอ้างอิง: {slipResults[order._id].data.transRef}</p>
                                            )}
                                            {slipResults[order._id].data.dateTime && (
                                              <p>📅 วันที่: {new Date(slipResults[order._id].data.dateTime).toLocaleString('th-TH')}</p>
                                            )}
                                          </div>
                                        )}
                                      </div>
                                    ) : (
                                      <div>
                                        <p className="font-bold text-red-800 flex items-center gap-1">
                                          <ShieldX size={16} /> ตรวจสอบสลิปไม่สำเร็จ
                                        </p>
                                        <p className="text-red-700 text-xs mt-1">
                                          {slipResults[order._id].error || slipResults[order._id].message || 'ไม่สามารถตรวจสอบสลิปได้'}
                                        </p>
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Cancel Reason */}
                        {order.status === 'cancelled' && order.cancelReason && (
                          <div className="bg-red-50 rounded-lg p-4 border border-red-200">
                            <p className="text-xs text-red-600 uppercase font-bold mb-2">เหตุผลการยกเลิก</p>
                            <p className="text-sm text-red-700">{order.cancelReason}</p>
                          </div>
                        )}

                        {/* Status Update */}
                        <div className="bg-white rounded-lg p-4">
                          <p className="text-xs text-slate-500 uppercase font-bold mb-3">เปลี่ยนสถานะ</p>
                          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                            {ORDER_STATUSES.map((status) => (
                              <div key={status.value}>
                                {status.value === 'cancelled' ? (
                                  <div>
                                    <Button
                                      size="sm"
                                      variant={order.status === status.value ? 'default' : 'outline'}
                                      onClick={() => setShowCancelReason({ ...showCancelReason, [order._id]: !showCancelReason[order._id] })}
                                      disabled={updatingId === order._id}
                                      className={order.status === status.value ? 'bg-red-600 hover:bg-red-700 w-full' : 'w-full'}
                                    >
                                      {status.label}
                                    </Button>
                                    {showCancelReason[order._id] && (
                                      <div className="mt-2 p-3 bg-red-50 rounded-lg border border-red-200">
                                        <label className="text-xs font-medium text-red-700 block mb-2">เหตุผลการยกเลิก</label>
                                        <textarea
                                          value={cancelReasonInput[order._id] || ''}
                                          onChange={(e) => setCancelReasonInput({ ...cancelReasonInput, [order._id]: e.target.value })}
                                          placeholder="ระบุเหตุผลการยกเลิก..."
                                          className="w-full p-2 border border-red-200 rounded text-sm resize-none"
                                          rows="3"
                                        />
                                        <div className="flex gap-2 mt-2">
                                          <Button
                                            size="sm"
                                            onClick={() => updateOrderStatus(order._id, 'cancelled', cancelReasonInput[order._id])}
                                            disabled={updatingId === order._id}
                                            className="bg-red-600 hover:bg-red-700 flex-1"
                                          >
                                            ยืนยันการยกเลิก
                                          </Button>
                                          <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={() => {
                                              setShowCancelReason({ ...showCancelReason, [order._id]: false });
                                              setCancelReasonInput({ ...cancelReasonInput, [order._id]: '' });
                                            }}
                                            className="flex-1"
                                          >
                                            ยกเลิก
                                          </Button>
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                ) : (
                                  <Button
                                    size="sm"
                                    variant={order.status === status.value ? 'default' : 'outline'}
                                    onClick={() => updateOrderStatus(order._id, status.value)}
                                    disabled={updatingId === order._id}
                                    className={order.status === status.value ? 'bg-blue-600 hover:bg-blue-700 w-full' : 'w-full'}
                                  >
                                    {status.label}
                                  </Button>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
