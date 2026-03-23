'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function DiagnosticPage() {
  const [results, setResults] = useState({});
  const [loading, setLoading] = useState(false);

  const runDiagnostics = async () => {
    setLoading(true);
    const newResults = {};

    // Test 1: MongoDB Connection
    try {
      const res = await fetch('/api/test');
      const data = await res.json();
      newResults.mongodb = { status: res.ok ? 'OK' : 'FAILED', data };
    } catch (error) {
      newResults.mongodb = { status: 'ERROR', error: error.message };
    }

    // Test 2: Products API
    try {
      const res = await fetch('/api/products');
      const data = await res.json();
      newResults.products = { status: res.ok ? 'OK' : 'FAILED', count: data.data?.length || 0, data };
    } catch (error) {
      newResults.products = { status: 'ERROR', error: error.message };
    }

    // Test 3: Banners API
    try {
      const res = await fetch('/api/banners');
      const data = await res.json();
      newResults.banners = { status: res.ok ? 'OK' : 'FAILED', count: data.data?.length || 0 };
    } catch (error) {
      newResults.banners = { status: 'ERROR', error: error.message };
    }

    // Test 4: Promotions API
    try {
      const res = await fetch('/api/promotions');
      const data = await res.json();
      newResults.promotions = { status: res.ok ? 'OK' : 'FAILED', count: data.data?.length || 0 };
    } catch (error) {
      newResults.promotions = { status: 'ERROR', error: error.message };
    }

    // Test 5: Orders API
    try {
      const res = await fetch('/api/orders');
      const data = await res.json();
      newResults.orders = { status: res.ok ? 'OK' : 'FAILED', count: data.data?.length || 0 };
    } catch (error) {
      newResults.orders = { status: 'ERROR', error: error.message };
    }

    setResults(newResults);
    setLoading(false);
  };

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-8">Diagnostic Page</h1>

      <Button onClick={runDiagnostics} disabled={loading} className="mb-8">
        {loading ? 'กำลังทดสอบ...' : 'เริ่มทดสอบ'}
      </Button>

      <div className="space-y-4">
        {Object.entries(results).map(([key, result]) => (
          <Card key={key}>
            <CardHeader>
              <CardTitle className="flex justify-between items-center">
                <span>{key.toUpperCase()}</span>
                <span className={`text-sm px-3 py-1 rounded ${
                  result.status === 'OK' ? 'bg-green-100 text-green-800' :
                  result.status === 'FAILED' ? 'bg-red-100 text-red-800' :
                  'bg-yellow-100 text-yellow-800'
                }`}>
                  {result.status}
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <pre className="bg-gray-100 p-4 rounded overflow-auto max-h-64">
                {JSON.stringify(result, null, 2)}
              </pre>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-8 bg-blue-100 p-4 rounded">
        <p className="font-bold">ขั้นตอนการแก้ไข:</p>
        <ol className="list-decimal list-inside mt-2 space-y-2">
          <li>ตรวจสอบว่า MongoDB URI ถูกต้องใน .env.local</li>
          <li>ตรวจสอบว่า MongoDB server ทำงานอยู่</li>
          <li>ตรวจสอบ console ของ browser เพื่อดูข้อผิดพลาด</li>
          <li>ตรวจสอบ Network tab ใน DevTools</li>
        </ol>
      </div>
    </div>
  );
}
