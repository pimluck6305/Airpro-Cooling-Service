'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Loader2, AlertCircle, Upload, X, CheckCircle2, Clock, XCircle, Package, Truck, Banknote, ChevronLeft } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const STATUS_STEPS = [
  { key: 'pending',  label: 'รอการอนุมัติ',   icon: Clock },
  { key: 'approved', label: 'อนุมัติแล้ว',     icon: CheckCircle2 },
  { key: 'received', label: 'ได้รับสินค้าคืน', icon: Package },
  { key: 'refunded', label: 'คืนเงินแล้ว',     icon: Banknote },
];

const STATUS_ORDER = ['pending', 'approved', 'received', 'refunded'];

function StatusTimeline({ status }) {
  if (status === 'rejected') {
    return (
      <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-xl">
        <XCircle className="text-red-500 flex-shrink-0" size={28} />
        <div>
          <p className="font-bold text-red-800">คำขอถูกปฏิเสธ</p>
          <p className="text-sm text-red-600">แอดมินไม่อนุมัติคำขอคืนสินค้านี้</p>
        </div>
      </div>
    );
  }
  const currentIndex = STATUS_ORDER.indexOf(status);
  return (
    <div className="relative">
      <div className="flex items-start justify-between">
        {STATUS_STEPS.map((step, index) => {
          const Icon = step.icon;
          const isDone = index <= currentIndex;
          const isCurrent = index === currentIndex;
          return (
            <div key={step.key} className="flex flex-col items-center flex-1 relative">
              {index < STATUS_STEPS.length - 1 && (
                <div className={`absolute top-5 left-1/2 w-full h-1 z-0 ${isDone && index < currentIndex ? 'bg-blue-500' : 'bg-slate-200'}`} />
              )}
              <div className={`relative z-10 w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all ${
                isCurrent ? 'bg-blue-600 border-blue-600 shadow-lg shadow-blue-200' :
                isDone    ? 'bg-blue-500 border-blue-500' :
                            'bg-white border-slate-300'
              }`}>
                <Icon size={18} className={isDone ? 'text-white' : 'text-slate-400'} />
              </div>
              <p className={`mt-2 text-xs text-center font-medium ${isCurrent ? 'text-blue-700' : isDone ? 'text-blue-500' : 'text-slate-400'}`}>
                {step.label}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function ReturnRequestPage() {
  const params = useParams();
  const router = useRouter();
  const orderId = params.orderId;

  const [order, setOrder] = useState(null);
  const [returnRequest, setReturnRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [daysRemaining, setDaysRemaining] = useState(0);
  const [canReturn, setCanReturn] = useState(false);

  const [selectedItems, setSelectedItems] = useState(new Set());
  const [reason, setReason] = useState('defective');
  const [reasonDescription, setReasonDescription] = useState('');
  const [images, setImages] = useState([]);
  const [refundMethod, setRefundMethod] = useState('original_payment');
  const [bankInfo, setBankInfo] = useState({ bankAccountName: '', bankAccountNumber: '', bankName: '' });

  useEffect(() => { fetchData(); }, [orderId]);

  const fetchData = async () => {
    try {
      const orderRes = await fetch(`/api/orders?orderId=${orderId}`);
      const orderData = await orderRes.json();
      if (orderData.success && orderData.data) {
        setOrder(orderData.data);
        const orderDate = new Date(orderData.data.createdAt);
        const daysDiff = Math.floor((new Date() - orderDate) / (1000 * 60 * 60 * 24));
        const remaining = 7 - daysDiff;
        setDaysRemaining(Math.max(0, remaining));
        setCanReturn(remaining > 0);
        if (orderData.data.items) {
          setSelectedItems(new Set(orderData.data.items.map((_, i) => i)));
        }
      }
      const returnRes = await fetch(`/api/returns?orderId=${orderId}`);
      const returnData = await returnRes.json();
      if (returnData.success && returnData.data) {
        setReturnRequest(returnData.data);
      }
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files);
    for (const file of files) {
      const formData = new FormData();
      formData.append('file', file);
      try {
        const res = await fetch('/api/upload', { method: 'POST', body: formData });
        const data = await res.json();
        if (data.success) setImages(prev => [...prev, data.url]);
      } catch (error) { console.error('Upload failed:', error); }
    }
  };

  const handleToggleItem = (index) => {
    const newSelected = new Set(selectedItems);
    newSelected.has(index) ? newSelected.delete(index) : newSelected.add(index);
    setSelectedItems(newSelected);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (selectedItems.size === 0) return alert('กรุณาเลือกสินค้าที่ต้องการคืน');
    if (refundMethod === 'bank_transfer' && (!bankInfo.bankAccountName || !bankInfo.bankAccountNumber)) {
      return alert('กรุณากรอกข้อมูลบัญชีธนาคาร');
    }
    setSubmitting(true);
    try {
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      const returnItems = order.items
        .filter((_, i) => selectedItems.has(i))
        .map(item => ({ productId: item.productId, name: item.name, quantity: item.quantity, price: item.price, reason: reasonDescription }));

      const res = await fetch('/api/returns', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId, userId: user._id || user.id,
          items: returnItems, reason, reasonDescription, images, refundMethod,
          bankAccountName: bankInfo.bankAccountName,
          bankAccountNumber: bankInfo.bankAccountNumber,
          bankName: bankInfo.bankName,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setReturnRequest(data.data);
      } else {
        alert(data.error || 'เกิดข้อผิดพลาด');
      }
    } catch (error) {
      console.error('Failed to submit return:', error);
      alert('เกิดข้อผิดพลาด');
    } finally {
      setSubmitting(false);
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

  if (!order) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
        <Navbar />
        <div className="pt-32 text-center"><p className="text-slate-600">ไม่พบข้อมูลคำสั่งซื้อ</p></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <Navbar />
      <div className="pt-28 lg:pt-36 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">

        <button onClick={() => router.back()} className="flex items-center gap-2 text-slate-500 hover:text-slate-800 mb-6 transition-colors">
          <ChevronLeft size={20} /> กลับ
        </button>

        <h1 className="text-3xl font-bold text-slate-900 mb-8">ขอคืนสินค้า</h1>

        {/* ===== มีคำขออยู่แล้ว: แสดง status ===== */}
        {returnRequest && (
          <div className="space-y-6">
            <Card className="border-0 shadow-md">
              <CardContent className="pt-6">
                <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                  <div>
                    <p className="text-sm text-slate-500">เลขที่คำขอคืนสินค้า</p>
                    <p className="text-xl font-bold text-slate-900">{returnRequest.returnNumber}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-slate-500">วันที่ยื่นคำขอ</p>
                    <p className="font-semibold text-slate-700">
                      {new Date(returnRequest.requestDate).toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' })}
                    </p>
                  </div>
                </div>
                <StatusTimeline status={returnRequest.status} />
              </CardContent>
            </Card>

            {returnRequest.status === 'pending' && (
              <Card className="border-orange-200 bg-orange-50">
                <CardContent className="pt-5 flex items-start gap-3">
                  <Clock className="text-orange-500 flex-shrink-0 mt-0.5" size={22} />
                  <div>
                    <p className="font-bold text-orange-900">รอแอดมินตรวจสอบ</p>
                    <p className="text-sm text-orange-700 mt-1">คำขอของคุณอยู่ระหว่างการพิจารณา กรุณารอการติดต่อกลับจากทีมงาน</p>
                  </div>
                </CardContent>
              </Card>
            )}
            {returnRequest.status === 'approved' && (
              <Card className="border-green-200 bg-green-50">
                <CardContent className="pt-5 flex items-start gap-3">
                  <Truck className="text-green-600 flex-shrink-0 mt-0.5" size={22} />
                  <div>
                    <p className="font-bold text-green-900">คำขอได้รับการอนุมัติแล้ว</p>
                    <p className="text-sm text-green-700 mt-1">กรุณาส่งสินค้าคืนมาที่ร้าน พร้อมแนบเลขที่คำขอ <span className="font-bold">{returnRequest.returnNumber}</span></p>
                  </div>
                </CardContent>
              </Card>
            )}
            {returnRequest.status === 'received' && (
              <Card className="border-blue-200 bg-blue-50">
                <CardContent className="pt-5 flex items-start gap-3">
                  <Package className="text-blue-600 flex-shrink-0 mt-0.5" size={22} />
                  <div>
                    <p className="font-bold text-blue-900">ร้านได้รับสินค้าคืนแล้ว</p>
                    <p className="text-sm text-blue-700 mt-1">กำลังดำเนินการคืนเงิน กรุณารอสักครู่</p>
                  </div>
                </CardContent>
              </Card>
            )}
            {returnRequest.status === 'refunded' && (
              <Card className="border-emerald-200 bg-emerald-50">
                <CardContent className="pt-5 flex items-start gap-3">
                  <CheckCircle2 className="text-emerald-600 flex-shrink-0 mt-0.5" size={22} />
                  <div>
                    <p className="font-bold text-emerald-900">คืนเงินเรียบร้อยแล้ว</p>
                    <p className="text-sm text-emerald-700 mt-1">
                      ยอดเงิน <span className="font-bold">฿{Number(returnRequest.refundAmount).toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span> ได้รับการโอนคืนแล้ว
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
            {returnRequest.status === 'rejected' && (
              <Card className="border-red-200 bg-red-50">
                <CardContent className="pt-5 flex items-start gap-3">
                  <XCircle className="text-red-500 flex-shrink-0 mt-0.5" size={22} />
                  <div>
                    <p className="font-bold text-red-900">คำขอถูกปฏิเสธ</p>
                    {returnRequest.rejectionReason && <p className="text-sm text-red-700 mt-1">เหตุผล: {returnRequest.rejectionReason}</p>}
                  </div>
                </CardContent>
              </Card>
            )}

            {returnRequest.adminNotes && (
              <Card className="border-slate-200">
                <CardContent className="pt-5">
                  <p className="text-sm font-semibold text-slate-700 mb-1">หมายเหตุจากแอดมิน</p>
                  <p className="text-sm text-slate-600">{returnRequest.adminNotes}</p>
                </CardContent>
              </Card>
            )}

            <Card className="border-0 shadow-sm">
              <CardHeader><CardTitle className="text-base">รายละเอียดคำขอ</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">ยอดเงินคืน</span>
                  <span className="font-bold text-blue-600">฿{Number(returnRequest.refundAmount).toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">วิธีคืนเงิน</span>
                  <span className="font-medium text-slate-800">
                    {returnRequest.refundMethod === 'bank_transfer' ? 'โอนเข้าบัญชีธนาคาร' :
                     returnRequest.refundMethod === 'credit' ? 'เครดิต' : 'คืนไปยังวิธีชำระเดิม'}
                  </span>
                </div>
                <div className="border-t pt-3">
                  <p className="text-sm text-slate-500 mb-2">สินค้าที่ขอคืน</p>
                  {returnRequest.items?.map((item, i) => (
                    <div key={i} className="flex justify-between text-sm py-1">
                      <span className="text-slate-700">{item.name} × {item.quantity}</span>
                      <span className="text-slate-600">฿{Number(item.price * item.quantity).toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* ===== เกิน 7 วัน ===== */}
        {!returnRequest && !canReturn && (
          <Card className="mb-8 border-red-200 bg-red-50">
            <CardContent className="pt-6">
              <div className="flex items-start gap-3">
                <AlertCircle className="text-red-600 mt-1 flex-shrink-0" size={24} />
                <div>
                  <p className="font-bold text-red-900">ไม่สามารถขอคืนสินค้าได้</p>
                  <p className="text-sm text-red-800 mt-1">ระยะเวลาการขอคืนสินค้าสิ้นสุดแล้ว (เกินกำหนด 7 วัน)</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* ===== ฟอร์มขอคืนสินค้า (ภายใน 7 วัน) ===== */}
        {!returnRequest && canReturn && (
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* แจ้งเตือนเวลาที่เหลือ */}
            <Card className="border-blue-200 bg-blue-50">
              <CardContent className="pt-5 flex items-start gap-3">
                <Clock className="text-blue-600 flex-shrink-0 mt-0.5" size={22} />
                <div>
                  <p className="font-bold text-blue-900">คุณสามารถขอคืนสินค้าได้</p>
                  <p className="text-sm text-blue-700 mt-1">เหลือเวลาอีก {daysRemaining} วัน ในการขอคืนสินค้า</p>
                </div>
              </CardContent>
            </Card>

            {/* เลือกสินค้าที่ต้องการคืน */}
            <Card className="border-0 shadow-sm">
              <CardHeader><CardTitle className="text-base">เลือกสินค้าที่ต้องการคืน</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                {order.items?.map((item, index) => (
                  <label key={index} className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all ${
                    selectedItems.has(index) ? 'border-blue-400 bg-blue-50' : 'border-slate-200 hover:border-slate-300'
                  }`}>
                    <input
                      type="checkbox"
                      checked={selectedItems.has(index)}
                      onChange={() => handleToggleItem(index)}
                      className="w-4 h-4 text-blue-600 rounded"
                    />
                    <div className="flex-1">
                      <p className="font-medium text-slate-900 text-sm">{item.name || item.productId?.name || 'สินค้า'}</p>
                      <p className="text-xs text-slate-500">จำนวน {item.quantity} ชิ้น × ฿{Number(item.price).toLocaleString()}</p>
                    </div>
                    <p className="font-semibold text-blue-600 text-sm">฿{Number(item.price * item.quantity).toLocaleString()}</p>
                  </label>
                ))}
              </CardContent>
            </Card>

            {/* เหตุผลการคืน */}
            <Card className="border-0 shadow-sm">
              <CardHeader><CardTitle className="text-base">เหตุผลการคืนสินค้า</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <select
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="defective">สินค้าเสีย/ชำรุด</option>
                  <option value="damaged">สินค้าเสียหายจากการขนส่ง</option>
                  <option value="wrong_item">ได้รับสินค้าผิด</option>
                  <option value="not_as_described">สินค้าไม่ตรงกับคำอธิบาย</option>
                  <option value="other">อื่นๆ</option>
                </select>
                <textarea
                  value={reasonDescription}
                  onChange={(e) => setReasonDescription(e.target.value)}
                  placeholder="อธิบายรายละเอียดเพิ่มเติม..."
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  rows="3"
                />
              </CardContent>
            </Card>

            {/* อัปโหลดรูปภาพ */}
            <Card className="border-0 shadow-sm">
              <CardHeader><CardTitle className="text-base">รูปภาพสินค้า (ถ้ามี)</CardTitle></CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-3 mb-3">
                  {images.map((img, i) => (
                    <div key={i} className="relative w-20 h-20">
                      <img src={img} alt="" className="w-full h-full object-cover rounded-lg border" />
                      <button type="button" onClick={() => setImages(prev => prev.filter((_, idx) => idx !== i))}
                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center">
                        <X size={12} />
                      </button>
                    </div>
                  ))}
                </div>
                <label className="flex items-center gap-2 px-4 py-2.5 border-2 border-dashed border-slate-300 rounded-lg cursor-pointer hover:border-blue-400 transition-colors">
                  <Upload size={18} className="text-slate-400" />
                  <span className="text-sm text-slate-500">เลือกรูปภาพ</span>
                  <input type="file" accept="image/*" multiple onChange={handleImageUpload} className="hidden" />
                </label>
              </CardContent>
            </Card>

            {/* วิธีคืนเงิน */}
            <Card className="border-0 shadow-sm">
              <CardHeader><CardTitle className="text-base">วิธีคืนเงิน</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input type="radio" name="refundMethod" value="original_payment" checked={refundMethod === 'original_payment'}
                    onChange={(e) => setRefundMethod(e.target.value)} className="w-4 h-4 text-blue-600" />
                  <span className="text-sm text-slate-700">คืนไปยังวิธีชำระเดิม</span>
                </label>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input type="radio" name="refundMethod" value="bank_transfer" checked={refundMethod === 'bank_transfer'}
                    onChange={(e) => setRefundMethod(e.target.value)} className="w-4 h-4 text-blue-600" />
                  <span className="text-sm text-slate-700">โอนเข้าบัญชีธนาคาร</span>
                </label>
                {refundMethod === 'bank_transfer' && (
                  <div className="ml-7 space-y-3 p-4 bg-slate-50 rounded-lg">
                    <input type="text" placeholder="ชื่อบัญชี" value={bankInfo.bankAccountName}
                      onChange={(e) => setBankInfo(prev => ({ ...prev, bankAccountName: e.target.value }))}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm" />
                    <input type="text" placeholder="เลขบัญชี" value={bankInfo.bankAccountNumber}
                      onChange={(e) => setBankInfo(prev => ({ ...prev, bankAccountNumber: e.target.value }))}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm" />
                    <input type="text" placeholder="ธนาคาร" value={bankInfo.bankName}
                      onChange={(e) => setBankInfo(prev => ({ ...prev, bankName: e.target.value }))}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm" />
                  </div>
                )}
              </CardContent>
            </Card>

            <Button type="submit" disabled={submitting || selectedItems.size === 0} className="w-full h-12 text-base bg-blue-600 hover:bg-blue-700">
              {submitting ? <><Loader2 size={18} className="mr-2 animate-spin" /> กำลังส่งคำขอ...</> : 'ส่งคำขอคืนสินค้า'}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
