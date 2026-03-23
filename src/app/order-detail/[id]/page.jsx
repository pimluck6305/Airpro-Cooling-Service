'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Loader2, FileText, Receipt, Eye } from 'lucide-react';
import Navbar from '@/components/Navbar';
import InvoiceViewer from '@/components/InvoiceViewer';
import InvoiceOptions from '@/components/InvoiceOptions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function OrderDetailPage() {
  const params = useParams();
  const orderId = params.id;
  const [order, setOrder] = useState(null);
  const [invoice, setInvoice] = useState(null);
  const [receipt, setReceipt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showViewer, setShowViewer] = useState(false);
  const [viewerDoc, setViewerDoc] = useState(null);
  const [invoiceFormData, setInvoiceFormData] = useState({
    issueInvoice: false,
    issueReceipt: false,
  });

  useEffect(() => {
    fetchOrderData();
  }, [orderId]);

  const fetchOrderData = async () => {
    try {
      const res = await fetch(`/api/orders?orderId=${orderId}`);
      const data = await res.json();
      if (data.success && data.data) setOrder(data.data);

      // Fetch all invoices for this order
      const invRes = await fetch(`/api/invoices?orderId=${orderId}&all=true`);
      const invData = await invRes.json();
      if (invData.success && invData.data) {
        if (Array.isArray(invData.data)) {
          invData.data.forEach(doc => {
            if (doc.documentType === 'receipt') setReceipt(doc);
            else setInvoice(doc);
          });
        } else {
          if (invData.data.documentType === 'receipt') setReceipt(invData.data);
          else setInvoice(invData.data);
        }
      }
    } catch (error) {
      console.error('Failed to fetch order:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateDocument = async () => {
    if (!invoiceFormData.issueInvoice && !invoiceFormData.issueReceipt) {
      alert('กรุณาเลือกประเภทเอกสารที่ต้องการ');
      return;
    }
    try {
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      const docType = invoiceFormData.issueReceipt ? 'receipt' : 'invoice';
      const res = await fetch('/api/invoices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId,
          userId: user._id || user.id,
          issueInvoice: true,
          documentType: docType,
          customerName: invoiceFormData.customerName,
          customerEmail: invoiceFormData.customerEmail,
          customerPhone: invoiceFormData.customerPhone,
          customerAddress: invoiceFormData.customerAddress,
          customerTaxId: invoiceFormData.customerTaxId,
        }),
      });
      const data = await res.json();
      if (data.success) {
        if (docType === 'receipt') setReceipt(data.data);
        else setInvoice(data.data);
        alert('สร้างเอกสารสำเร็จ');
      }
    } catch (error) {
      console.error('Failed to create document:', error);
      alert('เกิดข้อผิดพลาด');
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
        <div className="pt-32 text-center">
          <p className="text-slate-600">ไม่พบข้อมูลคำสั่งซื้อ</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <Navbar />

      <div className="pt-28 lg:pt-36 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <h1 className="text-4xl font-bold text-slate-900 mb-8">รายละเอียดคำสั่งซื้อ</h1>

        {/* Order Info */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>ข้อมูลคำสั่งซื้อ</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-slate-600">เลขที่คำสั่งซื้อ</p>
                <p className="font-bold text-slate-900 text-xs break-all">{order._id}</p>
              </div>
              <div>
                <p className="text-sm text-slate-600">สถานะ</p>
                <p className="font-bold text-slate-900">{order.status}</p>
              </div>
              <div>
                <p className="text-sm text-slate-600">จำนวนเงิน</p>
                <p className="font-bold text-blue-600 text-lg">
                  ฿{Number(order.totalAmount).toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                </p>
              </div>
              <div>
                <p className="text-sm text-slate-600">วันที่สั่งซื้อ</p>
                <p className="font-bold text-slate-900">
                  {new Date(order.createdAt).toLocaleDateString('th-TH')}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Documents Section */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText size={24} className="text-blue-600" />
              เอกสารทางการเงิน
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Existing invoice */}
            {invoice && (
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg flex items-center justify-between">
                <div>
                  <p className="text-blue-800 font-semibold flex items-center gap-2">
                    <FileText size={16} /> ใบกำกับภาษี: {invoice.invoiceNumber}
                  </p>
                </div>
                <Button size="sm" onClick={() => { setViewerDoc(invoice); setShowViewer(true); }}>
                  <Eye size={14} className="mr-1" /> ดู
                </Button>
              </div>
            )}

            {/* Existing receipt */}
            {receipt && (
              <div className="p-4 bg-green-50 border border-green-200 rounded-lg flex items-center justify-between">
                <div>
                  <p className="text-green-800 font-semibold flex items-center gap-2">
                    <Receipt size={16} /> ใบเสร็จรับเงิน: {receipt.invoiceNumber}
                  </p>
                </div>
                <Button size="sm" variant="outline" onClick={() => { setViewerDoc(receipt); setShowViewer(true); }}>
                  <Eye size={14} className="mr-1" /> ดู
                </Button>
              </div>
            )}

            {/* Create new document - only show type that hasn't been created */}
            {(!invoice || !receipt) && (
              <div className="space-y-4">
                <InvoiceOptions onInvoiceChange={setInvoiceFormData} />
                <Button
                  onClick={handleCreateDocument}
                  disabled={!invoiceFormData.issueInvoice && !invoiceFormData.issueReceipt}
                  className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300"
                >
                  สร้างเอกสาร
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {showViewer && viewerDoc && (
        <InvoiceViewer
          invoice={viewerDoc}
          documentType={viewerDoc.documentType}
          onClose={() => setShowViewer(false)}
        />
      )}
    </div>
  );
}
