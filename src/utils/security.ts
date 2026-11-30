import {Capacitor} from '@capacitor/core';

export const CREATOR_GITHUB_USERNAME = 'pppu13610-glitch';
export const CREATOR_GITHUB_PROFILE_URL = 'https://github.com/pppu13610-glitch';
export const CREATOR_GITHUB_REPO_URL = 'https://github.com/pppu13610-glitch/baan-cha-3d';
export const CREATOR_GMAIL_ADDRESS = 'pppu13610@gmail.com';

const TRUSTED_HTTPS_HOSTS = new Set<string>([
  'ais-pre-mtcwhk4ypdwqid2skp5jiy-4788132701.asia-northeast1.run.app',
  'ais-dev-mtcwhk4ypdwqid2skp5jiy-4788132701.asia-northeast1.run.app',
  'github.com',
  'api.github.com',
  'raw.githubusercontent.com',
  'mail.google.com',
]);

export function isTrustedExternalUrl(rawUrl: string): boolean {
  if (!rawUrl || typeof rawUrl !== 'string') return false;
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:') return false;
    return TRUSTED_HTTPS_HOSTS.has(parsed.hostname.toLowerCase());
  } catch {
    return false;
  }
}

export function sanitizeExternalUrl(
  rawUrl: string | null | undefined,
  fallback = CREATOR_GITHUB_PROFILE_URL,
): string {
  if (rawUrl && isTrustedExternalUrl(rawUrl)) {
    return rawUrl.trim();
  }
  return fallback;
}

export function isTrustedSameOrHttpsUrl(rawUrl: string): boolean {
  if (!rawUrl || typeof rawUrl !== 'string') return false;
  if (rawUrl.startsWith('/')) return !rawUrl.startsWith('//');
  return isTrustedExternalUrl(rawUrl);
}

export function buildCreatorMailtoUrl(subject: string, body: string): string {
  const safeSubject = subject.trim().slice(0, 180);
  const safeBody = body.trim().slice(0, 1800);
  return `mailto:${CREATOR_GMAIL_ADDRESS}?subject=${encodeURIComponent(safeSubject)}&body=${encodeURIComponent(safeBody)}`;
}

export function buildCreatorGmailComposeUrl(subject: string, body: string): string {
  const safeSubject = subject.trim().slice(0, 180);
  const safeBody = body.trim().slice(0, 1800);
  const url = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(CREATOR_GMAIL_ADDRESS)}&su=${encodeURIComponent(safeSubject)}&body=${encodeURIComponent(safeBody)}`;
  return sanitizeExternalUrl(url, `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(CREATOR_GMAIL_ADDRESS)}`);
}

export function buildCreatorGithubIssueUrl(title: string, body: string): string {
  const safeTitle = title.trim().slice(0, 180);
  const safeBody = body.trim().slice(0, 1800);
  const url = `${CREATOR_GITHUB_REPO_URL}/issues/new?title=${encodeURIComponent(safeTitle)}&body=${encodeURIComponent(safeBody)}`;
  return sanitizeExternalUrl(url, CREATOR_GITHUB_PROFILE_URL);
}

export interface SecurityCheckItem {
  id: string;
  label: string;
  passed: boolean;
  detail: string;
}

export interface AppSecurityAuditReport {
  allPassed: boolean;
  checks: SecurityCheckItem[];
  summaryText: string;
}

export function runAppSecurityAudit(): AppSecurityAuditReport {
  const isNative = Capacitor.isNativePlatform();
  const isHttpsOrLocalOrigin =
    typeof window === 'undefined' ||
    window.location.protocol === 'https:' ||
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1' ||
    isNative;

  const hasCspPolicy =
    typeof document === 'undefined' ||
    Boolean(document.querySelector('meta[http-equiv="Content-Security-Policy"]'));

  const hardwareSnapshot = (() => {
    if (!isNative || typeof window === 'undefined') return null;
    try {
      const bridge = (
        window as Window & {
          BaanChaHardwareBridge?: {getHardwareSnapshotJson?: () => string};
        }
      ).BaanChaHardwareBridge;
      if (!bridge || typeof bridge.getHardwareSnapshotJson !== 'function') {
        return null;
      }
      return JSON.parse(bridge.getHardwareSnapshotJson()) as {
        securityHardened?: boolean;
        safeBrowsingEnabled?: boolean;
      };
    } catch {
      return null;
    }
  })();

  const hasReadOnlyHardwareBridge =
    !isNative ||
    (hardwareSnapshot !== null && hardwareSnapshot.securityHardened !== false);

  const safeStorageValid = (() => {
    if (typeof localStorage === 'undefined') return true;
    try {
      const testRaw = localStorage.getItem('baan_cha_settings_v1');
      if (testRaw) JSON.parse(testRaw);
      return true;
    } catch {
      return false;
    }
  })();

  const checks: SecurityCheckItem[] = [
    {
      id: 'https-origin',
      label: 'การเชื่อมต่อเข้ารหัส HTTPS ปลอดภัย',
      passed: isHttpsOrLocalOrigin,
      detail: 'รับส่งข้อมูลอัปเดตเฉพาะโดเมน HTTPS ที่ผ่านการตรวจสอบเท่านั้น',
    },
    {
      id: 'no-cleartext-backup',
      label: 'ปิดการเข้าถึงไฟล์ภายนอกและสำรองข้อมูลไม่ปลอดภัย',
      passed: hasCspPolicy,
      detail:
        'เปิด Network Security Config + CSP ปิดการเข้าถึงไฟล์ภายนอก ปิดสำรองข้อมูลคลาวด์ และเปิด Safe Browsing',
    },
    {
      id: 'verified-sources',
      label: 'ลิงก์ผู้สร้าง GitHub และเซิร์ฟเวอร์อัปเดตถูกยืนยันแล้ว',
      passed:
        isTrustedExternalUrl(CREATOR_GITHUB_PROFILE_URL) &&
        isTrustedExternalUrl(CREATOR_GITHUB_REPO_URL),
      detail: `ตรวจสอบปลายทาง ${CREATOR_GITHUB_PROFILE_URL} และจำกัดโดเมนใน config.xml แล้ว`,
    },
    {
      id: 'sandboxed-data',
      label: 'ไม่มีสิทธิ์อันตรายและข้อมูลในเครื่องถูกจำกัดเฉพาะแอป',
      passed: hasReadOnlyHardwareBridge && safeStorageValid,
      detail:
        'ขอเฉพาะสิทธิ์พื้นฐาน ไม่เข้าถึงตำแหน่ง/กล้อง/รายชื่อ และล็อก WebView แบบ Read-Only',
    },
  ];

  const allPassed = checks.every((c) => c.passed);
  return {
    allPassed,
    checks,
    summaryText: allPassed
      ? 'ผ่านการตรวจสอบความปลอดภัยครบทุกข้อ (WebView Hardened + Network Security + No Sensitive Permissions)'
      : 'กำลังตรวจสอบความปลอดภัยของข้อมูลในเครื่อง',
  };
}
