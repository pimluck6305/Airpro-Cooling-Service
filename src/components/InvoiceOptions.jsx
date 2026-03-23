'use client';

import { useState, useEffect } from 'react';
import { FileText, Receipt, ExternalLink } from 'lucide-react';
import Link from 'next/link';

export default function InvoiceOptions({ onInvoiceChange, defaultData }) {
  const [selectedType, setSelectedType] = useState('');

  const hasProfileData = defaultData && (defaultData.companyName || defaultData.taxId);

  const handleSelectType = (type) => {
    setSelectedType(type);
    if (onInvoiceChange) {
      onInvoiceChange({
        issueInvoice: type === 'invoice',
        issueReceipt: type === 'receipt',
        customerName: defaultData?.companyName || '',
        customerEmail: defaultData?.email || '',
        customerPhone: defaultData?.phone || '',
        customerAddress: defaultData?.address || '',
        customerTaxId: defaultData?.taxId || '',
      });
    }
  };

  // Notify parent when defaultData changes and type is already selected
  useEffect(() => {
    if (defaultData && selectedType) {
      onInvoiceChange({
        issueInvoice: selectedType === 'invoice',
        issueReceipt: selectedType === 'receipt',
        customerName: defaultData.companyName || '',
        customerEmail: defaultData.email || '',
        customerPhone: defaultData.phone || '',
        customerAddress: defaultData.address || '',
        customerTaxId: defaultData.taxId || '',
      });
    }
  }, [defaultData]);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
      <div className="flex items-center gap-3 mb-4">
        <FileText size={24} className="text-blue-600" />
        <h3 className="text-lg font-bold text-slate-900">เลือกประเภทเอกสาร</h3>
      </div>

      <div className="space-y-3">
        <label className={`flex items-center gap-3 cursor-pointer p-4 rounded-xl hover:bg-slate-50 transition-colors border ${selectedType === 'invoice' ? 'border-blue-500 bg-blue-50' : 'border-slate-200'}`}>
          <input type="radio" name="documentType" checked={selectedType === 'invoice'} onChange={() => handleSelectType('invoice')} className="w-5 h-5 text-blue-600" />
          <div className="flex items-center gap-2">
            <FileText size={18} className="text-blue-500" />
            <div>
              <p className="font-semibold text-slate-900">ใบกำกับภาษี</p>
              <p className="text-xs text-slate-500">สำหรับนิติบุคคลหรือผู้ต้องการใช้ลดหย่อนภาษี</p>
            </div>
          </div>
        </label>

        <label className={`flex items-center gap-3 cursor-pointer p-4 rounded-xl hover:bg-slate-50 transition-colors border ${selectedType === 'receipt' ? 'border-green-500 bg-green-50' : 'border-slate-200'}`}>
          <input type="radio" name="documentType" checked={selectedType === 'receipt'} onChange={() => handleSelectType('receipt')} className="w-5 h-5 text-green-600" />
          <div className="flex items-center gap-2">
            <Receipt size={18} className="text-green-500" />
            <div>
              <p className="font-semibold text-slate-900">ใบเสร็จรับเงิน</p>
              <p className="text-xs text-slate-500">เอกสารยืนยันการชำระเงิน</p>
            </div>
          </div>
        </label>
      </div>

      {selectedType === 'invoice' && (
        <div className="mt-6 pt-6 border-t border-slate-200">
          <div className="flex items-center justify-between mb-4">
            <span className="font-semibold text-slate-900">ข้อมูลสำหรับใบกำกับภาษี</span>
            <Link href="/profile" className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1">
              <ExternalLink size={14} /> แก้ไขที่โปรไฟล์
            </Link>
          </div>

          {hasProfileData ? (
            <div className="space-y-3 bg-slate-50 rounded-xl p-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <p className="text-xs text-slate-500 mb-1">ชื่อลูกค้า / บริษัท</p>
                  <p className="text-sm font-medium text-slate-900">{defaultData.companyName || '-'}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 mb-1">เลขประจำตัวผู้เสียภาษี</p>
                  <p className="text-sm font-medium text-slate-900">{defaultData.taxId || '-'}</p>
                </div>
              </div>
              <div>
                <p className="text-xs text-slate-500 mb-1">ที่อยู่</p>
                <p className="text-sm font-medium text-slate-900">{defaultData.address || '-'}</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-xs text-slate-500 mb-1">เบอร์โทรศัพท์</p>
                  <p className="text-sm font-medium text-slate-900">{defaultData.phone || '-'}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 mb-1">อีเมล</p>
                  <p className="text-sm font-medium text-slate-900">{defaultData.email || '-'}</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-center">
              <p className="text-sm text-amber-700 mb-2">ยังไม่มีข้อมูลสำหรับใบกำกับภาษี</p>
              <Link href="/profile" className="text-sm font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1">
                <ExternalLink size={14} /> ไปกรอกข้อมูลที่หน้าโปรไฟล์
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
