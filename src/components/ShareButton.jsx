"use client";

import { useState } from "react";
import { Share2, Check, Copy, Link as LinkIcon, X } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ShareButton() {
    const [showModal, setShowModal] = useState(false);
    const [copied, setCopied] = useState(false);

    const handleCopyLink = () => {
        if (typeof window === "undefined") return;
        const currentUrl = window.location.href;
        navigator.clipboard.writeText(currentUrl)
            .then(() => {
                setCopied(true);
                setTimeout(() => {
                    setCopied(false);
                    setShowModal(false);
                }, 1500);
            })
            .catch((err) => {
                console.error("Failed to copy:", err);
                alert("ไม่สามารถคัดลอกลิงก์ได้");
            });
    };

    const handleShare = async () => {
        if (typeof window === "undefined") return;
        const currentUrl = window.location.href;
        
        if (navigator.share) {
            try {
                await navigator.share({
                    title: document.title,
                    url: currentUrl,
                });
            } catch (err) {
                console.error("Error sharing:", err);
            }
        } else {
            handleCopyLink();
        }
    };

    return (
        <>
            <Button
                variant="outline"
                size="icon"
                onClick={() => setShowModal(true)}
                className={`h-14 w-14 rounded-2xl border-slate-200 transition-all shrink-0 
            ${copied
                        ? "bg-green-50 text-green-600 border-green-200 hover:bg-green-100"
                        : "hover:bg-blue-50 hover:text-blue-500 hover:border-blue-200"
                    }`}
                title="แชร์ลิงก์หน้านี้"
            >
                {copied ? <Check size={24} /> : <Share2 size={24} />}
            </Button>

            {showModal && (
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-white rounded-3xl shadow-2xl shadow-slate-900/20 p-8 max-w-md w-full space-y-6 animate-in zoom-in-95 duration-300 border border-slate-100">
                        <div className="flex justify-between items-center">
                            <h3 className="text-2xl font-black text-slate-900">แชร์ลิงก์นี้</h3>
                            <button
                                onClick={() => setShowModal(false)}
                                className="p-2 hover:bg-slate-100 rounded-full transition-colors"
                            >
                                <X size={20} className="text-slate-400" />
                            </button>
                        </div>

                        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-4 border border-blue-100">
                            <p className="text-xs text-blue-600 font-bold uppercase tracking-wide mb-2">ลิงก์ของหน้านี้</p>
                            <div className="flex items-center gap-2">
                                <input
                                    type="text"
                                    value={typeof window !== "undefined" ? window.location.href : ""}
                                    readOnly
                                    className="flex-1 bg-white border border-blue-200 rounded-lg px-3 py-2 text-xs text-slate-600 font-mono focus:outline-none focus:ring-2 focus:ring-blue-400"
                                />
                                <Button
                                    onClick={handleCopyLink}
                                    size="sm"
                                    className="bg-blue-600 hover:bg-blue-700 text-white rounded-lg shrink-0"
                                >
                                    <Copy size={16} />
                                </Button>
                            </div>
                        </div>

                        <div className="space-y-3">
                            <Button
                                onClick={handleCopyLink}
                                className={`w-full h-12 rounded-xl font-bold flex items-center justify-center gap-3 transition-all ${
                                    copied
                                        ? "bg-green-600 hover:bg-green-700 text-white"
                                        : "bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-600/30"
                                }`}
                            >
                                {copied ? (
                                    <>
                                        <Check size={20} />
                                        คัดลอกเรียบร้อย
                                    </>
                                ) : (
                                    <>
                                        <Copy size={20} />
                                        คัดลอกลิงก์
                                    </>
                                )}
                            </Button>

                            {navigator.share && (
                                <Button
                                    onClick={handleShare}
                                    className="w-full h-12 rounded-xl font-bold flex items-center justify-center gap-3 bg-slate-100 hover:bg-slate-200 text-slate-900 transition-all"
                                >
                                    <Share2 size={20} />
                                    แชร์ผ่านแอปอื่น
                                </Button>
                            )}
                        </div>

                        <button
                            onClick={() => setShowModal(false)}
                            className="w-full h-11 rounded-xl font-medium text-slate-600 hover:bg-slate-100 transition-colors"
                        >
                            ปิด
                        </button>
                    </div>
                </div>
            )}
        </>
    );
}