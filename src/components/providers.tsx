'use client';
import { ThemeProvider } from 'next-themes';
import { Toaster } from 'sonner';
import { createContext, useContext, type ReactNode } from 'react';
import { type Messages } from '@/lib/i18n/en';
import { de } from '@/lib/i18n/de';
export const LocaleContext = createContext<{ locale: 'de' | 'en'; t: Messages }>({
  locale: 'de',
  t: de,
});
export function useI18n() {
  return useContext(LocaleContext);
}
export function Providers({
  children,
  locale,
  messages,
  nonce,
}: {
  children: ReactNode;
  locale: 'de' | 'en';
  messages: Messages;
  nonce?: string;
}) {
  return (
    <LocaleContext.Provider value={{ locale, t: messages }}>
      <ThemeProvider nonce={nonce} attribute="class" defaultTheme="light" enableSystem>
        <>
          {children}
          <Toaster position="bottom-right" mobileOffset={{ bottom: 80 }} />
        </>
      </ThemeProvider>
    </LocaleContext.Provider>
  );
}
