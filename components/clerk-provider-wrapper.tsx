'use client';

import { ClerkProvider } from '@clerk/nextjs';
import { arSA } from '@clerk/localizations';
import { useTheme } from 'next-themes';
import { useTranslation } from 'react-i18next';
import '@/lib/i18n-client';

const arSAFixed = {
  ...arSA,
  formFieldInputPlaceholder__confirmDeletionUserAccount: 'حذف الحساب',
  userProfile: {
    ...arSA.userProfile,
    deletePage: {
      ...arSA.userProfile?.deletePage,
      actionDescription: 'اكتب "حذف الحساب" بالأسفل للمتابعة.',
      confirm: 'حذف الحساب',
    },
  },
};

/** Clerk mixes shades from these, so it needs the values themselves. Keep them in step with app/globals.css. */
const PALETTE = {
  light: {
    colorPrimary: "#101114",
    colorPrimaryForeground: "#ffffff",
    colorBackground: "#ffffff",
    colorForeground: "#101114",
    colorMutedForeground: "#5f6878",
    colorMuted: "#f0f3f9",
    colorNeutral: "#101114",
    colorInput: "#ffffff",
    colorInputForeground: "#101114",
    colorBorder: "#e3e8f1",
    colorRing: "#1967d2",
    colorDanger: "#c5221f",
    colorSuccess: "#188038",
    colorWarning: "#f9ab00",
    colorShadow: "#101114",
  },
  dark: {
    colorPrimary: "#f4f6fa",
    colorPrimaryForeground: "#101114",
    colorBackground: "#171a20",
    colorForeground: "#f4f6fa",
    colorMutedForeground: "#9aa3b2",
    colorMuted: "#1f232b",
    colorNeutral: "#f4f6fa",
    colorInput: "#0e1014",
    colorInputForeground: "#f4f6fa",
    colorBorder: "#2a2f38",
    colorRing: "#8ab4f8",
    colorDanger: "#f28b82",
    colorSuccess: "#81c995",
    colorWarning: "#fdd663",
    colorShadow: "#000000",
  },
} as const;

export function ClerkProviderWrapper({ children }: { children: React.ReactNode }) {
  const { i18n } = useTranslation();
  const { resolvedTheme } = useTheme();
  const isArabic = i18n.language === 'ar';

  return (
    <ClerkProvider
      afterSignOutUrl="/sign-in"
      signInUrl="/sign-in"
      signUpUrl="/sign-in"
      localization={isArabic ? arSAFixed : undefined}
      appearance={{
        cssLayerName: 'clerk',
        variables: {
          ...PALETTE[resolvedTheme === 'dark' ? 'dark' : 'light'],
          borderRadius: '12px',
          fontFamily: 'var(--font-ui)',
          fontFamilyButtons: 'var(--font-ui)',
        },
        elements: {
          avatarBox: 'overflow-hidden',
          userButtonAvatarBox: 'overflow-hidden',
          avatarImage: 'h-full w-full object-cover',
          userButtonPopoverCard: isArabic ? '[direction:rtl] [text-align:right]' : '',
        },
      }}
    >
      {children}
    </ClerkProvider>
  );
}
