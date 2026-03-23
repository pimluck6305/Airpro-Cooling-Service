import { initializeSocket } from '@/lib/socket';

export async function GET(request) {
  return new Response('Socket.io server is running', { status: 200 });
}
