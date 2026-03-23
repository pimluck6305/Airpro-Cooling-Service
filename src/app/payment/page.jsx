"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { QRCodeCanvas } from "qrcode.react";
import generatePayload from "promptpay-qr";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { 
  CheckCircle2, Copy, Clock, UploadCloud, 
  Download, ChevronLeft, ShieldCheck, Loader2 
} from "lucide-react";

function PaymentContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  
  const orderId = searchParams.get("orderId");
  const amount = parseFloat(searchParams.get("amount") || "0");
  
  const [qrCode, setQrCode] = useState("");
  const [timeLeft, setTimeLeft] = useState(900);
  const [copied, setCopied] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState(null);
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [slipImage, setSlipImage] = useState(null); 
  const [file, setFile] = useState(null); 
  const [isSubmitting, setIsSubmitting] = useState(false); 

  const shopInfo = {
    phoneNumber: "0968862156", 
    name: "บริษัท แอร์โปร จำกัด (Airpro Co., Ltd.)",
    bankName: "PromptPay"
  };

  useEffect(() => {
    fetchPaymentMethods();
  }, []);

  const fetchPaymentMethods = async () => {
    try {
      const res = await fetch('/api/settings');
      const data = await res.json();
      if (data.success && data.data.paymentMethods) {
        const activeMethods = data.data.paymentMethods.filter(m => m.isActive);
        setPaymentMethods(activeMethods);
        if (activeMethods.length > 0) {
          setSelectedPaymentMethod(activeMethods[0]);
        }
      }
    } catch (error) {
      console.error('Error fetching payment methods:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedPaymentMethod?.promptpayPhone && amount > 0) {
      const payload = generatePayload(selectedPaymentMethod.promptpayPhone, { amount });
      setQrCode(payload);
    }
  }, [selectedPaymentMethod, amount]);

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const handleCopy = () => {
    const textToCopy = selectedPaymentMethod?.promptpayPhone || selectedPaymentMethod?.bankAccountNumber || '';
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      setSlipImage(URL.createObjectURL(selectedFile)); 
    }
  };

  const handleConfirmPayment = async () => {
    if (!file || !orderId) return;

    setIsSubmitting(true);
    const formData = new FormData();
    formData.append("slip", file);
    formData.append("orderId", orderId);

    try {
      const res = await fetch("/api/payment/confirm", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (res.ok) {
        if (data.pendingVerification) {
          alert("แจ้งชำระเงินเรียบร้อย! รอแอดมินตรวจสอบสลิป");
        } else {
          alert("ตรวจสอบสลิปสำเร็จ! แจ้งชำระเงินเรียบร้อย ขอบคุณที่ใช้บริการ");
        }
        router.push("/"); 
      } else {
        alert(data.error || "เกิดข้อผิดพลาด");
      }
    } catch (error) {
      alert("ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้");
    } finally {
      setIsSubmitting(false);
    }
  };

  const downloadQR = () => {
    const canvas = document.getElementById("promptpay-qr");
    if (canvas) {
      const pngUrl = canvas.toDataURL("image/png").replace("image/png", "image/octet-stream");
      let downloadLink = document.createElement("a");
      downloadLink.href = pngUrl;
      downloadLink.download = `payment_order_${orderId}.png`;
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);
    }
  };

  if (!orderId) return <div className="min-h-screen flex items-center justify-center text-slate-400">ไม่พบข้อมูลออเดอร์</div>;

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] font-sans pb-20">
        <Navbar />
        <div className="pt-28 lg:pt-36 max-w-xl mx-auto px-4 flex items-center justify-center min-h-screen">
          <Loader2 className="animate-spin text-blue-600" size={40} />
        </div>
      </div>
    );
  }

  if (paymentMethods.length === 0) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] font-sans pb-20">
        <Navbar />
        <div className="pt-28 lg:pt-36 max-w-xl mx-auto px-4">
          <div className="bg-white rounded-[2rem] shadow-xl border border-slate-100 p-8 text-center">
            <p className="text-slate-500">ยังไม่มีวิธีชำระเงินที่เปิดใช้งาน</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-sans pb-20">
      <Navbar />
      
      <div className="pt-28 lg:pt-36 max-w-xl mx-auto px-4">
        
        <button onClick={() => router.back()} className="flex items-center text-slate-500 hover:text-slate-800 mb-6 transition-colors">
          <ChevronLeft size={20} /> กลับไปหน้าก่อนหน้า
        </button>

        <div className="bg-white rounded-[2rem] shadow-xl border border-slate-100 overflow-hidden relative">
          
          <div className="bg-slate-900 text-white p-4 flex justify-between items-center">
            <div className="flex items-center gap-2 text-sm font-medium">
              <Clock size={16} className="text-yellow-400" /> 
              กรุณาชำระเงินภายใน
            </div>
            <div className="font-mono font-bold text-lg text-yellow-400 bg-white/10 px-3 py-1 rounded-lg">
              {formatTime(timeLeft)}
            </div>
          </div>

          <div className="p-6 md:p-8">
            <div className="text-center mb-8">
              <h1 className="text-2xl font-bold text-slate-900">เลือกวิธีชำระเงิน</h1>
              <p className="text-slate-500 mt-1 text-sm">ออเดอร์หมายเลข <span className="font-mono font-medium text-slate-700">#{orderId}</span></p>
            </div>

            {/* Payment Methods Selection */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
              {paymentMethods.map((method) => (
                <button
                  key={method.name}
                  onClick={() => setSelectedPaymentMethod(method)}
                  className={`p-4 rounded-xl border-2 transition-all text-left ${
                    selectedPaymentMethod?.name === method.name
                      ? 'border-blue-600 bg-blue-50'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <p className="font-bold text-slate-900">{method.name}</p>
                  <p className="text-xs text-slate-500 mt-1">{method.description}</p>
                </button>
              ))}
            </div>

            <Separator className="mb-8" />

            <div className="flex flex-col items-center">
              {/* PromptPay Payment */}
              {selectedPaymentMethod?.promptpayPhone && (
                <>
                  <div className="p-4 bg-white border-2 border-blue-600/20 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] mb-4 relative group">
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-white px-3 py-1 rounded-full border border-slate-100 shadow-sm">
                       <img src="https://upload.wikimedia.org/wikipedia/commons/c/c5/PromptPay-logo.png" className="h-6 w-auto" alt="PromptPay" />
                    </div>
                    
                    {qrCode && (
                      <QRCodeCanvas 
                        id="promptpay-qr"
                        value={qrCode} 
                        size={220} 
                        level="M" 
                        imageSettings={{
                          src: "/logo-icon.png", 
                          x: undefined,
                          y: undefined,
                          height: 24,
                          width: 24,
                          excavate: true,
                        }}
                      />
                    )}
                  </div>

                  <button onClick={downloadQR} className="text-xs font-medium text-blue-600 flex items-center gap-1 hover:underline mb-6">
                    <Download size={14} /> บันทึกรูป QR Code
                  </button>

                  <div className="flex flex-col items-center mb-8 w-full">
                    <span className="text-slate-400 text-sm">ยอดชำระทั้งหมด</span>
                    <span className="text-4xl font-black text-slate-900 tracking-tight mt-1">
                      ฿{amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </span>
                  </div>

                  <Separator className="mb-8" />

                  <div className="w-full space-y-4 mb-8">
                    <div className="bg-slate-50 p-4 rounded-xl flex justify-between items-center border border-slate-100">
                      <div className="flex flex-col">
                        <span className="text-xs text-slate-400">PromptPay ID / เบอร์โทรศัพท์</span>
                        <span className="font-mono font-bold text-lg text-slate-700 tracking-wide">{selectedPaymentMethod.promptpayPhone}</span>
                      </div>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={handleCopy}
                        className={`h-9 px-4 transition-all ${copied ? 'bg-green-50 text-green-600 border-green-200' : 'bg-white'}`}
                      >
                        {copied ? <CheckCircle2 size={16} /> : <Copy size={16} />}
                        <span className="ml-2">{copied ? "คัดลอกแล้ว" : "คัดลอก"}</span>
                      </Button>
                    </div>
                  </div>
                </>
              )}

              {/* Bank Transfer Payment */}
              {selectedPaymentMethod?.bankAccountNumber && (
                <>
                  <div className="flex flex-col items-center mb-8 w-full">
                    <span className="text-slate-400 text-sm">ยอดชำระทั้งหมด</span>
                    <span className="text-4xl font-black text-slate-900 tracking-tight mt-1">
                      ฿{amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </span>
                  </div>

                  <Separator className="mb-8" />

                  <div className="w-full space-y-4 mb-8">
                    {selectedPaymentMethod.bankName && (
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-slate-500">ธนาคาร</span>
                        <span className="font-bold text-slate-900">{selectedPaymentMethod.bankName}</span>
                      </div>
                    )}
                    {selectedPaymentMethod.bankBranch && (
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-slate-500">สาขา</span>
                        <span className="font-bold text-slate-900">{selectedPaymentMethod.bankBranch}</span>
                      </div>
                    )}
                    {selectedPaymentMethod.bankAccountName && (
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-slate-500">ชื่อบัญชี</span>
                        <span className="font-bold text-slate-900">{selectedPaymentMethod.bankAccountName}</span>
                      </div>
                    )}
                    <div className="bg-slate-50 p-4 rounded-xl flex justify-between items-center border border-slate-100">
                      <div className="flex flex-col">
                        <span className="text-xs text-slate-400">เลขบัญชี</span>
                        <span className="font-mono font-bold text-lg text-slate-700 tracking-wide">{selectedPaymentMethod.bankAccountNumber}</span>
                      </div>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={handleCopy}
                        className={`h-9 px-4 transition-all ${copied ? 'bg-green-50 text-green-600 border-green-200' : 'bg-white'}`}
                      >
                        {copied ? <CheckCircle2 size={16} /> : <Copy size={16} />}
                        <span className="ml-2">{copied ? "คัดลอกแล้ว" : "คัดลอก"}</span>
                      </Button>
                    </div>
                  </div>
                </>
              )}

              {/* Other Payment Methods */}
              {!selectedPaymentMethod?.promptpayPhone && !selectedPaymentMethod?.bankAccountNumber && (
                <>
                  <div className="flex flex-col items-center mb-8 w-full">
                    <span className="text-slate-400 text-sm">ยอดชำระทั้งหมด</span>
                    <span className="text-4xl font-black text-slate-900 tracking-tight mt-1">
                      ฿{amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </span>
                  </div>

                  <Separator className="mb-8" />

                  {selectedPaymentMethod?.details && (
                    <div className="w-full mb-8 p-4 bg-slate-50 rounded-xl border border-slate-100">
                      <p className="text-sm text-slate-700 whitespace-pre-wrap">{selectedPaymentMethod.details}</p>
                    </div>
                  )}
                </>
              )}

              <div className="w-full mb-8">
                <label className="text-sm font-bold text-slate-900 mb-3 block">แนบหลักฐานการโอนเงิน (Slip)</label>
                <div className="relative group">
                  <input 
                    type="file" 
                    accept="image/*" 
                    onChange={handleFileChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                  />
                  <div className={`border-2 border-dashed rounded-2xl h-32 flex flex-col items-center justify-center transition-all
                    ${slipImage ? 'border-blue-500 bg-blue-50/30' : 'border-slate-200 bg-slate-50 group-hover:bg-slate-100'}`}
                  >
                    {slipImage ? (
                      <div className="flex items-center gap-3">
                        <img src={slipImage} className="w-12 h-16 object-cover rounded shadow-sm border border-white" />
                        <span className="text-sm font-medium text-blue-600">แนบสลิปเรียบร้อยแล้ว</span>
                        <Button size="icon" variant="ghost" className="h-8 w-8 text-red-400 z-20" onClick={(e) => { e.preventDefault(); setSlipImage(null); setFile(null); }}>
                          <span className="text-xl">×</span>
                        </Button>
                      </div>
                    ) : (
                      <>
                        <UploadCloud size={24} className="text-slate-400 mb-2" />
                        <p className="text-sm text-slate-500 font-medium">คลิกเพื่ออัปโหลดสลิป</p>
                        <p className="text-xs text-slate-400">หรือลากไฟล์มาวางที่นี่</p>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="w-full space-y-3">
                <Button 
                  className={`w-full h-14 rounded-xl text-lg font-bold shadow-lg transition-all
                    ${slipImage 
                      ? 'bg-slate-900 hover:bg-slate-800 text-white hover:translate-y-[-2px] shadow-slate-900/20' 
                      : 'bg-slate-200 text-slate-400 cursor-not-allowed'}`}
                  disabled={!slipImage || isSubmitting} 
                  onClick={handleConfirmPayment}
                >
                  {isSubmitting ? (
                    <>
                        <Loader2 className="mr-2 animate-spin" /> กำลังส่งข้อมูล...
                    </>
                  ) : (
                    <>
                        <CheckCircle2 className="mr-2" size={20} /> ยืนยันการแจ้งชำระเงิน
                    </>
                  )}
                </Button>
                
                <p className="text-center text-xs text-slate-400 flex items-center justify-center gap-1 mt-2">
                  <ShieldCheck size={12} /> ข้อมูลการชำระเงินของคุณปลอดภัย
                </p>
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PaymentPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <PaymentContent />
    </Suspense>
  );
}
