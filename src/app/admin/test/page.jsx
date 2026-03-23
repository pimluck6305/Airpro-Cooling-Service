'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';

export default function TestPage() {
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);

  const testAPI = async (endpoint) => {
    setLoading(true);
    try {
      const res = await fetch(endpoint);
      const data = await res.json();
      setResult(JSON.stringify(data, null, 2));
    } catch (error) {
      setResult(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-8">API Test</h1>
      
      <div className="space-y-4 mb-8">
        <Button onClick={() => testAPI('/api/test')}>Test MongoDB</Button>
        <Button onClick={() => testAPI('/api/products')}>Test Products</Button>
        <Button onClick={() => testAPI('/api/banners')}>Test Banners</Button>
        <Button onClick={() => testAPI('/api/promotions')}>Test Promotions</Button>
        <Button onClick={() => testAPI('/api/orders')}>Test Orders</Button>
      </div>

      <div className="bg-gray-100 p-4 rounded">
        <pre className="whitespace-pre-wrap break-words">
          {loading ? 'Loading...' : result || 'Click a button to test'}
        </pre>
      </div>
    </div>
  );
}
