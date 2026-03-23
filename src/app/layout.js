import { Kanit } from 'next/font/google';
import "./globals.css"; // หรือไฟล์ css ของคุณ
import { ToastProvider } from "@/context/ToastContext";
import { SocketProvider } from "@/context/SocketContext";

const kanit = Kanit({ subsets: ['latin', 'thai'], weight: ['300', '400', '500', '600', '700'] });

export const metadata = {
  title: "Airpro Shop",
  description: "บริการแอร์ครบวงจร",
};

export default function RootLayout({ children }) {
  return (
    <html lang="th">
      <body className={kanit.className}>
        <SocketProvider>
          <ToastProvider>
            <main>
              {children}
            </main>
          </ToastProvider>
        </SocketProvider>
      </body>
    </html>
  );
}
