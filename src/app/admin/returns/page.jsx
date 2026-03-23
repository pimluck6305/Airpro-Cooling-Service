'use client';

import { useEffect, useState } from 'react';
import { Loader2, Check, X, Eye, User, Phone, Mail, Package, RefreshCw } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const STATUS_COLOR = {
  pending: 'bg-yellow-100 text-yellow-800',
  approved: 'bg-blue-100 text-blue-800',
  rejected: 'bg-red-100 text-red-800',
  shipped: 'bg-purple-100 text-purple-800',
  received: 'bg-indigo-100 text-indigo-800',
  refunded: 'bg-green-100 text-green-800',
  cancelled: 'bg-slate-100 text-slate-600',
};

const STATUS_LABEL = {
  pending: 'รอการอนุมัติ',
  approved: 'อนุมัติแล้ว',
  rejected: 'ปฏิเสธ',
  shipped: 'ส่งคืนแล้ว',
  received: 'ได้รับสินค้าแล้ว',
  refunded: 'คืนเงินแล้ว',
  cancelled: 'ยกเลิก',
};

const REASON_LABEL = {
  defective: 'สินค้าเสีย/ชำรุด',
  damaged: 'สินค้าเสียหาย',
  wrong_item: 'ได้สินค้าผิด',
  not_as_described: 'ไม่ตรงกับคำอธิบาย',
  other: 'อื่นๆ',
};

export default function ReturnsPage() {
  const [returns, setReturns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedReturn, setSelectedReturn] = useState(null);
  const [adminNotes, setAdminNotes] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [refundTransactionId, setRefundTransactionId] = useState('');
  const [updating, setUpdating] = useState(false);
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    fetchReturns();
  }, []);

  const fetchReturns = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/returns');
      const data = await res.json();
      if (data.success) setReturns(data.data || []);
    } catch (error) {
      console.error('Failed to fetch returns:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (returnId, newStatus) => {
    if (newStatus === 'rejected' && !rejectionReason.trim()) {
      alert('กรุณาระบุเหตุผลในการปฏิเสธ');
      return;
    }
    setUpdating(true);
    try {
      const res = await fetch('/api/returns', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          returnId,
          status: newStatus,
          adminNotes,
          rejectionReason: newStatus === 'rejected' ? rejectionReason : undefined,
          refundTransactionId: newStatus === 'refunded' ? refundTransactionId : undefined,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setReturns(prev => prev.map(r => r._id === returnId ? { ...data.data, userId: r.userId } : r));
        setSelectedReturn(prev => prev ? { ...data.data, userId: prev.userId } : null);
        setAdminNotes('');
        setRejectionReason('');
        setRefundTransactionId('');
        alert('อัปเดตสถานะสำเร็จ');
      }
    } catch (error) {
      alert('เกิดข้อผิดพลาด');
    } finally {
      setUpdating(false);
    }
  };

  const filtered = filterStatus === 'all' ? returns : returns.filter(r => r.status === filterStatus);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="animate-spin text-blue-600" size={48} />
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">จัดการการขอคืนสินค้า</h1>
          <p className="text-slate-500 mt-1">ทั้งหมด {returns.length} รายการ</p>
        </div>
        <Button variant="outline" onClick={fetchReturns}>
          <RefreshCw size={16} className="mr-2" /> รีเฟรช
        </Button>
      </div>

      {/* Filter */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {['all', 'pending', 'approved', 'rejected', 'shipped', 'received', 'refunded'].map(s => (
          <button
            key={s}
            onClick={() => setFilterStatus(s)}
            className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
              filterStatus === s
                ? 'bg-blue-600 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {s === 'all' ? `ทั้งหมด (${returns.length})` : `${STATUS_LABEL[s]} (${returns.filter(r => r.status === s).length})`}
          </button>
        ))}
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center text-slate-400">
            <Package size={48} className="mx-auto mb-4 opacity-30" />
            <p>ไม่มีรายการ</p>
          </CardContent>
        </Card>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">เลขที่</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">ลูกค้า</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">เหตุผล</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">สินค้า</th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-slate-700">ยอดคืน</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">วันที่</th>
                <th className="px-4 py-3 text-center text-sm font-semibold text-slate-700">สถานะ</th>
                <th className="px-4 py-3 text-center text-sm font-semibold text-slate-700">จัดการ</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((ret) => (
                <tr key={ret._id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3 text-sm font-mono font-semibold text-slate-800">{ret.returnNumber}</td>
                  <td className="px-4 py-3">
                    <div className="text-sm font-semibold text-slate-900">{ret.userId?.name || 'ไม่ระบุ'}</div>
                    <div className="text-xs text-slate-500">{ret.userId?.email || '-'}</div>
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-600">{REASON_LABEL[ret.reason] || ret.reason}</td>
                  <td className="px-4 py-3 text-sm text-slate-600">{ret.items?.length || 0} รายการ</td>
                  <td className="px-4 py-3 text-sm font-semibold text-right text-blue-600">
                    ฿{Number(ret.refundAmount).toLocaleString('th-TH')}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-500">
                    {new Date(ret.requestDate).toLocaleDateString('th-TH')}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${STATUS_COLOR[ret.status]}`}>
                      {STATUS_LABEL[ret.status]}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <Button
                      size="sm"
                      onClick={() => {
                        setSelectedReturn(ret);
                        setAdminNotes(ret.adminNotes || '');
                        setRejectionReason('');
                        setRefundTransactionId('');
                      }}
                    >
                      <Eye size={14} className="mr-1" /> ดู
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Detail Modal */}
      {selectedReturn && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between rounded-t-2xl">
              <div>
                <h2 className="text-xl font-bold text-slate-900">รายละเอียดการขอคืนสินค้า</h2>
                <p className="text-sm text-slate-500">{selectedReturn.returnNumber}</p>
              </div>
              <button onClick={() => setSelectedReturn(null)} className="p-2 hover:bg-slate-100 rounded-lg">
                <X size={20} />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Status Badge */}
              <div className="flex items-center justify-between">
                <span className={`px-3 py-1.5 rounded-full text-sm font-semibold ${STATUS_COLOR[selectedReturn.status]}`}>
                  {STATUS_LABEL[selectedReturn.status]}
                </span>
                <span className="text-sm text-slate-500">
                  {new Date(selectedReturn.requestDate).toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' })}
                </span>
              </div>

              {/* Customer Info */}
              <div className="bg-slate-50 rounded-xl p-4 space-y-2">
                <h3 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
                  <User size={16} /> ข้อมูลลูกค้า
                </h3>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-slate-500">ชื่อ</p>
                    <p className="font-semibold text-slate-900">{selectedReturn.userId?.name || 'ไม่ระบุ'}</p>
                  </div>
                  <div>
                    <p className="text-slate-500">อีเมล</p>
                    <p className="font-semibold text-slate-900">{selectedReturn.userId?.email || '-'}</p>
                  </div>
                  {selectedReturn.userId?.phone && (
                    <div>
                      <p className="text-slate-500">เบอร์โทร</p>
                      <p className="font-semibold text-slate-900">{selectedReturn.userId.phone}</p>
                    </div>
                  )}
                  <div>
                    <p className="text-slate-500">ยอดคืนเงิน</p>
                    <p className="font-bold text-blue-600 text-base">฿{Number(selectedReturn.refundAmount).toLocaleString('th-TH')}</p>
                  </div>
                </div>
              </div>

              {/* Return Items */}
              <div>
                <h3 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
                  <Package size={16} /> สินค้าที่ขอคืน
                </h3>
                <div className="space-y-2">
                  {selectedReturn.items?.map((item, i) => (
                    <div key={i} className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
                      <div>
                        <p className="font-semibold text-slate-900 text-sm">{item.name}</p>
                        <p className="text-xs text-slate-500">จำนวน {item.quantity} ชิ้น</p>
                      </div>
                      <p className="font-semibold text-blue-600 text-sm">
                        ฿{Number(item.price * item.quantity).toLocaleString('th-TH')}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Reason */}
              <div>
                <h3 className="font-semibold text-slate-900 mb-2">เหตุผล</h3>
                <p className="text-sm font-medium text-slate-700">{REASON_LABEL[selectedReturn.reason]}</p>
                {selectedReturn.reasonDescription && (
                  <p className="text-sm text-slate-600 mt-1 bg-slate-50 p-3 rounded-lg">{selectedReturn.reasonDescription}</p>
                )}
              </div>

              {/* Refund Method */}
              <div>
                <h3 className="font-semibold text-slate-900 mb-2">วิธีคืนเงิน</h3>
                <p className="text-sm text-slate-700">
                  {selectedReturn.refundMethod === 'bank_transfer' ? 'โอนเงินเข้าบัญชี' : 'คืนไปยังวิธีชำระเดิม'}
                </p>
                {selectedReturn.refundMethod === 'bank_transfer' && (
                  <div className="mt-2 bg-slate-50 p-3 rounded-lg text-sm space-y-1">
                    <p><span className="text-slate-500">ธนาคาร:</span> <span className="font-medium">{selectedReturn.bankName}</span></p>
                    <p><span className="text-slate-500">ชื่อบัญชี:</span> <span className="font-medium">{selectedReturn.bankAccountName}</span></p>
                    <p><span className="text-slate-500">เลขบัญชี:</span> <span className="font-mono font-medium">{selectedReturn.bankAccountNumber}</span></p>
                  </div>
                )}
              </div>

              {/* Images */}
              {selectedReturn.images?.length > 0 && (
                <div>
                  <h3 className="font-semibold text-slate-900 mb-3">รูปภาพสินค้า</h3>
                  <div className="grid grid-cols-3 gap-3">
                    {selectedReturn.images.map((img, i) => (
                      <a key={i} href={img} target="_blank" rel="noopener noreferrer">
                        <img src={img} alt={`img-${i}`} className="w-full h-24 object-cover rounded-lg hover:opacity-80 transition-opacity" />
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* Rejection reason (if rejected) */}
              {selectedReturn.status === 'rejected' && selectedReturn.rejectionReason && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-sm font-semibold text-red-900">เหตุผลที่ปฏิเสธ</p>
                  <p className="text-sm text-red-800 mt-1">{selectedReturn.rejectionReason}</p>
                </div>
              )}

              {/* Admin notes (if any) */}
              {selectedReturn.adminNotes && (
                <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-sm font-semibold text-blue-900">หมายเหตุแอดมิน</p>
                  <p className="text-sm text-blue-800 mt-1">{selectedReturn.adminNotes}</p>
                </div>
              )}

              {/* --- Action Area --- */}

              {/* PENDING → อนุมัติ / ปฏิเสธ */}
              {selectedReturn.status === 'pending' && (
                <div className="space-y-4 pt-4 border-t border-slate-200">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">หมายเหตุ (ถึงลูกค้า)</label>
                    <textarea
                      value={adminNotes}
                      onChange={(e) => setAdminNotes(e.target.value)}
                      placeholder="หมายเหตุเพิ่มเติม"
                      className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                      rows="2"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      เหตุผลปฏิเสธ <span className="text-slate-400 font-normal">(กรอกถ้าต้องการปฏิเสธ)</span>
                    </label>
                    <textarea
                      value={rejectionReason}
                      onChange={(e) => setRejectionReason(e.target.value)}
                      placeholder="เหตุผลในการปฏิเสธ"
                      className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-400 text-sm"
                      rows="2"
                    />
                  </div>
                  <div className="flex gap-3">
                    <Button
                      onClick={() => handleUpdateStatus(selectedReturn._id, 'approved')}
                      disabled={updating}
                      className="flex-1 bg-green-600 hover:bg-green-700 flex items-center justify-center gap-2"
                    >
                      {updating ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
                      อนุมัติ
                    </Button>
                    <Button
                      onClick={() => handleUpdateStatus(selectedReturn._id, 'rejected')}
                      disabled={updating}
                      className="flex-1 bg-red-600 hover:bg-red-700 flex items-center justify-center gap-2"
                    >
                      {updating ? <Loader2 size={16} className="animate-spin" /> : <X size={16} />}
                      ปฏิเสธ
                    </Button>
                  </div>
                </div>
              )}

              {/* APPROVED → ยืนยันรับสินค้าคืน */}
              {selectedReturn.status === 'approved' && (
                <div className="space-y-4 pt-4 border-t border-slate-200">
                  <p className="text-sm text-slate-600">เมื่อลูกค้าส่งสินค้าคืนมาแล้ว กดยืนยันรับสินค้า</p>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">หมายเหตุ</label>
                    <textarea
                      value={adminNotes}
                      onChange={(e) => setAdminNotes(e.target.value)}
                      placeholder="หมายเหตุเพิ่มเติม"
                      className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                      rows="2"
                    />
                  </div>
                  <Button
                    onClick={() => handleUpdateStatus(selectedReturn._id, 'received')}
                    disabled={updating}
                    className="w-full bg-indigo-600 hover:bg-indigo-700"
                  >
                    {updating ? <Loader2 size={16} className="animate-spin mr-2" /> : null}
                    ยืนยันรับสินค้าคืนแล้ว
                  </Button>
                </div>
              )}

              {/* RECEIVED → คืนเงิน */}
              {selectedReturn.status === 'received' && (
                <div className="space-y-4 pt-4 border-t border-slate-200">
                  <p className="text-sm text-slate-600">กรอกเลขอ้างอิงการโอนเงินคืน แล้วกดยืนยัน</p>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">เลขที่อ้างอิงการโอนเงิน</label>
                    <Input
                      value={refundTransactionId}
                      onChange={(e) => setRefundTransactionId(e.target.value)}
                      placeholder="เลขที่อ้างอิง"
                    />
                  </div>
                  <Button
                    onClick={() => handleUpdateStatus(selectedReturn._id, 'refunded')}
                    disabled={updating || !refundTransactionId.trim()}
                    className="w-full bg-green-600 hover:bg-green-700"
                  >
                    {updating ? <Loader2 size={16} className="animate-spin mr-2" /> : null}
                    ยืนยันคืนเงินแล้ว
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
