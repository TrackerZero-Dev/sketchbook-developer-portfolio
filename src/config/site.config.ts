import type { SiteConfig } from '../types/portfolio.types';

export const SITE_CONFIG: SiteConfig = {
  features: {
    enableCustomCursor: true,
  },
  defaultTheme: 'sketchbook',
  defaultLocale: 'en',
  supportedLocales: ['en'],
  availabilityStatusKey: 'openToRoles',
  navItems: [
    { id: 'projects', href: '#projects', labelKey: 'projects' },
    { id: 'toolbox', href: '#toolbox', labelKey: 'toolbox' },
    { id: 'journey', href: '#journey', labelKey: 'journey' },
    { id: 'contact', href: '#contact', labelKey: 'contact' },
  ],
  socialLinks: [
    {
      id: 'github',
      labelKey: 'github',
      href: 'https://github.com/TrackerZero-Dev',
      external: true,
    },
    {
      id: 'linkedin',
      labelKey: 'linkedin',
      href: 'https://linkedin.com/in/muhammad-azeem',
      external: true,
    },
    {
      id: 'email',
      labelKey: 'email',
      href: 'mailto:azeemmughalking786@gmail.com',
      external: false,
    },
  ],
};
