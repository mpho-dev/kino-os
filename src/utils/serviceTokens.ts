export interface ServiceThemeToken {
  id: string;
  name: string;
  shortCode: string;
  accentLight: string;
  accentDark: string;
  mode: 'Headless JSON' | 'Adapter Service';
  payloadKb: number;
}

/**
 * Service-level theme.json registry.
 * In Headless OS, third-party apps ship lightweight data + theme.json tokens
 * instead of heavy native/webview UIs. The OS renderer applies these accents
 * while enforcing system-wide WCAG contrast and accessibility rules.
 */
export const SERVICE_THEME_TOKENS: Record<string, ServiceThemeToken> = {
  WhatsApp: {
    id: 'whatsapp',
    name: 'WhatsApp',
    shortCode: 'WA',
    accentLight: '#15803D',
    accentDark: '#4ADE80',
    mode: 'Adapter Service',
    payloadKb: 18,
  },
  Telegram: {
    id: 'telegram',
    name: 'Telegram',
    shortCode: 'TG',
    accentLight: '#0369A1',
    accentDark: '#38BDF8',
    mode: 'Headless JSON',
    payloadKb: 12,
  },
  Signal: {
    id: 'signal',
    name: 'Signal',
    shortCode: 'SG',
    accentLight: '#1D4ED8',
    accentDark: '#60A5FA',
    mode: 'Adapter Service',
    payloadKb: 15,
  },
  SMS: {
    id: 'sms',
    name: 'SMS',
    shortCode: 'SM',
    accentLight: '#475569',
    accentDark: '#CBD5E1',
    mode: 'Headless JSON',
    payloadKb: 4,
  },
  Reddit: {
    id: 'reddit',
    name: 'Reddit',
    shortCode: 'RD',
    accentLight: '#C2410C',
    accentDark: '#FB923C',
    mode: 'Headless JSON',
    payloadKb: 22,
  },
  Facebook: {
    id: 'facebook',
    name: 'Facebook',
    shortCode: 'FB',
    accentLight: '#1D4ED8',
    accentDark: '#60A5FA',
    mode: 'Adapter Service',
    payloadKb: 28,
  },
  X: {
    id: 'x',
    name: 'X',
    shortCode: 'X',
    accentLight: '#18181B',
    accentDark: '#E4E4E7',
    mode: 'Adapter Service',
    payloadKb: 16,
  },
  LinkedIn: {
    id: 'linkedin',
    name: 'LinkedIn',
    shortCode: 'IN',
    accentLight: '#0E7490',
    accentDark: '#22D3EE',
    mode: 'Adapter Service',
    payloadKb: 19,
  },
  'Uber Eats': {
    id: 'ubereats',
    name: 'Uber Eats',
    shortCode: 'UE',
    accentLight: '#15803D',
    accentDark: '#4ADE80',
    mode: 'Headless JSON',
    payloadKb: 14,
  },
  'Mr D': {
    id: 'mrd',
    name: 'Mr D',
    shortCode: 'MD',
    accentLight: '#0F766E',
    accentDark: '#2DD4BF',
    mode: 'Headless JSON',
    payloadKb: 11,
  },
  'Sixty60': {
    id: 'sixty60',
    name: 'Sixty60',
    shortCode: '60',
    accentLight: '#0369A1',
    accentDark: '#38BDF8',
    mode: 'Headless JSON',
    payloadKb: 13,
  },
  'Bolt': {
    id: 'bolt',
    name: 'Bolt',
    shortCode: 'BT',
    accentLight: '#166534',
    accentDark: '#4ADE80',
    mode: 'Headless JSON',
    payloadKb: 9,
  },
  'Local Kitchen': {
    id: 'localkitchen',
    name: 'Local Kitchen',
    shortCode: 'LK',
    accentLight: '#B45309',
    accentDark: '#FBBF24',
    mode: 'Headless JSON',
    payloadKb: 7,
  },
};

export function getServiceAccent(
  serviceName: string,
  isDark: boolean,
  enabled: boolean,
  highContrast: boolean,
): string | undefined {
  if (!enabled || highContrast) return undefined;
  const token = SERVICE_THEME_TOKENS[serviceName];
  if (!token) return undefined;
  return isDark ? token.accentDark : token.accentLight;
}
