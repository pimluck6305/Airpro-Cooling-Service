'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Loader2, Trash2, Clock } from 'lucide-react';
import { Kanit } from 'next/font/google';
import { useSocket } from '@/context/SocketContext';
import Toast from '@/components/Toast';
import { useChatNotification } from '@/hooks/useChatNotification';

const kanit = Kanit({ subsets: ['latin', 'thai'], weight: ['300', '400', '500', '600', '700'] });

export default function AdminMessagesPage() {
  const router = useRouter();
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [toasts, setToasts] = useState([]);
  const { socket, isConnected } = useSocket();

  const handleNewChatMessage = (count, message) => {
    // Play sound
    playNotificationSound();
    
    // Add toast
    const toastId = Date.now();
    setToasts(prev => [...prev, {
        id: toastId,
        message: `💬 มีข้อความใหม่จากลูกค้า! ${message?.senderName || 'ลูกค้า'}`,
        type: 'info'
    }]);

    // Refresh messages
    fetchMessages();
  };

  const playNotificationSound = () => {
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = 800;
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.5);
    } catch (error) {
        console.error('Error playing notification sound:', error);
    }
  };

  useChatNotification(handleNewChatMessage, null, true);

  useEffect(() => {
    setMounted(true);
    fetchMessages();
  }, []);

  useEffect(() => {
    if (!socket || !isConnected) return;

    // Listen for new messages from users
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

  const fetchMessages = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/messages', { method: 'POST', cache: 'no-store' });
      if (!res.ok) throw new Error('Failed to fetch');
      const data = await res.json();
      setMessages(Array.isArray(data.data) ? data.data : []);
    } catch (error) {
      console.error('Error fetching messages:', error);
      setMessages([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteMessage = async (messageId, e) => {
    e.stopPropagation();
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

  if (!mounted) {
    return null;
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p>กำลังโหลดข้อมูล...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`${kanit.className}`}>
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

      <h1 className="text-3xl font-bold mb-8">จัดการข้อความ</h1>
      
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
        <div className="mb-4">
          <h2 className="text-lg font-bold text-slate-900">รายการข้อความ ({messages.length})</h2>
        </div>

        {messages.length === 0 ? (
          <p className="text-slate-500">ไม่มีข้อความ</p>
        ) : (
          <div className="space-y-3">
            {messages.map((message) => (
              <div
                key={message._id}
                onClick={() => router.push(`/admin/messages/${message._id}`)}
                className="p-5 rounded-2xl border border-slate-100 hover:border-slate-300 hover:shadow-md transition-all cursor-pointer group bg-white"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-bold text-slate-900 group-hover:text-blue-600 transition-colors">{message.senderName}</h3>
                      <span className="text-xs text-slate-500">({message.senderEmail})</span>
                    </div>
                    <p className="text-slate-600 text-sm line-clamp-2">{message.message}</p>
                  </div>
                  <button
                    onClick={(e) => handleDeleteMessage(message._id, e)}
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
                      {new Date(message.createdAt).toLocaleDateString('th-TH', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      })}
                    </div>
                    <span className={`px-2 py-1 rounded-full font-medium ${
                      message.conversationClosed
                        ? 'bg-slate-100 text-slate-600'
                        : message.status === 'replied'
                        ? 'bg-green-100 text-green-600'
                        : 'bg-yellow-100 text-yellow-600'
                    }`}>
                      {message.conversationClosed ? 'ปิดแล้ว' : message.status === 'replied' ? 'มีการตอบกลับ' : 'รอการตอบกลับ'}
                    </span>
                  </div>
                  {message.replies && message.replies.length > 0 && (
                    <span className="text-blue-600 font-medium">{message.replies.length} ข้อความ</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
