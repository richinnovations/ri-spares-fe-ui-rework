import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { ColorSchemeScript } from '@mantine/core';
import "@mantine/core/styles.css";
import "@mantine/dates/styles.css";
import "@/lib/fontawesome";
import "../styles/tokens.scss";
import "../styles/globals.scss";
import StoreProvider from "@/providers/StoreProvider";
import SocketProvider from "@/providers/SocketProvider";
import QueryProvider from "@/providers/QueryProvider";
import GateProvider from "@/providers/GateProvider";
import { ModuleThemeProvider } from "@/providers/theme/ModuleThemeProvider";
import ErrorBoundary from "@/components/shared/ErrorBoundary";
import Footer from "@/components/Footer/Footer";
import { Navbar } from "@/features/shared/components/Navbar";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Partlogiq | Home",
  description: "Partlogiq Home Page",
};


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
      </head>
      <body className={`${inter.variable}`} suppressHydrationWarning>
        <ColorSchemeScript />
        <StoreProvider>
          <QueryProvider>
            <GateProvider>
              {/* <SocketProvider> */}
                {/* Customer is the default/root theme; admin & supplier layouts nest
                    their own ModuleThemeProvider to override it for their pages. */}
                <ModuleThemeProvider module="customer" withNotifications>
                  <ErrorBoundary>
                    <div className="app-container">
                      <Navbar />
                      <main className="main-content">
                        {children}
                      </main>
                      <Footer />
                    </div>
                  </ErrorBoundary>
                </ModuleThemeProvider>
              {/* </SocketProvider> */}
            </GateProvider>
          </QueryProvider>
        </StoreProvider>
      </body>
    </html>
  );
}
