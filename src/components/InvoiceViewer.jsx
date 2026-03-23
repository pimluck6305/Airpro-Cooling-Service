'use client';

import { useRef } from 'react';
import { Printer, X, FileText, Receipt } from 'lucide-react';
import { Button } from '@/components/ui/button';

// Helper: แปลงตัวเลขเป็นคำอ่านภาษาไทย
function numberToThaiText(num) {
  const thaiDigits = ['ศูนย์','หนึ่ง','สอง','สาม','สี่','ห้า','หก','เจ็ด','แปด','เก้า'];
  const thaiUnits = ['','สิบ','ร้อย','พัน','หมื่น','แสน','ล้าน'];
  if (num === 0) return 'ศูนย์บาทถ้วน';
  const [intPart, decPart] = num.toFixed(2).split('.');
  let result = '';
  const digits = intPart.split('').reverse();
  for (let i = digits.length - 1; i >= 0; i--) {
    const d = parseInt(digits[i]);
    if (d === 0) continue;
    if (i === 0 && d === 1 && digits.length > 1) { result += 'เอ็ด'; }
    else if (i === 1 && d === 2) { result += 'ยี่สิบ'; }
    else if (i === 1 && d === 1) { result += 'สิบ'; }
    else { result += thaiDigits[d] + thaiUnits[i]; }
  }
  result += 'บาท';
  const dec = parseInt(decPart);
  if (dec === 0) { result += 'ถ้วน'; }
  else {
    const decDigits = decPart.split('').reverse();
    for (let i = decDigits.length - 1; i >= 0; i--) {
      const d = parseInt(decDigits[i]);
      if (d === 0) continue;
      if (i === 0 && d === 1 && decDigits.length > 1) { result += 'เอ็ด'; }
      else if (i === 1 && d === 2) { result += 'ยี่สิบ'; }
      else if (i === 1 && d === 1) { result += 'สิบ'; }
      else { result += thaiDigits[d] + thaiUnits[i]; }
    }
    result += 'สตางค์';
  }
  return result;
}

const PRINT_STYLES = `
  @page { size: A4 portrait; margin: 10mm; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'Sarabun', 'Tahoma', sans-serif; font-size: 11px; color: #000; }
  .inv-page { width: 190mm; max-height: 277mm; overflow: hidden; padding: 0; }
  .inv-title { text-align: center; font-size: 14px; font-weight: bold; margin-bottom: 2px; }
  .inv-store-name { text-align: center; font-size: 12px; font-weight: bold; margin-bottom: 1px; }
  .inv-store-addr { text-align: center; font-size: 10px; margin-bottom: 1px; }
  .inv-store-tax { text-align: center; font-size: 10px; margin-bottom: 6px; }
  .inv-info-table { width: 100%; border-collapse: collapse; margin-bottom: 6px; }
  .inv-info-table td { border: 1px solid #000; padding: 3px 6px; font-size: 10px; vertical-align: top; }
  .inv-info-label { font-weight: bold; width: 80px; }
  .inv-items-table { width: 100%; border-collapse: collapse; }
  .inv-items-table th { border: 1px solid #000; padding: 4px 6px; font-size: 10px; font-weight: bold; background: #f5f5f5; text-align: center; }
  .inv-items-table td { border: 1px solid #000; padding: 3px 6px; font-size: 10px; vertical-align: top; }
  .inv-items-table .col-no { width: 30px; text-align: center; }
  .inv-items-table .col-desc { }
  .inv-items-table .col-qty { width: 40px; text-align: center; }
  .inv-items-table .col-unit { width: 45px; text-align: center; }
  .inv-items-table .col-price { width: 75px; text-align: right; }
  .inv-items-table .col-amount { width: 80px; text-align: right; }
  .inv-summary { width: 100%; border-collapse: collapse; }
  .inv-summary td { border: 1px solid #000; padding: 3px 6px; font-size: 10px; }
  .inv-summary .label { text-align: right; font-weight: bold; }
  .inv-summary .value { text-align: right; width: 80px; }
  .inv-footer { margin-top: 10px; text-align: center; font-size: 9px; color: #666; }
  .inv-sign { margin-top: 12px; display: flex; justify-content: space-between; }
  .inv-sign-box { text-align: center; font-size: 10px; }
  .inv-sign-line { width: 120px; border-bottom: 1px dotted #000; display: inline-block; margin-bottom: 2px; }
  .text-right { text-align: right; }
  .text-center { text-align: center; }
  .font-bold { font-weight: bold; }
  @media print { button { display: none !important; } }
`;

export default function InvoiceViewer({ invoice, onClose, documentType = 'invoice' }) {
  const printRef = useRef();
  const isReceipt = documentType === 'receipt' || invoice?.documentType === 'receipt';
  const title = isReceipt ? 'ใบเสร็จรับเงิน' : 'ใบเสร็จรับเงิน/ใบกำกับภาษี';

  const handlePrint = () => {
    const content = printRef.current.innerHTML;
    const win = window.open('', '', 'height=900,width=800');
    win.document.write(`<html><head><title>${title}</title><style>${PRINT_STYLES}</style></head><body>${content}</body></html>`);
    win.document.close();
    win.print();
  };

  if (!invoice) return null;

  const fmtNum = (n) => Number(n).toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const fmtDate = (d) => new Date(d).toLocaleDateString('th-TH', { day: 'numeric', month: 'numeric', year: 'numeric' });

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Toolbar */}
        <div className="sticky top-0 bg-white border-b border-slate-200 p-4 flex items-center justify-between z-10">
          <div className="flex items-center gap-2">
            {isReceipt ? <Receipt size={20} className="text-green-600" /> : <FileText size={20} className="text-blue-600" />}
            <h2 className="text-xl font-bold text-slate-900">{isReceipt ? 'ใบเสร็จรับเงิน' : 'ใบกำกับภาษี'}</h2>
          </div>
          <div className="flex items-center gap-2">
            <Button onClick={handlePrint} className={`flex items-center gap-2 ${isReceipt ? 'bg-green-600 hover:bg-green-700' : 'bg-blue-600 hover:bg-blue-700'}`}>
              <Printer size={16} /> พิมพ์
            </Button>
            <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-lg"><X size={24} /></button>
          </div>
        </div>

        {/* ===== Printable Content ===== */}
        <div ref={printRef} style={{ padding: '24px', background: '#fff' }}>
          <div className="inv-page">

            {/* ===== ใบกำกับภาษี (แบบฟอร์มทางการ) ===== */}
            {!isReceipt && (
              <>
                {/* Document Title */}
                <div style={{ textAlign: 'center', marginBottom: '6px' }}>
                  <div style={{ fontSize: '15px', fontWeight: 'bold' }}>ใบเสร็จรับเงิน/ใบกำกับภาษี</div>
                  <div style={{ fontSize: '12px', fontWeight: 'bold', marginTop: '2px' }}>{invoice.invoiceHeader?.storeName}</div>
                  <div style={{ fontSize: '10px' }}>{invoice.invoiceHeader?.storeAddress}</div>
                  {invoice.invoiceHeader?.storeTaxId && (
                    <div style={{ fontSize: '10px' }}>เลขประจำตัวผู้เสียภาษี {invoice.invoiceHeader.storeTaxId}</div>
                  )}
                </div>

                {/* Customer & Invoice Info Table */}
                <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '6px' }}>
                  <tbody>
                    <tr>
                      <td style={{ border: '1px solid #000', padding: '3px 6px', fontSize: '10px', width: '50%' }}>
                        <span style={{ fontWeight: 'bold' }}>ชื่อลูกค้า</span> {invoice.customerName}
                      </td>
                      <td style={{ border: '1px solid #000', padding: '3px 6px', fontSize: '10px', width: '25%' }}>
                        <span style={{ fontWeight: 'bold' }}>วันที่</span> {fmtDate(invoice.invoiceDate)}
                      </td>
                      <td style={{ border: '1px solid #000', padding: '3px 6px', fontSize: '10px', width: '25%' }} rowSpan="2">
                        <span style={{ fontWeight: 'bold' }}>เลขที่ใบกำกับภาษี</span><br/>{invoice.invoiceNumber}
                      </td>
                    </tr>
                    <tr>
                      <td style={{ border: '1px solid #000', padding: '3px 6px', fontSize: '10px' }}>
                        <span style={{ fontWeight: 'bold' }}>ที่อยู่</span> {invoice.customerAddress || '-'}
                      </td>
                      <td style={{ border: '1px solid #000', padding: '3px 6px', fontSize: '10px' }}>
                        <span style={{ fontWeight: 'bold' }}>โทร</span> {invoice.customerPhone || '-'}
                      </td>
                    </tr>
                    <tr>
                      <td style={{ border: '1px solid #000', padding: '3px 6px', fontSize: '10px' }} colSpan="3">
                        <span style={{ fontWeight: 'bold' }}>เลขประจำตัวผู้เสียภาษี</span> {invoice.customerTaxId || '-'}
                      </td>
                    </tr>
                  </tbody>
                </table>

                {/* Items Table */}
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>
                      <th style={{ border: '1px solid #000', padding: '4px 6px', fontSize: '10px', fontWeight: 'bold', background: '#f5f5f5', textAlign: 'center', width: '35px' }}>ลำดับที่</th>
                      <th style={{ border: '1px solid #000', padding: '4px 6px', fontSize: '10px', fontWeight: 'bold', background: '#f5f5f5', textAlign: 'center' }}>รายการ</th>
                      <th style={{ border: '1px solid #000', padding: '4px 6px', fontSize: '10px', fontWeight: 'bold', background: '#f5f5f5', textAlign: 'center', width: '45px' }}>จำนวน</th>
                      <th style={{ border: '1px solid #000', padding: '4px 6px', fontSize: '10px', fontWeight: 'bold', background: '#f5f5f5', textAlign: 'center', width: '50px' }}>หน่วย</th>
                      <th style={{ border: '1px solid #000', padding: '4px 6px', fontSize: '10px', fontWeight: 'bold', background: '#f5f5f5', textAlign: 'center', width: '80px' }}>ราคาหน่วย</th>
                      <th style={{ border: '1px solid #000', padding: '4px 6px', fontSize: '10px', fontWeight: 'bold', background: '#f5f5f5', textAlign: 'center', width: '85px' }}>จำนวนเงิน</th>
                    </tr>
                  </thead>
                  <tbody>
                    {invoice.items?.map((item, index) => (
                      <tr key={index}>
                        <td style={{ border: '1px solid #000', padding: '3px 6px', fontSize: '10px', textAlign: 'center' }}>{index + 1}</td>
                        <td style={{ border: '1px solid #000', padding: '3px 6px', fontSize: '10px' }}>{item.name}</td>
                        <td style={{ border: '1px solid #000', padding: '3px 6px', fontSize: '10px', textAlign: 'center' }}>{item.quantity}</td>
                        <td style={{ border: '1px solid #000', padding: '3px 6px', fontSize: '10px', textAlign: 'center' }}>เครื่อง</td>
                        <td style={{ border: '1px solid #000', padding: '3px 6px', fontSize: '10px', textAlign: 'right' }}>{fmtNum(item.price)}</td>
                        <td style={{ border: '1px solid #000', padding: '3px 6px', fontSize: '10px', textAlign: 'right' }}>{fmtNum(item.total)}</td>
                      </tr>
                    ))}
                    {/* Empty rows to fill space */}
                    {Array.from({ length: Math.max(0, 8 - (invoice.items?.length || 0)) }).map((_, i) => (
                      <tr key={`empty-${i}`}>
                        <td style={{ border: '1px solid #000', padding: '3px 6px', fontSize: '10px', height: '20px' }}>&nbsp;</td>
                        <td style={{ border: '1px solid #000', padding: '3px 6px', fontSize: '10px' }}>&nbsp;</td>
                        <td style={{ border: '1px solid #000', padding: '3px 6px', fontSize: '10px' }}>&nbsp;</td>
                        <td style={{ border: '1px solid #000', padding: '3px 6px', fontSize: '10px' }}>&nbsp;</td>
                        <td style={{ border: '1px solid #000', padding: '3px 6px', fontSize: '10px' }}>&nbsp;</td>
                        <td style={{ border: '1px solid #000', padding: '3px 6px', fontSize: '10px' }}>&nbsp;</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {/* Summary */}
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <tbody>
                    <tr>
                      <td style={{ border: '1px solid #000', padding: '4px 8px', fontSize: '10px', textAlign: 'center' }} colSpan="2">
                        ({numberToThaiText(invoice.totalAmount || 0)})
                      </td>
                      <td style={{ border: '1px solid #000', padding: '4px 8px', fontSize: '10px', textAlign: 'right', fontWeight: 'bold' }}>มูลค่าสินค้า</td>
                      <td style={{ border: '1px solid #000', padding: '4px 8px', fontSize: '10px', textAlign: 'right', width: '85px' }}>{fmtNum(invoice.subtotal)}</td>
                    </tr>
                    {invoice.taxRate > 0 && (
                      <tr>
                        <td style={{ border: '1px solid #000', padding: '4px 8px', fontSize: '10px' }} colSpan="2" rowSpan="2">&nbsp;</td>
                        <td style={{ border: '1px solid #000', padding: '4px 8px', fontSize: '10px', textAlign: 'right', fontWeight: 'bold' }}>ภาษี {invoice.taxRate}%</td>
                        <td style={{ border: '1px solid #000', padding: '4px 8px', fontSize: '10px', textAlign: 'right' }}>{fmtNum(invoice.taxAmount)}</td>
                      </tr>
                    )}
                    <tr>
                      {!(invoice.taxRate > 0) && <td style={{ border: '1px solid #000', padding: '4px 8px', fontSize: '10px' }} colSpan="2">&nbsp;</td>}
                      <td style={{ border: '1px solid #000', padding: '4px 8px', fontSize: '11px', textAlign: 'right', fontWeight: 'bold' }}>รวมเงิน</td>
                      <td style={{ border: '1px solid #000', padding: '4px 8px', fontSize: '11px', textAlign: 'right', fontWeight: 'bold' }}>{fmtNum(invoice.totalAmount)}</td>
                    </tr>
                  </tbody>
                </table>

                {/* Signature */}
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '20px', paddingTop: '10px' }}>
                  <div style={{ textAlign: 'center', fontSize: '10px' }}>
                    <div style={{ width: '140px', borderBottom: '1px dotted #000', marginBottom: '4px', display: 'inline-block' }}>&nbsp;</div>
                    <div>ผู้รับเงิน</div>
                  </div>
                  <div style={{ textAlign: 'center', fontSize: '10px' }}>
                    <div style={{ width: '140px', borderBottom: '1px dotted #000', marginBottom: '4px', display: 'inline-block' }}>&nbsp;</div>
                    <div>ผู้จ่ายเงิน</div>
                  </div>
                </div>
              </>
            )}

            {/* ===== ใบเสร็จรับเงิน ===== */}
            {isReceipt && (
              <>
                <div style={{ textAlign: 'center', marginBottom: '6px' }}>
                  <div style={{ fontSize: '15px', fontWeight: 'bold' }}>ใบเสร็จรับเงิน</div>
                  <div style={{ fontSize: '12px', fontWeight: 'bold', marginTop: '2px' }}>{invoice.invoiceHeader?.storeName}</div>
                  <div style={{ fontSize: '10px' }}>{invoice.invoiceHeader?.storeAddress}</div>
                  <div style={{ fontSize: '10px' }}>โทร: {invoice.invoiceHeader?.storePhone}</div>
                </div>

                <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '6px' }}>
                  <tbody>
                    <tr>
                      <td style={{ border: '1px solid #000', padding: '3px 6px', fontSize: '10px', width: '50%' }}>
                        <span style={{ fontWeight: 'bold' }}>ผู้ชำระเงิน</span> {invoice.customerName}
                      </td>
                      <td style={{ border: '1px solid #000', padding: '3px 6px', fontSize: '10px', width: '25%' }}>
                        <span style={{ fontWeight: 'bold' }}>วันที่</span> {fmtDate(invoice.invoiceDate)}
                      </td>
                      <td style={{ border: '1px solid #000', padding: '3px 6px', fontSize: '10px', width: '25%' }}>
                        <span style={{ fontWeight: 'bold' }}>เลขที่</span> {invoice.invoiceNumber}
                      </td>
                    </tr>
                    {invoice.customerPhone && (
                      <tr>
                        <td style={{ border: '1px solid #000', padding: '3px 6px', fontSize: '10px' }} colSpan="3">
                          <span style={{ fontWeight: 'bold' }}>โทร</span> {invoice.customerPhone}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>

                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>
                      <th style={{ border: '1px solid #000', padding: '4px 6px', fontSize: '10px', fontWeight: 'bold', background: '#f5f5f5', textAlign: 'center', width: '35px' }}>ลำดับ</th>
                      <th style={{ border: '1px solid #000', padding: '4px 6px', fontSize: '10px', fontWeight: 'bold', background: '#f5f5f5', textAlign: 'center' }}>รายการ</th>
                      <th style={{ border: '1px solid #000', padding: '4px 6px', fontSize: '10px', fontWeight: 'bold', background: '#f5f5f5', textAlign: 'center', width: '45px' }}>จำนวน</th>
                      <th style={{ border: '1px solid #000', padding: '4px 6px', fontSize: '10px', fontWeight: 'bold', background: '#f5f5f5', textAlign: 'center', width: '80px' }}>ราคา</th>
                      <th style={{ border: '1px solid #000', padding: '4px 6px', fontSize: '10px', fontWeight: 'bold', background: '#f5f5f5', textAlign: 'center', width: '85px' }}>รวม</th>
                    </tr>
                  </thead>
                  <tbody>
                    {invoice.items?.map((item, index) => (
                      <tr key={index}>
                        <td style={{ border: '1px solid #000', padding: '3px 6px', fontSize: '10px', textAlign: 'center' }}>{index + 1}</td>
                        <td style={{ border: '1px solid #000', padding: '3px 6px', fontSize: '10px' }}>{item.name}</td>
                        <td style={{ border: '1px solid #000', padding: '3px 6px', fontSize: '10px', textAlign: 'center' }}>{item.quantity}</td>
                        <td style={{ border: '1px solid #000', padding: '3px 6px', fontSize: '10px', textAlign: 'right' }}>{fmtNum(item.price)}</td>
                        <td style={{ border: '1px solid #000', padding: '3px 6px', fontSize: '10px', textAlign: 'right' }}>{fmtNum(item.total)}</td>
                      </tr>
                    ))}
                    {Array.from({ length: Math.max(0, 8 - (invoice.items?.length || 0)) }).map((_, i) => (
                      <tr key={`empty-${i}`}>
                        <td style={{ border: '1px solid #000', padding: '3px 6px', fontSize: '10px', height: '20px' }}>&nbsp;</td>
                        <td style={{ border: '1px solid #000', padding: '3px 6px', fontSize: '10px' }}>&nbsp;</td>
                        <td style={{ border: '1px solid #000', padding: '3px 6px', fontSize: '10px' }}>&nbsp;</td>
                        <td style={{ border: '1px solid #000', padding: '3px 6px', fontSize: '10px' }}>&nbsp;</td>
                        <td style={{ border: '1px solid #000', padding: '3px 6px', fontSize: '10px' }}>&nbsp;</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <tbody>
                    <tr>
                      <td style={{ border: '1px solid #000', padding: '4px 8px', fontSize: '10px', textAlign: 'center' }}>
                        ({numberToThaiText(invoice.totalAmount || 0)})
                      </td>
                      <td style={{ border: '1px solid #000', padding: '4px 8px', fontSize: '11px', textAlign: 'right', fontWeight: 'bold' }}>ยอดชำระทั้งสิ้น</td>
                      <td style={{ border: '1px solid #000', padding: '4px 8px', fontSize: '11px', textAlign: 'right', fontWeight: 'bold', width: '85px' }}>{fmtNum(invoice.totalAmount)}</td>
                    </tr>
                  </tbody>
                </table>

                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '20px' }}>
                  <div style={{ textAlign: 'center', fontSize: '10px' }}>
                    <div style={{ width: '140px', borderBottom: '1px dotted #000', marginBottom: '4px', display: 'inline-block' }}>&nbsp;</div>
                    <div>ผู้รับเงิน</div>
                  </div>
                  <div style={{ textAlign: 'center', fontSize: '10px' }}>
                    <div style={{ width: '140px', borderBottom: '1px dotted #000', marginBottom: '4px', display: 'inline-block' }}>&nbsp;</div>
                    <div>ผู้จ่ายเงิน</div>
                  </div>
                </div>

                <div style={{ textAlign: 'center', marginTop: '10px', fontSize: '9px', color: '#666' }}>
                  {invoice.invoiceHeader?.receiptFooterNote || 'ขอบคุณที่ใช้บริการ'}
                </div>
              </>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}
