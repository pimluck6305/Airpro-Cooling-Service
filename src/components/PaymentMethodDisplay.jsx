'use client';

import { useState } from 'react';
import { Upload, Copy, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function PaymentMethodDisplay({ method, onSlipUpload }) {
  const [copied, setCopied] = useState(false);
  const [uploading, setUploading] = useState(false);

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSlipUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (data.success) {
        onSlipUpload?.(data.url);
      }
    } catch (error) {
      console.error('Upload error:', error);
    } finally {
      setUploading(false);
    }
  };

  // Manual Transfer
  if (method.paymentType === 'manual') {
    return (
      <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-6 border border-green-200 space-y-4">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-12 h-12 bg-green-600 rounded-full flex items-center justify-center text-white text-xl">
            🏦
          </div>
          <div>
            <h3 className="font-bold text-slate-900">{method.name}</h3>
            <p className="text-sm text-slate-600">{method.description}</p>
          </div>
        </div>

        <div className="space-y-3 bg-white rounded-xl p-4">
          {method.bankName && (
            <div className="flex justify-between items-center">
              <span className="text-sm text-slate-600">ธนาคาร:</span>
              <span className="font-semibold text-slate-900">{method.bankName}</span>
            </div>
          )}
          {method.bankBranch && (
            <div className="flex justify-between items-center">
              <span className="text-sm text-slate-600">สาขา:</span>
              <span className="font-semibold text-slate-900">{method.bankBranch}</span>
            </div>
          )}
          {method.bankAccountName && (
            <div className="flex justify-between items-center">
              <span className="text-sm text-slate-600">ชื่อบัญชี:</span>
              <span className="font-semibold text-slate-900">{method.bankAccountName}</span>
            </div>
          )}
          {method.bankAccountNumber && (
            <div className="flex justify-between items-center gap-2">
              <span className="text-sm text-slate-600">เลขบัญชี:</span>
              <div className="flex items-center gap-2">
                <span className="font-mono font-bold text-slate-900">{method.bankAccountNumber}</span>
                <button
                  onClick={() => copyToClipboard(method.bankAccountNumber)}
                  className="p-1 hover:bg-slate-100 rounded transition-colors"
                >
                  {copied ? <Check size={16} className="text-green-600" /> : <Copy size={16} className="text-slate-400" />}
                </button>
              </div>
            </div>
          )}
          {method.bankAccountType && (
            <div className="flex justify-between items-center">
              <span className="text-sm text-slate-600">ประเภท:</span>
              <span className="font-semibold text-slate-900">{method.bankAccountType}</span>
            </div>
          )}
        </div>

        <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
          <label className="flex items-center justify-center gap-2 cursor-pointer">
            <Upload size={18} className="text-blue-600" />
            <span className="text-sm font-semibold text-blue-600">
              {uploading ? 'กำลังอัปโหลด...' : 'อัปโหลดสลิปการโอนเงิน'}
            </span>
            <input
              type="file"
              accept="image/*,.pdf"
              onChange={handleSlipUpload}
              disabled={uploading}
              className="hidden"
            />
          </label>
        </div>

        {method.notes && (
          <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-lg">{method.notes}</p>
        )}
      </div>
    );
  }

  // QR PromptPay
  if (method.paymentType === 'qr') {
    return (
      <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-2xl p-6 border border-blue-200 space-y-4">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center text-white text-xl">
            📱
          </div>
          <div>
            <h3 className="font-bold text-slate-900">{method.name}</h3>
            <p className="text-sm text-slate-600">{method.description}</p>
          </div>
        </div>

        {method.qrCodeUrl && (
          <div className="flex justify-center">
            <div className="bg-white p-4 rounded-xl border border-blue-200">
              <img
                src={method.qrCodeUrl}
                alt="QR Code"
                className="w-48 h-48 object-contain"
              />
            </div>
          </div>
        )}

        <div className="space-y-2 bg-white rounded-xl p-4">
          {method.promptpayPhone && (
            <div className="flex justify-between items-center gap-2">
              <span className="text-sm text-slate-600">เบอร์โทร:</span>
              <div className="flex items-center gap-2">
                <span className="font-mono font-bold text-slate-900">{method.promptpayPhone}</span>
                <button
                  onClick={() => copyToClipboard(method.promptpayPhone)}
                  className="p-1 hover:bg-slate-100 rounded transition-colors"
                >
                  {copied ? <Check size={16} className="text-green-600" /> : <Copy size={16} className="text-slate-400" />}
                </button>
              </div>
            </div>
          )}
          {method.promptpayName && (
            <div className="flex justify-between items-center">
              <span className="text-sm text-slate-600">ชื่อบัญชี:</span>
              <span className="font-semibold text-slate-900">{method.promptpayName}</span>
            </div>
          )}
        </div>

        {method.notes && (
          <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-lg">{method.notes}</p>
        )}
      </div>
    );
  }

  // API Gateway
  if (method.paymentType === 'api') {
    return (
      <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-6 border border-purple-200 space-y-4">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-12 h-12 bg-purple-600 rounded-full flex items-center justify-center text-white text-xl">
            💳
          </div>
          <div>
            <h3 className="font-bold text-slate-900">{method.name}</h3>
            <p className="text-sm text-slate-600">{method.description}</p>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-purple-200">
          <div className="flex justify-between items-center mb-3">
            <span className="text-sm font-semibold text-slate-700">Gateway:</span>
            <span className="font-semibold text-slate-900 capitalize">{method.gatewayName}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm font-semibold text-slate-700">Environment:</span>
            <span className={`px-3 py-1 rounded-full text-xs font-bold ${
              method.environment === 'production'
                ? 'bg-red-100 text-red-700'
                : 'bg-yellow-100 text-yellow-700'
            }`}>
              {method.environment === 'production' ? 'Production' : 'Sandbox (ทดสอบ)'}
            </span>
          </div>
        </div>

        <Button className="w-full bg-purple-600 hover:bg-purple-700 text-white">
          ชำระเงินผ่าน {method.name}
        </Button>

        {method.notes && (
          <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-lg">{method.notes}</p>
        )}
      </div>
    );
  }

  return null;
}
