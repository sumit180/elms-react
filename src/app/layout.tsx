import { StoreProvider } from "@/redux/store/StoreProvider";
import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
// Import Swiper styles
// Make sure to add these imports in your _app.tsx or specific page
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import 'react-quill-new/dist/quill.snow.css';
import { Toaster } from "react-hot-toast";
import PushNotificationLayout from "@/components/firebaseNotification/PushNotification";
import Script from "next/script";


const geist = Geist({
  subsets: ["latin"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
  variable: "--font-geist",
  display: "swap",
});

export const metadata: Metadata = {
  title: process.env.NEXT_PUBLIC_TITLE,
  description: process.env.NEXT_PUBLIC_DESCRIPTION,
  keywords: process.env.NEXT_PUBLIC_kEYWORDS,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geist.variable} font-sans !pointer-events-auto`} suppressHydrationWarning>
        <StoreProvider>
          <Toaster position="top-center" toastOptions={{
            style: {
              background: "#000",
              color: "#fff",
            },
          }} />
          <PushNotificationLayout>
            {children}
          </PushNotificationLayout>
        </StoreProvider>

        {/* Microsoft Clarity */}
        <Script
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
            (function(c,l,a,r,i,t,y){
                c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
                t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
                y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
            })(window, document, "clarity", "script", "vgmuh7lea9");
          `,
          }}
        />
      </body>
    </html>
  );
}
