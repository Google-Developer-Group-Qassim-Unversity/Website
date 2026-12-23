'use client';

import { useState } from 'react';
import { I18nextProvider } from 'react-i18next';
import i18n from '@/lib/i18n-client';
import type { Language } from '@/lib/translations';

interface ClientDashboardWrapperProps {
  /** From the `lang` cookie, so the server's HTML is already in the visitor's language. */
  lang: Language;
  children: React.ReactNode;
}

export function ClientDashboardWrapper({ lang, children }: ClientDashboardWrapperProps) {
  // An instance per tree: on the server the module's own is shared by every visitor.
  const [instance] = useState(() => i18n.cloneInstance({ lng: lang }));
  return <I18nextProvider i18n={instance}>{children}</I18nextProvider>;
}
