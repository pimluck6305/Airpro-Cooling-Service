'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';

export default function SetupPage() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const createAdmin = async () => {
    setLoading(true);
    setMessage('');
    setError('');
    try {
      const res = await fetch('/api/setup/create-admin', {
        method: 'POST',
      });
      const data = await res.json();
      if (res.ok) {
        setMessage(`✅ Admin created: ${data.credentials.email} / ${data.credentials.password}`);
      } else {
        setError(data.message || 'Failed to create admin');
      }
    } catch (err) {
      setError('Error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const createUser = async () => {
    setLoading(true);
    setMessage('');
    setError('');
    try {
      const res = await fetch('/api/setup/create-user', {
        method: 'POST',
      });
      const data = await res.json();
      if (res.ok) {
        setMessage(`✅ User created: ${data.credentials.email} / ${data.credentials.password}`);
      } else {
        setError(data.message || 'Failed to create user');
      }
    } catch (err) {
      setError('Error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full">
        <h1 className="text-3xl font-bold mb-6 text-center">Setup</h1>
        
        <div className="space-y-4">
          <Button 
            onClick={createAdmin} 
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white"
          >
            {loading ? 'Creating...' : 'Create Admin Account'}
          </Button>
          
          <Button 
            onClick={createUser} 
            disabled={loading}
            className="w-full bg-green-600 hover:bg-green-700 text-white"
          >
            {loading ? 'Creating...' : 'Create Test User Account'}
          </Button>
        </div>

        {message && (
          <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-green-800 font-mono text-sm whitespace-pre-wrap">{message}</p>
          </div>
        )}

        {error && (
          <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-800 font-mono text-sm">{error}</p>
          </div>
        )}

        <div className="mt-8 pt-6 border-t border-gray-200">
          <h2 className="font-bold mb-3">Test Credentials:</h2>
          <div className="space-y-2 text-sm">
            <div>
              <p className="text-gray-600">Admin:</p>
              <p className="font-mono">admin@aircon-shop.com / admin123456</p>
            </div>
            <div>
              <p className="text-gray-600">User:</p>
              <p className="font-mono">user@aircon-shop.com / user123456</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
