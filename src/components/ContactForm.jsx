"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Send, MapPin, CheckCircle2, Lock } from "lucide-react";

export default function ContactForm() {
    const searchParams = useSearchParams();

    const subjectParam = searchParams.get("subject");
    const serviceParam = searchParams.get("service");

    const autoSubject = subjectParam || (serviceParam ? `สนใจจองคิว: ${serviceParam}` : "");

    const [formData, setFormData] = useState({
        name: "",
        phone: "",
        email: "",
        subject: autoSubject, 
        message: "",
        latitude: null,
        longitude: null
    });
    
    const [loading, setLoading] = useState(false);
    const [locationStatus, setLocationStatus] = useState("idle");

    // อัปเดตเมื่อ URL เปลี่ยน
    useEffect(() => {
        if (autoSubject) {
            setFormData(prev => ({ ...prev, subject: autoSubject }));
        }
    }, [autoSubject]);

    const handleGetLocation = () => {
        if (!navigator.geolocation) {
            alert("เบราว์เซอร์ของคุณไม่รองรับการระบุตำแหน่ง");
            return;
        }
        setLocationStatus("loading");
        navigator.geolocation.getCurrentPosition(
            (position) => {
                setFormData(prev => ({
                    ...prev,
                    latitude: position.coords.latitude,
                    longitude: position.coords.longitude
                }));
                setLocationStatus("success");
            },
            (error) => {
                console.error("Error getting location:", error);
                alert("ไม่สามารถดึงตำแหน่งได้ กรุณาเปิด GPS หรืออนุญาตการเข้าถึง");
                setLocationStatus("error");
            }
        );
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const res = await fetch("/api/contact", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });

            if (res.ok) {
                alert("ส่งข้อความเรียบร้อยแล้ว! เจ้าหน้าที่จะรีบติดต่อกลับ");
                setFormData({ 
                    name: "", phone: "", email: "", 
                    subject: autoSubject,
                    message: "", latitude: null, longitude: null 
                });
                setLocationStatus("idle");
            } else {
                const data = await res.json();
                alert(data.error || "เกิดข้อผิดพลาด");
            }
        } catch (error) {
            alert("เชื่อมต่อเซิร์ฟเวอร์ไม่ได้");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-white p-8 md:p-10 rounded-[2.5rem] shadow-sm border border-slate-100 h-full">
            <h3 className="text-xl font-bold text-slate-900 mb-6">ส่งข้อความถึงเรา</h3>
            
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-600">ชื่อผู้ติดต่อ *</label>
                        <Input required name="name" value={formData.name} onChange={handleChange} placeholder="คุณ..." className="rounded-xl bg-slate-50 border-slate-200" />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-600">เบอร์โทรศัพท์ *</label>
                        <Input required name="phone" value={formData.phone} onChange={handleChange} placeholder="08x-xxx-xxxx" className="rounded-xl bg-slate-50 border-slate-200" />
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-600">อีเมล (ถ้ามี)</label>
                    <Input type="email" name="email" value={formData.email} onChange={handleChange} placeholder="example@email.com" className="rounded-xl bg-slate-50 border-slate-200" />
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-600 flex items-center gap-2">
                        หัวข้อเรื่อง *
                        {autoSubject && <Lock size={12} className="text-slate-400" />}
                    </label>
                    
                    <Input 
                        required 
                        name="subject" 
                        value={formData.subject} 
                        onChange={handleChange} 
                        placeholder="เช่น สนใจล้างแอร์, สอบถามราคา..." 
                        readOnly={!!autoSubject} 
                        className={`rounded-xl border-slate-200 transition-colors ${
                            autoSubject 
                                ? "bg-slate-100 text-slate-500 cursor-not-allowed focus-visible:ring-0" 
                                : "bg-slate-50"
                        }`} 
                    />
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-600">ข้อความ *</label>
                    <Textarea required name="message" value={formData.message} onChange={handleChange} placeholder="รายละเอียดเพิ่มเติม..." className="min-h-[120px] rounded-xl bg-slate-50 border-slate-200" />
                </div>

                <div className="pt-2">
                    {locationStatus === "success" ? (
                        <div className="flex items-center gap-2 text-green-600 text-sm bg-green-50 p-3 rounded-xl border border-green-100">
                            <CheckCircle2 size={18} />
                            <span>แนบตำแหน่งเรียบร้อยแล้ว ({formData.latitude?.toFixed(4)}, {formData.longitude?.toFixed(4)})</span>
                            <button type="button" onClick={() => { setLocationStatus("idle"); setFormData(prev => ({...prev, latitude: null, longitude: null})) }} className="text-slate-400 underline text-xs ml-auto">ยกเลิก</button>
                        </div>
                    ) : (
                        <button
                            type="button"
                            onClick={handleGetLocation}
                            disabled={locationStatus === "loading"}
                            className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 p-3 rounded-xl transition-colors w-full justify-center border border-blue-100 border-dashed"
                        >
                            {locationStatus === "loading" ? <Loader2 className="animate-spin" size={18} /> : <MapPin size={18} />}
                            {locationStatus === "loading" ? "กำลังค้นหาตำแหน่ง..." : "แนบตำแหน่งปัจจุบัน (GPS) เพื่อให้ช่างเดินทางไปถูก"}
                        </button>
                    )}
                </div>

                <Button type="submit" disabled={loading} className="w-full bg-slate-900 hover:bg-slate-800 text-white rounded-xl h-12 mt-4 text-base font-medium shadow-lg shadow-slate-200">
                    {loading ? <Loader2 className="animate-spin mr-2" /> : <Send className="mr-2 h-5 w-5" />}
                    ส่งข้อความ
                </Button>
            </form>
        </div>
    );
}