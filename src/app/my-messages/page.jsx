"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import {
    MessageSquare, Send, Loader2, Settings, Package, Heart, TicketPercent, LogOut, ChevronRight, Trash2, Clock, Plus
} from "lucide-react";
import { Kanit } from 'next/font/google';
import { useSocket } from "@/context/SocketContext";
import Toast from "@/components/Toast";
import { useChatNotification } from "@/hooks/useChatNotification";

const kanit = Kanit({ subsets: ['latin', 'thai'], weight: ['300', '400', '500', '600', '700'] });

export default function MyMessagesPage() {
    const router = useRouter();
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [currentUser, setCurrentUser] = useState(null);
    const [newMessage, setNewMessage] = useState("");
    const [isSending, setIsSending] = useState(false);
    const [showNewMessageForm, setShowNewMessageForm] = useState(false);
    const [toasts, setToasts] = useState([]);
    const { socket, isConnected } = useSocket();

    const handleNewChatMessage = (count, message) => {
        // Play sound
        playNotificationSound();
        
        // Add toast
        const toastId = Date.now();
        setToasts(prev => [...prev, {
            id: toastId,
            message: `💬 มีข้อความตอบกลับจากทีมงาน!`,
            type: 'success'
        }]);

        // Refresh messages
        if (currentUser) {
            fetchMessages(currentUser._id || currentUser.id);
        }
    };

    const playNotificationSound = () => {
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            oscillator.frequency.value = 600;
            oscillator.type = 'sine';
            
            gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
            
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.3);
        } catch (error) {
            console.error('Error playing notification sound:', error);
        }
    };

    useChatNotification(handleNewChatMessage, currentUser?._id || currentUser?.id, false);

    useEffect(() => {
        const userStr = localStorage.getItem("user");
        if (!userStr) {
            router.push("/auth/login");
            return;
        }

        const user = JSON.parse(userStr);
        setCurrentUser(user);
        fetchMessages(user._id || user.id);
    }, [router]);

    useEffect(() => {
        if (!socket || !isConnected) return;

        // Listen for new messages from admin
        socket.on('message-received', (data) => {
            setMessages(prev => {
                const updated = prev.map(msg => {
                    if (msg._id === data.messageId) {
                        return {
                            ...msg,
                            replies: [...(msg.replies || []), data],
                            status: 'replied'
                        };
                    }
                    return msg;
                });
                return updated;
            });
        });

        return () => {
            socket.off('message-received');
        };
    }, [socket, isConnected]);

    const fetchMessages = async (userId) => {
        try {
            const res = await fetch(`/api/messages?userId=${userId}`);
            if (res.ok) {
                const data = await res.json();
                setMessages(Array.isArray(data.data) ? data.data : []);
            }
        } catch (error) {
            console.error("Error fetching messages:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim()) return;

        setIsSending(true);
        try {
            const userId = currentUser._id || currentUser.id;
            const res = await fetch("/api/messages", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    userId: userId,
                    senderName: currentUser.name,
                    senderEmail: currentUser.email,
                    content: newMessage,
                    subject: "ข้อความจากผู้ใช้"
                })
            });

            if (res.ok) {
                const data = await res.json();
                setNewMessage("");
                setShowNewMessageForm(false);
                setMessages([data.data, ...messages]);
                alert("ส่งข้อความเรียบร้อย");
            } else {
                const errorData = await res.json();
                alert("ไม่สามารถส่งข้อความได้: " + (errorData.error || res.statusText));
            }
        } catch (error) {
            console.error("Error sending message:", error);
            alert("เกิดข้อผิดพลาด: " + error.message);
        } finally {
            setIsSending(false);
        }
    };

    const handleDeleteMessage = async (messageId) => {
        if (!confirm("ต้องการลบข้อความนี้?")) return;

        try {
            const res = await fetch(`/api/messages?id=${messageId}`, {
                method: "DELETE"
            });

            if (res.ok) {
                setMessages(messages.filter(msg => msg._id !== messageId));
            }
        } catch (error) {
            console.error("Error deleting message:", error);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem("user");
        window.dispatchEvent(new Event("local-storage-update"));
        router.push("/");
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#FBFCFE] pt-32 flex justify-center">
                <Loader2 className="animate-spin text-blue-600" size={40} />
            </div>
        );
    }

    return (
        <div className={`min-h-screen bg-[#FBFCFE] font-sans pb-20 ${kanit.className}`}>
            <Navbar />

            {/* Toast Notifications */}
            {toasts.map(toast => (
                <Toast
                    key={toast.id}
                    message={toast.message}
                    type={toast.type}
                    duration={5000}
                    onClose={() => setToasts(prev => prev.filter(t => t.id !== toast.id))}
                />
            ))}

            <div className="pt-28 lg:pt-36 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                    <div>
                        <h1 className="text-3xl font-black text-slate-900 tracking-tight">ข้อความ</h1>
                        <p className="text-slate-500 mt-1">ติดต่อสอบถามกับทีมงาน</p>
                    </div>
                    <Button
                        onClick={() => setShowNewMessageForm(!showNewMessageForm)}
                        className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-6 h-12 flex items-center gap-2"
                    >
                        <Plus size={18} />
                        ข้อความใหม่
                    </Button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

                    <div className="lg:col-span-3 space-y-6">

                        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm relative overflow-hidden">
                            <div className="absolute top-0 left-0 w-full h-24 bg-gradient-to-r from-blue-500 to-indigo-600 opacity-10"></div>

                            <div className="relative flex flex-col items-center">
                                <div className="relative w-24 h-24 mb-3">
                                    <div className="w-full h-full bg-white rounded-full p-1 shadow-md">
                                        <div className="w-full h-full rounded-full overflow-hidden bg-slate-100 flex items-center justify-center text-slate-300 text-2xl font-bold border border-slate-100">
                                            {currentUser?.avatar ? (
                                                <img src={currentUser.avatar} alt="Profile" className="w-full h-full object-cover" />
                                            ) : (
                                                currentUser?.name ? currentUser.name.substring(0, 2).toUpperCase() : "US"
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <h2 className="font-bold text-slate-900 text-lg">{currentUser?.name}</h2>
                                <p className="text-slate-500 text-sm mb-3">{currentUser?.email}</p>
                                <span className="px-3 py-1 bg-blue-50 text-blue-600 text-xs font-bold rounded-full uppercase tracking-wider border border-blue-100">
                                    {currentUser?.role === 'admin' ? 'Administrator' : 'Member'}
                                </span>
                            </div>
                        </div>

                        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden p-2">
                            <div className="space-y-1">
                                <button onClick={() => router.push('/profile')} className="w-full flex items-center justify-between px-4 py-3 rounded-2xl hover:bg-slate-50 text-slate-600 hover:text-slate-900 font-medium text-sm transition-all group">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-slate-50 group-hover:bg-white flex items-center justify-center text-slate-500 group-hover:text-blue-600 transition-colors"><Settings size={16} /></div>
                                        ข้อมูลส่วนตัว
                                    </div>
                                    <ChevronRight size={16} className="text-slate-300 group-hover:text-slate-500" />
                                </button>

                                <button onClick={() => router.push('/orders-history')} className="w-full flex items-center justify-between px-4 py-3 rounded-2xl hover:bg-slate-50 text-slate-600 hover:text-slate-900 font-medium text-sm transition-all group">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-slate-50 group-hover:bg-white flex items-center justify-center text-slate-500 group-hover:text-blue-600 transition-colors"><Package size={16} /></div>
                                        ประวัติการสั่งซื้อ
                                    </div>
                                    <ChevronRight size={16} className="text-slate-300 group-hover:text-slate-500" />
                                </button>

                                <button onClick={() => router.push('/wishlist')} className="w-full flex items-center justify-between px-4 py-3 rounded-2xl hover:bg-slate-50 text-slate-600 hover:text-slate-900 font-medium text-sm transition-all group">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-slate-50 group-hover:bg-white flex items-center justify-center text-slate-500 group-hover:text-rose-500 transition-colors"><Heart size={16} /></div>
                                        สินค้าที่ถูกใจ
                                    </div>
                                    <ChevronRight size={16} className="text-slate-300 group-hover:text-slate-500" />
                                </button>

                                <button onClick={() => router.push('/coupons')} className="w-full flex items-center justify-between px-4 py-3 rounded-2xl hover:bg-slate-50 text-slate-600 hover:text-slate-900 font-medium text-sm transition-all group">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-slate-50 group-hover:bg-white flex items-center justify-center text-slate-500 group-hover:text-orange-500 transition-colors"><TicketPercent size={16} /></div>
                                        คูปองของฉัน
                                    </div>
                                    <ChevronRight size={16} className="text-slate-300 group-hover:text-slate-500" />
                                </button>

                                <button onClick={() => router.push('/my-services')} className="w-full flex items-center justify-between px-4 py-3 rounded-2xl hover:bg-slate-50 text-slate-600 hover:text-slate-900 font-medium text-sm transition-all group">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-slate-50 group-hover:bg-white flex items-center justify-center text-slate-500 group-hover:text-indigo-500 transition-colors"><Package size={16} /></div>
                                        บริการของฉัน
                                    </div>
                                    <ChevronRight size={16} className="text-slate-300 group-hover:text-slate-500" />
                                </button>

                                <button className="w-full flex items-center justify-between px-4 py-3 rounded-2xl bg-slate-50 text-slate-900 font-bold text-sm">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-purple-500 shadow-sm"><MessageSquare size={16} /></div>
                                        ข้อความ
                                    </div>
                                    <ChevronRight size={16} className="text-slate-400" />
                                </button>
                            </div>

                            <div className="h-px bg-slate-100 my-2 mx-4"></div>

                            <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-red-600 hover:bg-red-50 font-medium text-sm transition-colors">
                                <div className="w-8 h-8 rounded-full bg-red-50 flex items-center justify-center text-red-500"><LogOut size={16} /></div>
                                ออกจากระบบ
                            </button>
                        </div>
                    </div>

                    <div className="lg:col-span-9 space-y-6">

                        {/* New Message Form */}
                        {showNewMessageForm && (
                            <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-100 shadow-sm">
                                <h3 className="text-lg font-bold text-slate-900 mb-4">ส่งข้อความใหม่</h3>
                                <form onSubmit={handleSendMessage} className="space-y-4">
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">ข้อความของคุณ</label>
                                        <textarea
                                            value={newMessage}
                                            onChange={(e) => setNewMessage(e.target.value)}
                                            placeholder="พิมพ์ข้อความของคุณที่นี่..."
                                            className="w-full h-32 p-4 bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-purple-100 rounded-xl transition-all resize-none"
                                        />
                                    </div>
                                    <div className="flex gap-3 justify-end">
                                        <Button
                                            type="button"
                                            onClick={() => setShowNewMessageForm(false)}
                                            variant="outline"
                                            className="rounded-xl"
                                        >
                                            ยกเลิก
                                        </Button>
                                        <Button type="submit" disabled={isSending || !newMessage.trim()} className="bg-slate-900 hover:bg-purple-600 text-white rounded-xl px-8 h-12 shadow-lg shadow-slate-200 transition-all flex items-center gap-2">
                                            {isSending ? <Loader2 className="animate-spin" size={18} /> : <Send size={18} />}
                                            {isSending ? "กำลังส่ง..." : "ส่งข้อความ"}
                                        </Button>
                                    </div>
                                </form>
                            </div>
                        )}

                        {/* Messages List */}
                        <div className="space-y-3">
                            {messages.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-20 text-center bg-white rounded-3xl border border-slate-100 shadow-sm">
                                    <div className="w-16 h-16 bg-purple-50 text-purple-300 rounded-full flex items-center justify-center mb-4">
                                        <MessageSquare size={32} />
                                    </div>
                                    <p className="text-slate-400 text-sm font-medium">ยังไม่มีข้อความ</p>
                                    <p className="text-slate-400 text-xs mt-1">คลิก "ข้อความใหม่" เพื่อเริ่มการสนทนา</p>
                                </div>
                            ) : (
                                messages.map((msg) => (
                                    <div
                                        key={msg._id}
                                        onClick={() => router.push(`/my-messages/${msg._id}`)}
                                        className="bg-white p-5 rounded-2xl border border-slate-100 hover:border-slate-300 hover:shadow-md transition-all cursor-pointer group"
                                    >
                                        <div className="flex items-start justify-between mb-3">
                                            <div className="flex-1">
                                                <h3 className="font-bold text-slate-900 group-hover:text-blue-600 transition-colors">{msg.subject}</h3>
                                                <p className="text-slate-600 text-sm line-clamp-2 mt-1">{msg.message}</p>
                                            </div>
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleDeleteMessage(msg._id);
                                                }}
                                                className="text-slate-300 hover:text-red-500 hover:bg-red-50 p-2 rounded-xl transition-all ml-2"
                                                title="ลบข้อความ"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>

                                        <div className="flex items-center justify-between text-xs text-slate-500">
                                            <div className="flex items-center gap-4">
                                                <div className="flex items-center gap-1">
                                                    <Clock size={12} />
                                                    {new Date(msg.createdAt).toLocaleDateString('th-TH', {
                                                        year: 'numeric',
                                                        month: 'short',
                                                        day: 'numeric'
                                                    })}
                                                </div>
                                                <span className={`px-2 py-1 rounded-full font-medium ${
                                                    msg.conversationClosed
                                                        ? 'bg-slate-100 text-slate-600'
                                                        : msg.status === 'replied'
                                                        ? 'bg-green-100 text-green-600'
                                                        : 'bg-yellow-100 text-yellow-600'
                                                }`}>
                                                    {msg.conversationClosed ? 'ปิดแล้ว' : msg.status === 'replied' ? 'มีการตอบกลับ' : 'รอการตอบกลับ'}
                                                </span>
                                            </div>
                                            {msg.replies && msg.replies.length > 0 && (
                                                <span className="text-purple-600 font-medium">{msg.replies.length} ข้อความ</span>
                                            )}
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>

                    </div>
                </div>
            </div>
        </div>
    );
}
