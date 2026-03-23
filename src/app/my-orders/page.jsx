'use client';

import { useEffect, useState } from 'react';

export default function MyOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await fetch('/api/user/orders');
        const data = await res.json();
        setOrders(Array.isArray(data) ? data : data.data || []);
      } catch (error) {
        console.error('Failed to fetch orders:', error);
        setOrders([]);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  if (loading) return <div>Loading...</div>;

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-6">ประวัติการสั่งซื้อ</h1>
      <div className="space-y-4">
        {orders.map((order) => (
          <div key={order._id} className="border rounded-lg p-4">
            <div className="flex justify-between items-start">
              <div>
                <h2 className="text-xl font-semibold">Order #{order._id}</h2>
                <p className="text-gray-600">สถานะ: {order.status}</p>
              </div>
              <p className="text-lg font-bold">฿{order.total}</p>
            </div>
            <p className="text-sm text-gray-400 mt-2">
              {new Date(order.createdAt).toLocaleDateString('th-TH')}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
