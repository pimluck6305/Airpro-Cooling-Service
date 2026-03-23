'use client';

import { useEffect, useState } from 'react';
import { Loader2, Plus, Trash2, Edit2, Save, X } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function SettingsPage() {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('general');
  const [editingShipping, setEditingShipping] = useState(null);
  const [editingService, setEditingService] = useState(null);
  const [editingPayment, setEditingPayment] = useState(null);
  const [invoiceSettings, setInvoiceSettings] = useState(null);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const res = await fetch('/api/settings');
      const data = await res.json();
      if (data.success) {
        setSettings(data.data);
        setInvoiceSettings(data.data.invoiceSettings || {});
      }
    } catch (error) {
      console.error('Failed to fetch settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });
      const data = await res.json();
      if (data.success) {
        setSettings(data.data);
        alert('บันทึกสำเร็จ');
      }
    } catch (error) {
      console.error('Failed to save settings:', error);
      alert('เกิดข้อผิดพลาด');
    } finally {
      setSaving(false);
    }
  };

  const updateGeneralSettings = (field, value) => {
    setSettings(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const addShippingMethod = () => {
    setSettings(prev => ({
      ...prev,
      shippingMethods: [
        ...prev.shippingMethods,
        { name: '', description: '', basePrice: 0, estimatedDays: '', isActive: true },
      ],
    }));
  };

  const updateShippingMethod = (index, field, value) => {
    const updated = [...settings.shippingMethods];
    updated[index] = { ...updated[index], [field]: value };
    setSettings(prev => ({ ...prev, shippingMethods: updated }));
  };

  const deleteShippingMethod = (index) => {
    setSettings(prev => ({
      ...prev,
      shippingMethods: prev.shippingMethods.filter((_, i) => i !== index),
    }));
  };

  const addService = () => {
    setSettings(prev => ({
      ...prev,
      services: [
        ...prev.services,
        { name: '', description: '', price: 0, estimatedTime: '', isActive: true },
      ],
    }));
  };

  const updateService = (index, field, value) => {
    const updated = [...settings.services];
    updated[index] = { ...updated[index], [field]: value };
    setSettings(prev => ({ ...prev, services: updated }));
  };

  const deleteService = (index) => {
    setSettings(prev => ({
      ...prev,
      services: prev.services.filter((_, i) => i !== index),
    }));
  };

  const addPaymentMethod = () => {
    setSettings(prev => ({
      ...prev,
      paymentMethods: [
        ...prev.paymentMethods,
        { name: '', description: '', icon: '', isActive: true },
      ],
    }));
  };

  const updatePaymentMethod = (index, field, value) => {
    const updated = [...settings.paymentMethods];
    updated[index] = { ...updated[index], [field]: value };
    setSettings(prev => ({ ...prev, paymentMethods: updated }));
  };

  const deletePaymentMethod = (index) => {
    setSettings(prev => ({
      ...prev,
      paymentMethods: prev.paymentMethods.filter((_, i) => i !== index),
    }));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="animate-spin text-blue-600" size={48} />
      </div>
    );
  }

  if (!settings) {
    return <div className="p-6 text-center">ไม่สามารถโหลดข้อมูลได้</div>;
  }

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-slate-900 mb-2">ตั้งค่าระบบ</h1>
        <p className="text-slate-600">จัดการข้อมูลร้าน ค่าบริการ และค่าจัดส่ง</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 border-b border-slate-200 overflow-x-auto">
        {[
          { id: 'general', label: 'ข้อมูลทั่วไป' },
          { id: 'shipping', label: 'ค่าจัดส่ง' },
          { id: 'services', label: 'ค่าบริการ' },
          { id: 'payment', label: 'วิธีชำระเงิน' },
          { id: 'invoice', label: 'ใบกำกับภาษี' },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-3 font-semibold transition-all ${
              activeTab === tab.id
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* General Settings */}
      {activeTab === 'general' && (
        <Card>
          <CardHeader>
            <CardTitle>ข้อมูลทั่วไป</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">ชื่อร้าน</label>
                <Input
                  value={settings.storeName || ''}
                  onChange={(e) => updateGeneralSettings('storeName', e.target.value)}
                  placeholder="ชื่อร้าน"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">เบอร์โทรศัพท์</label>
                <Input
                  value={settings.storePhone || ''}
                  onChange={(e) => updateGeneralSettings('storePhone', e.target.value)}
                  placeholder="เบอร์โทรศัพท์"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">อีเมล</label>
                <Input
                  value={settings.storeEmail || ''}
                  onChange={(e) => updateGeneralSettings('storeEmail', e.target.value)}
                  placeholder="อีเมล"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">อัตราภาษี (%)</label>
                <Input
                  type="number"
                  value={settings.taxRate || 0}
                  onChange={(e) => updateGeneralSettings('taxRate', parseFloat(e.target.value))}
                  placeholder="0"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">ที่อยู่ร้าน</label>
              <textarea
                value={settings.storeAddress || ''}
                onChange={(e) => updateGeneralSettings('storeAddress', e.target.value)}
                placeholder="ที่อยู่ร้าน"
                rows="3"
                className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Google Map URL</label>
              <p className="text-xs text-slate-500 mb-2">
                ไปที่ Google Maps → คลิกปุ่มแชร์ → คัดลอก URL ของแผนที่
              </p>
              <Input
                value={settings.googleMapUrl || ''}
                onChange={(e) => updateGeneralSettings('googleMapUrl', e.target.value)}
                placeholder="https://www.google.com/maps/place/..."
              />
            </div>

            {settings.googleMapUrl && (
              <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                <p className="text-sm font-semibold text-slate-700 mb-3">ตัวอย่าง</p>
                <a 
                  href={settings.googleMapUrl} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:text-blue-700 underline text-sm break-all"
                >
                  {settings.googleMapUrl}
                </a>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Shipping Methods */}
      {activeTab === 'shipping' && (
        <div className="space-y-6">
          {settings.shippingMethods?.map((method, index) => (
            <Card key={index}>
              <CardContent className="pt-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">ชื่อวิธีจัดส่ง</label>
                    <Input
                      value={method.name}
                      onChange={(e) => updateShippingMethod(index, 'name', e.target.value)}
                      placeholder="เช่น ส่งธรรมชาติ"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">ค่าจัดส่ง (บาท)</label>
                    <Input
                      type="number"
                      value={method.basePrice}
                      onChange={(e) => updateShippingMethod(index, 'basePrice', parseFloat(e.target.value))}
                      placeholder="0"
                    />
                  </div>
                </div>
                <button
                  onClick={() => deleteShippingMethod(index)}
                  className="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 size={16} /> ลบ
                </button>
              </CardContent>
            </Card>
          ))}
          <Button onClick={addShippingMethod} className="w-full">
            <Plus size={16} className="mr-2" /> เพิ่มวิธีจัดส่ง
          </Button>
        </div>
      )}

      {/* Services */}
      {activeTab === 'services' && (
        <div className="space-y-6">
          {settings.services?.map((service, index) => (
            <Card key={index}>
              <CardContent className="pt-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">ชื่อบริการ</label>
                    <Input
                      value={service.name}
                      onChange={(e) => updateService(index, 'name', e.target.value)}
                      placeholder="เช่น ล้างเครื่องปรับอากาศ"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">ราคา (บาท)</label>
                    <Input
                      type="number"
                      value={service.price}
                      onChange={(e) => updateService(index, 'price', parseFloat(e.target.value))}
                      placeholder="0"
                    />
                  </div>
                </div>
                <button
                  onClick={() => deleteService(index)}
                  className="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 size={16} /> ลบ
                </button>
              </CardContent>
            </Card>
          ))}
          <Button onClick={addService} className="w-full">
            <Plus size={16} className="mr-2" /> เพิ่มบริการ
          </Button>
        </div>
      )}

      {/* Payment Methods */}
      {activeTab === 'payment' && (
        <div className="space-y-6">
          {settings.paymentMethods?.map((method, index) => (
            <Card key={index}>
              <CardContent className="pt-6 space-y-6">
                {/* Basic Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">ชื่อวิธีชำระเงิน</label>
                    <Input
                      value={method.name}
                      onChange={(e) => updatePaymentMethod(index, 'name', e.target.value)}
                      placeholder="เช่น PromptPay, ธนาคาร, บัตรเครดิต"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">ประเภทการชำระเงิน</label>
                    <select
                      value={method.paymentType || 'manual'}
                      onChange={(e) => updatePaymentMethod(index, 'paymentType', e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="manual">โอนเงินสด (Manual Transfer)</option>
                      <option value="qr">QR PromptPay</option>
                      <option value="api">API Gateway (Stripe, Omise)</option>
                    </select>
                  </div>
                </div>

                {/* Payment Format Preview */}
                <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                  <h4 className="font-semibold text-slate-900 mb-3">รูปแบบการแสดงผล</h4>
                  {method.paymentType === 'manual' && (
                    <div className="bg-white rounded-lg p-4 border border-green-200">
                      <div className="flex items-start gap-3">
                        <div className="text-3xl">🏦</div>
                        <div className="flex-1">
                          <h5 className="font-bold text-slate-900">{method.name || 'ชื่อวิธีชำระเงิน'}</h5>
                          <div className="mt-3 space-y-2 text-sm">
                            <div className="flex justify-between">
                              <span className="text-slate-600">ธนาคาร:</span>
                              <span className="font-semibold">{method.bankName || '-'}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-slate-600">เลขบัญชี:</span>
                              <span className="font-mono font-semibold">{method.bankAccountNumber || '-'}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-slate-600">ชื่อบัญชี:</span>
                              <span className="font-semibold">{method.bankAccountName || '-'}</span>
                            </div>
                          </div>
                          <button className="mt-3 w-full bg-blue-50 hover:bg-blue-100 text-blue-600 py-2 rounded text-sm font-semibold transition-colors">
                            📤 อัปโหลดสลิปการโอนเงิน
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                  {method.paymentType === 'qr' && (
                    <div className="bg-white rounded-lg p-4 border border-blue-200">
                      <div className="flex items-start gap-3">
                        <div className="text-3xl">📱</div>
                        <div className="flex-1">
                          <h5 className="font-bold text-slate-900">{method.name || 'ชื่อวิธีชำระเงิน'}</h5>
                          <div className="mt-3 flex justify-center">
                            {method.qrCodeUrl ? (
                              <img src={method.qrCodeUrl} alt="QR" className="w-32 h-32 border border-slate-200 rounded" />
                            ) : (
                              <div className="w-32 h-32 bg-slate-100 border border-slate-300 rounded flex items-center justify-center text-slate-400 text-xs">
                                ไม่มี QR Code
                              </div>
                            )}
                          </div>
                          <div className="mt-3 text-sm">
                            <div className="flex justify-between">
                              <span className="text-slate-600">เบอร์โทร:</span>
                              <span className="font-mono font-semibold">{method.promptpayPhone || '-'}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                  {method.paymentType === 'api' && (
                    <div className="bg-white rounded-lg p-4 border border-purple-200">
                      <div className="flex items-start gap-3">
                        <div className="text-3xl">💳</div>
                        <div className="flex-1">
                          <h5 className="font-bold text-slate-900">{method.name || 'ชื่อวิธีชำระเงิน'}</h5>
                          <div className="mt-3 space-y-2 text-sm">
                            <div className="flex justify-between">
                              <span className="text-slate-600">Gateway:</span>
                              <span className="font-semibold capitalize">{method.gatewayName || '-'}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-slate-600">Environment:</span>
                              <span className={`px-2 py-1 rounded text-xs font-bold ${
                                method.environment === 'production'
                                  ? 'bg-red-100 text-red-700'
                                  : 'bg-yellow-100 text-yellow-700'
                              }`}>
                                {method.environment === 'production' ? 'Production' : 'Sandbox'}
                              </span>
                            </div>
                          </div>
                          <button className="mt-3 w-full bg-purple-600 hover:bg-purple-700 text-white py-2 rounded text-sm font-semibold transition-colors">
                            ชำระเงินผ่าน {method.name || 'Gateway'}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Manual Transfer Section */}
                {method.paymentType === 'manual' && (
                  <div className="p-4 bg-green-50 rounded-lg border border-green-200 space-y-4">
                    <h4 className="font-semibold text-slate-900">ข้อมูลบัญชีธนาคาร (โอนเงินสด)</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2">ชื่อธนาคาร *</label>
                        <Input
                          value={method.bankName || ''}
                          onChange={(e) => updatePaymentMethod(index, 'bankName', e.target.value)}
                          placeholder="เช่น ธนาคารกรุงไทย"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2">สาขา</label>
                        <Input
                          value={method.bankBranch || ''}
                          onChange={(e) => updatePaymentMethod(index, 'bankBranch', e.target.value)}
                          placeholder="สาขา"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2">ชื่อเจ้าของบัญชี *</label>
                        <Input
                          value={method.bankAccountName || ''}
                          onChange={(e) => updatePaymentMethod(index, 'bankAccountName', e.target.value)}
                          placeholder="ชื่อเจ้าของบัญชี"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2">เลขบัญชี *</label>
                        <Input
                          value={method.bankAccountNumber || ''}
                          onChange={(e) => updatePaymentMethod(index, 'bankAccountNumber', e.target.value)}
                          placeholder="เลขบัญชี"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2">ประเภทบัญชี</label>
                        <select
                          value={method.bankAccountType || ''}
                          onChange={(e) => updatePaymentMethod(index, 'bankAccountType', e.target.value)}
                          className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                          <option value="">-- เลือกประเภท --</option>
                          <option value="savings">ออมทรัพย์</option>
                          <option value="current">กระแสรายวัน</option>
                          <option value="other">อื่นๆ</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                {/* QR PromptPay Section */}
                {method.paymentType === 'qr' && (
                  <div className="p-4 bg-blue-50 rounded-lg border border-blue-200 space-y-4">
                    <h4 className="font-semibold text-slate-900">ข้อมูล QR PromptPay</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2">เบอร์โทรศัพท์ PromptPay *</label>
                        <Input
                          value={method.promptpayPhone || ''}
                          onChange={(e) => updatePaymentMethod(index, 'promptpayPhone', e.target.value)}
                          placeholder="0xxxxxxxxx"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2">ชื่อบัญชี</label>
                        <Input
                          value={method.promptpayName || ''}
                          onChange={(e) => updatePaymentMethod(index, 'promptpayName', e.target.value)}
                          placeholder="ชื่อบัญชี PromptPay"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">URL รูป QR Code</label>
                      <Input
                        value={method.qrCodeUrl || ''}
                        onChange={(e) => updatePaymentMethod(index, 'qrCodeUrl', e.target.value)}
                        placeholder="https://example.com/qr-code.png"
                      />
                    </div>
                  </div>
                )}

                {/* API Gateway Section */}
                {method.paymentType === 'api' && (
                  <div className="p-4 bg-purple-50 rounded-lg border border-purple-200 space-y-4">
                    <h4 className="font-semibold text-slate-900">ข้อมูล API Gateway</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2">ชื่อ Gateway *</label>
                        <select
                          value={method.gatewayName || ''}
                          onChange={(e) => updatePaymentMethod(index, 'gatewayName', e.target.value)}
                          className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                          <option value="">-- เลือก Gateway --</option>
                          <option value="stripe">Stripe</option>
                          <option value="omise">Omise</option>
                          <option value="2c2p">2C2P</option>
                          <option value="paypal">PayPal</option>
                          <option value="other">อื่นๆ</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2">Environment</label>
                        <select
                          value={method.environment || 'sandbox'}
                          onChange={(e) => updatePaymentMethod(index, 'environment', e.target.value)}
                          className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                          <option value="sandbox">Sandbox (ทดสอบ)</option>
                          <option value="production">Production (จริง)</option>
                        </select>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2">Public Key / Merchant ID *</label>
                        <Input
                          type="password"
                          value={method.publicKey || ''}
                          onChange={(e) => updatePaymentMethod(index, 'publicKey', e.target.value)}
                          placeholder="Public Key หรือ Merchant ID"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2">Secret Key / API Key *</label>
                        <Input
                          type="password"
                          value={method.secretKey || ''}
                          onChange={(e) => updatePaymentMethod(index, 'secretKey', e.target.value)}
                          placeholder="Secret Key หรือ API Key"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">Webhook URL (ถ้ามี)</label>
                      <Input
                        value={method.webhookUrl || ''}
                        onChange={(e) => updatePaymentMethod(index, 'webhookUrl', e.target.value)}
                        placeholder="https://example.com/api/webhook/payment"
                      />
                    </div>
                  </div>
                )}

                {/* General Details */}
                <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 space-y-4">
                  <h4 className="font-semibold text-slate-900">ข้อมูลเพิ่มเติม</h4>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">หมายเหตุ/คำแนะนำ</label>
                    <textarea
                      value={method.notes || ''}
                      onChange={(e) => updatePaymentMethod(index, 'notes', e.target.value)}
                      placeholder="หมายเหตุเพิ่มเติมเกี่ยวกับวิธีชำระเงิน"
                      className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      rows="2"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={method.isActive || false}
                      onChange={(e) => updatePaymentMethod(index, 'isActive', e.target.checked)}
                      className="w-4 h-4"
                    />
                    <label className="text-sm font-semibold text-slate-700">เปิดใช้งาน</label>
                  </div>
                </div>

                <button
                  onClick={() => deletePaymentMethod(index)}
                  className="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 size={16} /> ลบ
                </button>
              </CardContent>
            </Card>
          ))}
          <Button onClick={addPaymentMethod} className="w-full">
            <Plus size={16} className="mr-2" /> เพิ่มวิธีชำระเงิน
          </Button>
        </div>
      )}

      {/* Invoice Settings */}
      {activeTab === 'invoice' && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>หัวกระดาษใบกำกับภาษี / ใบเสร็จ</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">ชื่อร้าน / บริษัท</label>
                  <Input
                    value={settings.invoiceSettings?.storeName || ''}
                    onChange={(e) => setSettings(prev => ({ ...prev, invoiceSettings: { ...prev.invoiceSettings, storeName: e.target.value } }))}
                    placeholder="ชื่อร้าน"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">เลขประจำตัวผู้เสียภาษี</label>
                  <Input
                    value={settings.invoiceSettings?.storeTaxId || ''}
                    onChange={(e) => setSettings(prev => ({ ...prev, invoiceSettings: { ...prev.invoiceSettings, storeTaxId: e.target.value } }))}
                    placeholder="เลขประจำตัวผู้เสียภาษี 13 หลัก"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">เบอร์โทรศัพท์</label>
                  <Input
                    value={settings.invoiceSettings?.storePhone || ''}
                    onChange={(e) => setSettings(prev => ({ ...prev, invoiceSettings: { ...prev.invoiceSettings, storePhone: e.target.value } }))}
                    placeholder="เบอร์โทรศัพท์"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">อีเมล</label>
                  <Input
                    value={settings.invoiceSettings?.storeEmail || ''}
                    onChange={(e) => setSettings(prev => ({ ...prev, invoiceSettings: { ...prev.invoiceSettings, storeEmail: e.target.value } }))}
                    placeholder="อีเมล"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">ที่อยู่</label>
                <textarea
                  value={settings.invoiceSettings?.storeAddress || ''}
                  onChange={(e) => setSettings(prev => ({ ...prev, invoiceSettings: { ...prev.invoiceSettings, storeAddress: e.target.value } }))}
                  placeholder="ที่อยู่ร้าน"
                  rows="3"
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">URL โลโก้</label>
                <Input
                  value={settings.invoiceSettings?.logoUrl || ''}
                  onChange={(e) => setSettings(prev => ({ ...prev, invoiceSettings: { ...prev.invoiceSettings, logoUrl: e.target.value } }))}
                  placeholder="https://..."
                />
                {settings.invoiceSettings?.logoUrl && (
                  <img src={settings.invoiceSettings.logoUrl} alt="logo preview" className="mt-2 h-16 object-contain border rounded p-1" />
                )}
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">หมายเหตุท้ายเอกสาร</label>
                <textarea
                  value={settings.invoiceSettings?.receiptFooterNote || ''}
                  onChange={(e) => setSettings(prev => ({ ...prev, invoiceSettings: { ...prev.invoiceSettings, receiptFooterNote: e.target.value } }))}
                  placeholder="เช่น ขอบคุณที่ใช้บริการ"
                  rows="2"
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>ตั้งค่าเลขที่เอกสาร</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Prefix ใบกำกับภาษี</label>
                  <Input
                    value={settings.invoiceSettings?.invoicePrefix || 'INV'}
                    onChange={(e) => setSettings(prev => ({ ...prev, invoiceSettings: { ...prev.invoiceSettings, invoicePrefix: e.target.value } }))}
                    placeholder="INV"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">เลขเริ่มต้นใบกำกับภาษี</label>
                  <Input
                    type="number"
                    value={settings.invoiceSettings?.invoiceCurrentNumber || 1000}
                    onChange={(e) => setSettings(prev => ({ ...prev, invoiceSettings: { ...prev.invoiceSettings, invoiceCurrentNumber: parseInt(e.target.value) } }))}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Prefix ใบเสร็จ</label>
                  <Input
                    value={settings.invoiceSettings?.receiptPrefix || 'REC'}
                    onChange={(e) => setSettings(prev => ({ ...prev, invoiceSettings: { ...prev.invoiceSettings, receiptPrefix: e.target.value } }))}
                    placeholder="REC"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">เลขเริ่มต้นใบเสร็จ</label>
                  <Input
                    type="number"
                    value={settings.invoiceSettings?.receiptCurrentNumber || 1000}
                    onChange={(e) => setSettings(prev => ({ ...prev, invoiceSettings: { ...prev.invoiceSettings, receiptCurrentNumber: parseInt(e.target.value) } }))}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <div className="mt-8 flex gap-4">
        <Button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3"
        >
          {saving ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />}
          {saving ? 'กำลังบันทึก...' : 'บันทึก'}
        </Button>
      </div>
    </div>
  );
}
