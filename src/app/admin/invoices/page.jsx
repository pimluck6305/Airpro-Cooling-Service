'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileText, Receipt, Eye, Loader2 } from 'lucide-react';
import InvoiceViewer from '@/components/InvoiceViewer';

export default function AdminInvoicesPage() {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [filterType, setFilterType] = useState('all');

  useEffect(() => {
    fetchInvoices();
  }, []);

  const fetchInvoices = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/invoices');
      const data = await res.json();
      setInvoices(Array.isArray(data.data) ? data.data : []);
    } catch (error) {
      console.error('Error fetching invoices:', error);
    } finally {
      setLoading(false);
    }
  };

  const filtered = invoices.filter(inv => {
    if (filterType === 'invoice') return inv.documentType !== 'receipt';
    if (filterType === 'receipt') return inv.documentType === 'receipt';
    return true;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="animate-spin text-blue-600" size={40} />
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">ใบกำกับภาษี / ใบเสร็จ</h1>
        <div className="flex gap-2">
          {['all', 'invoice', 'receipt'].map(type => (
            <Button
              key={type}
              variant={filterType === type ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilterType(type)}
            >
              {type === 'all' ? 'ทั้งหมด' : type === 'invoice' ? 'ใบกำกับภาษี' : 'ใบเสร็จ'}
            </Button>
          ))}
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>รายการเอกสาร ({filtered.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {filtered.length === 0 ? (
            <p className="text-slate-500 text-center py-8">ไม่มีเอกสาร</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b bg-gray-50">
                    <th className="text-left p-3">เลขที่</th>
                    <th className="text-left p-3">ประเภท</th>
                    <th className="text-left p-3">ลูกค้า</th>
                    <th className="text-left p-3">ยอดรวม</th>
                    <th className="text-left p-3">วันที่</th>
                    <th className="text-left p-3">สถานะ</th>
                    <th className="text-left p-3">การกระทำ</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((inv) => (
                    <tr key={inv._id} className="border-b hover:bg-gray-50">
                      <td className="p-3 font-mono text-sm">{inv.invoiceNumber}</td>
                      <td className="p-3">
                        <span className={`flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full w-fit ${inv.documentType === 'receipt' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
                          {inv.documentType === 'receipt' ? <><Receipt size={12} /> ใบเสร็จ</> : <><FileText size={12} /> ใบกำกับภาษี</>}
                        </span>
                      </td>
                      <td className="p-3">{inv.customerName || '-'}</td>
                      <td className="p-3 font-semibold text-blue-600">฿{Number(inv.totalAmount).toLocaleString()}</td>
                      <td className="p-3 text-sm">{new Date(inv.invoiceDate).toLocaleDateString('th-TH')}</td>
                      <td className="p-3">
                        <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                          inv.status === 'paid' ? 'bg-green-100 text-green-700' :
                          inv.status === 'issued' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-600'
                        }`}>
                          {inv.status === 'paid' ? 'ชำระแล้ว' : inv.status === 'issued' ? 'ออกแล้ว' : 'ร่าง'}
                        </span>
                      </td>
                      <td className="p-3">
                        <Button size="sm" variant="outline" onClick={() => setSelectedInvoice(inv)}>
                          <Eye size={14} className="mr-1" /> ดู
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {selectedInvoice && (
        <InvoiceViewer
          invoice={selectedInvoice}
          documentType={selectedInvoice.documentType}
          onClose={() => setSelectedInvoice(null)}
        />
      )}
    </div>
  );
}
