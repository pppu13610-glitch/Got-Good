import {Capacitor} from '@capacitor/core';
import {
  AppVersionEntry,
  ChangeCategory,
  CURRENT_APP_VERSION,
  VERSION_HISTORY,
} from '../data/changelog';
import {
  CREATOR_GITHUB_PROFILE_URL,
  CREATOR_GITHUB_REPO_URL,
  isTrustedSameOrHttpsUrl,
  sanitizeExternalUrl,
} from './security';

export const LIVE_BROWSER_APP_URL =
  'https://ais-pre-mtcwhk4ypdwqid2skp5jiy-4788132701.asia-northeast1.run.app';
export const DEV_BROWSER_APP_URL =
  'https://ais-dev-mtcwhk4ypdwqid2skp5jiy-4788132701.asia-northeast1.run.app';

export const GITHUB_ACCOUNT_USERNAME = 'pppu13610-glitch';
export const GITHUB_PRIMARY_REPO = 'Got-Good';

export const GITHUB_ACCOUNT_REPOS_API =
  `https://api.github.com/users/${GITHUB_ACCOUNT_USERNAME}/repos?sort=updated&per_page=6`;
export const GITHUB_GOTGOOD_RAW_VERSION_URL =
  `https://raw.githubusercontent.com/${GITHUB_ACCOUNT_USERNAME}/${GITHUB_PRIMARY_REPO}/main/public/version.json`;
export const GITHUB_GOTGOOD_RAW_PACKAGE_URL =
  `https://raw.githubusercontent.com/${GITHUB_ACCOUNT_USERNAME}/${GITHUB_PRIMARY_REPO}/main/package.json`;
export const GITHUB_GOTGOOD_RELEASES_API =
  `https://api.github.com/repos/${GITHUB_ACCOUNT_USERNAME}/${GITHUB_PRIMARY_REPO}/releases/latest`;
export const GITHUB_GOTGOOD_TAGS_API =
  `https://api.github.com/repos/${GITHUB_ACCOUNT_USERNAME}/${GITHUB_PRIMARY_REPO}/tags`;

const SEMVER_REGEX = /^[0-9]+\.[0-9]+\.[0-9]+$/;

export interface RemoteVersionManifest {
  version: string;
  previousVersion?: string;
  releaseDate?: string;
  releaseTitle?: string;
  browserUrl?: string;
  devBrowserUrl?: string;
  githubUrl?: string;
  repoName?: string;
  sourceDetail?: string;
  highlights?: string[];
}

export interface VersionDeltaAnalysis {
  currentVersion: string;
  targetVersion: string;
  hasUpdate: boolean;
  versionsBehind: number;
  missingReleases: AppVersionEntry[];
  categoryBreakdown: Record<ChangeCategory, number>;
  comparisonSummary: string;
  githubProfileUrl: string;
  githubRepoUrl: string;
  browserAppUrl: string;
}

export interface GithubAccountCheckDetails {
  account: string;
  repo: string;
  checkedReposCount: number;
  checkedVersion: string;
  checkedAtLabel: string;
  isTargetAccount: boolean;
  hasNewVersion: boolean;
  verifiedUrl: string;
  sourceDetail: string;
  reachability: 'ok' | 'rate-limited' | 'unreachable';
  highlights?: string[];
}

export interface UpdateCheckResult {
  status: 'up-to-date' | 'update-ready' | 'offline';
  currentVersion: string;
  latestVersion: string;
  remoteManifest: RemoteVersionManifest | null;
  waitingWorker: ServiceWorker | null;
  targetSyncUrl: string | null;
  isNativeApp: boolean;
  checkedFromBrowserServer: boolean;
  checkedFromGithub: boolean;
  githubAccountDetails?: GithubAccountCheckDetails;
  sourceLabel: string;
  checkedAtLabel: string;
  analysis: VersionDeltaAnalysis;
}

function normalizeSemver(raw: string | undefined | null): string | null {
  if (!raw || typeof raw !== 'string') return null;
  const cleaned = raw.replace(/^v/i, '').trim().split('-')[0].split('+')[0];
  return SEMVER_REGEX.test(cleaned) ? cleaned : null;
}

export function compareSemver(a: string, b: string): number {
  const pa = a
    .replace(/^v/i, '')
    .split('.')
    .map((n) => Number.parseInt(n, 10) || 0);
  const pb = b
    .replace(/^v/i, '')
    .split('.')
    .map((n) => Number.parseInt(n, 10) || 0);
  const len = Math.max(pa.length, pb.length);
  for (let i = 0; i < len; i++) {
    const va = pa[i] ?? 0;
    const vb = pb[i] ?? 0;
    if (va > vb) return 1;
    if (va < vb) return -1;
  }
  return 0;
}

function pickHigherManifest(
  current: RemoteVersionManifest | null,
  candidate: RemoteVersionManifest | null,
): RemoteVersionManifest | null {
  if (!candidate) return current;
  if (!current) return candidate;
  const cmp = compareSemver(candidate.version, current.version);
  if (cmp > 0) return candidate;
  if (cmp === 0) {
    // Prefer the manifest with richer metadata (highlights/title)
    const currentScore =
      (current.highlights?.length ? 2 : 0) + (current.releaseTitle ? 1 : 0);
    const candidateScore =
      (candidate.highlights?.length ? 2 : 0) + (candidate.releaseTitle ? 1 : 0);
    if (candidateScore > currentScore) return candidate;
  }
  return current;
}

export function buildRemoteVersionEntry(
  manifest: RemoteVersionManifest,
  fallbackCurrentVersion = CURRENT_APP_VERSION,
): AppVersionEntry {
  const highlights = manifest.highlights ?? [];
  const changes =
    highlights.length > 0
      ? highlights.map((item, idx) => ({
          category: (idx === 0 ? 'ฟีเจอร์ใหม่' : 'ประสิทธิภาพ') as ChangeCategory,
          title: item,
          detail: `รายการอัปเดตจากบัญชี GitHub @${GITHUB_ACCOUNT_USERNAME}${manifest.repoName ? ` (${manifest.repoName})` : ''}`,
        }))
      : [
          {
            category: 'ฟีเจอร์ใหม่' as ChangeCategory,
            title: `อัปเดตเวอร์ชั่นใหม่ v${manifest.version}`,
            detail: `ตรวจพบเวอร์ชั่นใหม่จากบัญชี GitHub @${GITHUB_ACCOUNT_USERNAME}${manifest.repoName ? ` (${manifest.repoName})` : ''} แตะปุ่มอัปเดตเพื่อนำเวอร์ชั่นใหม่ขึ้นแอปทันที`,
          },
        ];

  return {
    version: manifest.version,
    previousVersion: manifest.previousVersion ?? fallbackCurrentVersion,
    releaseDate: manifest.releaseDate ?? 'ล่าสุด',
    releaseTitle:
      manifest.releaseTitle ??
      `เวอร์ชั่นใหม่ v${manifest.version} จาก @${GITHUB_ACCOUNT_USERNAME}`,
    summary: `ตรวจพบเวอร์ชั่นใหม่ v${manifest.version} บนบัญชี GitHub @${GITHUB_ACCOUNT_USERNAME}${manifest.repoName ? ` คลัง ${manifest.repoName}` : ''} พร้อมติดตั้งและอัปเดตขึ้นบนแอปทันที`,
    changes,
  };
}

export function analyzeVersionUpdate(
  currentVersion: string,
  latestVersion: string,
  remoteManifest: RemoteVersionManifest | null,
): VersionDeltaAnalysis {
  const hasUpdate = compareSemver(latestVersion, currentVersion) > 0;
  const missingReleases = VERSION_HISTORY.filter(
    (entry) => compareSemver(entry.version, currentVersion) > 0,
  );

  const categoryBreakdown: Record<ChangeCategory, number> = {
    ฟีเจอร์ใหม่: 0,
    เมนูชาและสูตร: 0,
    'ภาพและ 3 มิติ': 0,
    ประสิทธิภาพ: 0,
  };

  const inspectList =
    missingReleases.length > 0
      ? missingReleases
      : remoteManifest && hasUpdate
        ? [buildRemoteVersionEntry(remoteManifest, currentVersion)]
        : VERSION_HISTORY.slice(0, 1);

  for (const rel of inspectList) {
    for (const ch of rel.changes) {
      categoryBreakdown[ch.category] += 1;
    }
  }

  const versionsBehind = hasUpdate
    ? Math.max(1, missingReleases.length)
    : 0;

  let comparisonSummary = `ตัวเกมของคุณ (v${currentVersion}) ตรงกับเวอร์ชั่นล่าสุดบนบัญชี @${GITHUB_ACCOUNT_USERNAME} แล้ว`;
  if (hasUpdate) {
    const highlightCount = remoteManifest?.highlights?.length ?? 0;
    comparisonSummary =
      missingReleases.length > 0
        ? `พบอัปเดตใหม่ v${latestVersion} จากบัญชี @${GITHUB_ACCOUNT_USERNAME} (ใหม่กว่าเดิม ${missingReleases.length} รุ่น) รวม ${Object.values(categoryBreakdown).reduce((a, b) => a + b, 0)} รายการปรับปรุง`
        : `พบเวอร์ชั่นใหม่ v${latestVersion} จากบัญชี @${GITHUB_ACCOUNT_USERNAME}${remoteManifest?.repoName ? ` (${remoteManifest.repoName})` : ''}${highlightCount > 0 ? ` · รายละเอียดใหม่ ${highlightCount} หัวข้อ` : ''}`;
  }

  return {
    currentVersion,
    targetVersion: latestVersion,
    hasUpdate,
    versionsBehind,
    missingReleases,
    categoryBreakdown,
    comparisonSummary,
    githubProfileUrl: CREATOR_GITHUB_PROFILE_URL,
    githubRepoUrl: sanitizeExternalUrl(
      remoteManifest?.githubUrl,
      CREATOR_GITHUB_REPO_URL,
    ),
    browserAppUrl: sanitizeExternalUrl(
      remoteManifest?.browserUrl,
      LIVE_BROWSER_APP_URL,
    ),
  };
}

async function fetchJsonWithTimeout<T>(
  url: string,
  timeoutMs = 4200,
  headers?: Record<string, string>,
): Promise<{ok: true; data: T} | {ok: false; status: number}> {
  if (!isTrustedSameOrHttpsUrl(url)) return {ok: false, status: 0};
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const sep = url.includes('?') ? '&' : '?';
    const res = await fetch(`${url}${sep}t=${Date.now()}`, {
      cache: 'no-store',
      signal: controller.signal,
      headers,
    });
    if (!res.ok) return {ok: false, status: res.status};
    const data = (await res.json()) as T;
    return {ok: true, data};
  } catch {
    return {ok: false, status: 0};
  } finally {
    window.clearTimeout(timer);
  }
}

async function fetchManifestWithTimeout(
  url: string,
  timeoutMs = 4200,
  extra?: Partial<RemoteVersionManifest>,
): Promise<RemoteVersionManifest | null> {
  const res = await fetchJsonWithTimeout<Partial<RemoteVersionManifest>>(
    url,
    timeoutMs,
  );
  if (!res.ok || !res.data || typeof res.data.version !== 'string') return null;
  const normalized = normalizeSemver(res.data.version);
  if (!normalized) return null;
  return {
    version: normalized,
    previousVersion: res.data.previousVersion,
    releaseDate: res.data.releaseDate,
    releaseTitle: res.data.releaseTitle,
    browserUrl: res.data.browserUrl
      ? sanitizeExternalUrl(res.data.browserUrl, LIVE_BROWSER_APP_URL)
      : undefined,
    devBrowserUrl: res.data.devBrowserUrl
      ? sanitizeExternalUrl(res.data.devBrowserUrl, DEV_BROWSER_APP_URL)
      : undefined,
    githubUrl: res.data.githubUrl
      ? sanitizeExternalUrl(res.data.githubUrl, CREATOR_GITHUB_PROFILE_URL)
      : undefined,
    highlights: Array.isArray(res.data.highlights)
      ? res.data.highlights.filter((item): item is string => typeof item === 'string')
      : undefined,
    ...extra,
  };
}

async function fetchGithubPackageVersion(
  repoName: string,
  branch = 'main',
  timeoutMs = 3500,
): Promise<RemoteVersionManifest | null> {
  const url = `https://raw.githubusercontent.com/${GITHUB_ACCOUNT_USERNAME}/${repoName}/${branch}/package.json`;
  const res = await fetchJsonWithTimeout<{version?: string; name?: string}>(
    url,
    timeoutMs,
  );
  if (!res.ok) return null;
  const pkgVersion = normalizeSemver(res.data.version);
  if (!pkgVersion) return null;
  return {
    version: pkgVersion,
    releaseTitle: `GitHub ${repoName} v${pkgVersion} (@${GITHUB_ACCOUNT_USERNAME})`,
    githubUrl: sanitizeExternalUrl(
      `https://github.com/${GITHUB_ACCOUNT_USERNAME}/${repoName}`,
      CREATOR_GITHUB_REPO_URL,
    ),
    browserUrl: LIVE_BROWSER_APP_URL,
    repoName,
    sourceDetail: `${repoName}/package.json`,
  };
}

async function fetchHtmlMetaVersionFallback(
  browserUrl: string,
  timeoutMs = 3500,
): Promise<RemoteVersionManifest | null> {
  if (!isTrustedSameOrHttpsUrl(browserUrl)) return null;
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${browserUrl}/?t=${Date.now()}`, {
      cache: 'no-store',
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const html = await res.text();
    const match = html.match(
      /<meta\s+name=["']app-version["']\s+content=["']([0-9]+\.[0-9]+\.[0-9]+)["']/i,
    );
    if (!match) return null;
    return {
      version: match[1],
      browserUrl,
      githubUrl: CREATOR_GITHUB_PROFILE_URL,
      sourceDetail: 'Browser Meta Tag',
    };
  } catch {
    return null;
  } finally {
    window.clearTimeout(timer);
  }
}

interface GithubRepoCheckOutcome {
  manifest: RemoteVersionManifest | null;
  checkedReposCount: number;
  primaryRepoChecked: string;
  reachability: 'ok' | 'rate-limited' | 'unreachable';
}

interface GithubRepoApiItem {
  name?: string;
  default_branch?: string;
  html_url?: string;
  fork?: boolean;
  archived?: boolean;
}

/**
 * Checks GitHub account pppu13610-glitch thoroughly:
 * - Primary repo Got-Good (public/version.json, package.json, releases/latest, tags)
 * - Lists recent public repos under pppu13610-glitch and checks their version.json / package.json
 * Picks the highest valid semver version found across all sources.
 */
async function fetchGithubAccountReleaseInfo(
  timeoutMs = 4200,
): Promise<GithubRepoCheckOutcome> {
  let bestManifest: RemoteVersionManifest | null = null;
  let checkedReposCount = 1; // Always checks Got-Good
  let primaryRepoChecked = GITHUB_PRIMARY_REPO;
  let sawOkResponse = false;
  let sawRateLimit = false;

  const ghHeaders = {Accept: 'application/vnd.github+json'};

  // 1. Check Got-Good raw files (fast, no REST API rate limit) + releases/tags + account repos list in parallel
  const [rawVersion, rawPkg, releaseRes, tagsRes, reposRes] = await Promise.all([
    fetchManifestWithTimeout(GITHUB_GOTGOOD_RAW_VERSION_URL, timeoutMs, {
      repoName: GITHUB_PRIMARY_REPO,
      sourceDetail: `${GITHUB_PRIMARY_REPO}/public/version.json`,
      githubUrl: CREATOR_GITHUB_REPO_URL,
    }),
    fetchGithubPackageVersion(GITHUB_PRIMARY_REPO, 'main', timeoutMs),
    fetchJsonWithTimeout<{
      tag_name?: string;
      name?: string;
      published_at?: string;
      body?: string;
      html_url?: string;
    }>(GITHUB_GOTGOOD_RELEASES_API, timeoutMs, ghHeaders),
    fetchJsonWithTimeout<Array<{name?: string}>>(
      GITHUB_GOTGOOD_TAGS_API,
      timeoutMs,
      ghHeaders,
    ),
    fetchJsonWithTimeout<GithubRepoApiItem[]>(
      GITHUB_ACCOUNT_REPOS_API,
      timeoutMs,
      ghHeaders,
    ),
  ]);

  if (rawVersion) {
    sawOkResponse = true;
    bestManifest = pickHigherManifest(bestManifest, rawVersion);
  }
  if (rawPkg) {
    sawOkResponse = true;
    bestManifest = pickHigherManifest(bestManifest, rawPkg);
  }

  if (releaseRes.ok) {
    sawOkResponse = true;
    const rawTag = normalizeSemver(releaseRes.data.tag_name);
    if (rawTag) {
      const highlights =
        typeof releaseRes.data.body === 'string'
          ? releaseRes.data.body
              .split('\n')
              .map((l) => l.replace(/^[-*•]\s*/, '').trim())
              .filter((l) => l.length > 4)
              .slice(0, 6)
          : undefined;
      bestManifest = pickHigherManifest(bestManifest, {
        version: rawTag,
        releaseTitle:
          releaseRes.data.name ||
          `GitHub Release v${rawTag} (@${GITHUB_ACCOUNT_USERNAME})`,
        releaseDate: releaseRes.data.published_at?.slice(0, 10),
        githubUrl: sanitizeExternalUrl(
          releaseRes.data.html_url,
          CREATOR_GITHUB_REPO_URL,
        ),
        browserUrl: LIVE_BROWSER_APP_URL,
        repoName: GITHUB_PRIMARY_REPO,
        sourceDetail: `${GITHUB_PRIMARY_REPO} Release`,
        highlights,
      });
    }
  } else if (releaseRes.status === 403 || releaseRes.status === 429) {
    sawRateLimit = true;
  }

  if (tagsRes.ok) {
    sawOkResponse = true;
    if (Array.isArray(tagsRes.data)) {
      for (const tag of tagsRes.data) {
        const tagVer = normalizeSemver(tag.name);
        if (tagVer) {
          bestManifest = pickHigherManifest(bestManifest, {
            version: tagVer,
            releaseTitle: `GitHub Tag v${tagVer} (@${GITHUB_ACCOUNT_USERNAME})`,
            githubUrl: CREATOR_GITHUB_REPO_URL,
            browserUrl: LIVE_BROWSER_APP_URL,
            repoName: GITHUB_PRIMARY_REPO,
            sourceDetail: `${GITHUB_PRIMARY_REPO} Tag`,
          });
        }
      }
    }
  } else if (tagsRes.status === 403 || tagsRes.status === 429) {
    sawRateLimit = true;
  }

  // 2. Also inspect any other recent non-fork repos under pppu13610-glitch
  if (reposRes.ok && Array.isArray(reposRes.data)) {
    sawOkResponse = true;
    const otherRepos = reposRes.data.filter(
      (r) =>
        typeof r.name === 'string' &&
        r.name.length > 0 &&
        r.name.toLowerCase() !== GITHUB_PRIMARY_REPO.toLowerCase() &&
        !r.fork &&
        !r.archived,
    );
    checkedReposCount = 1 + otherRepos.length;

    if (otherRepos.length > 0) {
      const extraManifests = await Promise.all(
        otherRepos.slice(0, 4).map(async (repo) => {
          const repoName = repo.name as string;
          const branch = repo.default_branch || 'main';
          const repoUrl = sanitizeExternalUrl(
            repo.html_url,
            `https://github.com/${GITHUB_ACCOUNT_USERNAME}/${repoName}`,
          );
          const versionJsonUrl = `https://raw.githubusercontent.com/${GITHUB_ACCOUNT_USERNAME}/${repoName}/${branch}/public/version.json`;
          const found = await fetchManifestWithTimeout(
            versionJsonUrl,
            3200,
            {
              repoName,
              sourceDetail: `${repoName}/public/version.json`,
              githubUrl: repoUrl,
            },
          );
          if (found) return found;
          return fetchGithubPackageVersion(repoName, branch, 2800);
        }),
      );

      for (const extra of extraManifests) {
        if (extra) {
          const before = bestManifest?.version;
          bestManifest = pickHigherManifest(bestManifest, extra);
          if (bestManifest === extra && (!before || compareSemver(extra.version, before) > 0)) {
            primaryRepoChecked = extra.repoName || primaryRepoChecked;
          }
        }
      }
    }
  } else if (!reposRes.ok && (reposRes.status === 403 || reposRes.status === 429)) {
    sawRateLimit = true;
  }

  const reachability: GithubRepoCheckOutcome['reachability'] = sawOkResponse
    ? 'ok'
    : sawRateLimit
      ? 'rate-limited'
      : 'unreachable';

  return {
    manifest: bestManifest,
    checkedReposCount,
    primaryRepoChecked: bestManifest?.repoName ?? primaryRepoChecked,
    reachability,
  };
}

/**
 * Checks specifically for updates at the GitHub account pppu13610-glitch.
 */
export async function checkGithubAccountVersion(): Promise<UpdateCheckResult> {
  const checkedAtLabel = new Date().toLocaleTimeString('th-TH', {
    hour: '2-digit',
    minute: '2-digit',
  });
  const isNativeApp = Capacitor.isNativePlatform();

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return {
      status: 'offline',
      currentVersion: CURRENT_APP_VERSION,
      latestVersion: CURRENT_APP_VERSION,
      remoteManifest: null,
      waitingWorker: null,
      targetSyncUrl: null,
      isNativeApp,
      checkedFromBrowserServer: false,
      checkedFromGithub: false,
      sourceLabel: 'โหมดออฟไลน์ในเครื่อง',
      checkedAtLabel,
      analysis: analyzeVersionUpdate(
        CURRENT_APP_VERSION,
        CURRENT_APP_VERSION,
        null,
      ),
    };
  }

  const ghOutcome = await fetchGithubAccountReleaseInfo(4500);
  const githubManifest = ghOutcome.manifest;
  const targetVersion = githubManifest?.version ?? CURRENT_APP_VERSION;
  const hasNewer = compareSemver(targetVersion, CURRENT_APP_VERSION) > 0;
  const analysis = analyzeVersionUpdate(
    CURRENT_APP_VERSION,
    targetVersion,
    githubManifest,
  );
  const verifiedUrl = sanitizeExternalUrl(
    githubManifest?.githubUrl,
    CREATOR_GITHUB_REPO_URL,
  );

  return {
    status: hasNewer ? 'update-ready' : 'up-to-date',
    currentVersion: CURRENT_APP_VERSION,
    latestVersion: targetVersion,
    remoteManifest: githubManifest,
    waitingWorker: null,
    targetSyncUrl: sanitizeExternalUrl(
      githubManifest?.browserUrl,
      LIVE_BROWSER_APP_URL,
    ),
    isNativeApp,
    checkedFromBrowserServer: false,
    checkedFromGithub: ghOutcome.reachability === 'ok',
    githubAccountDetails: {
      account: GITHUB_ACCOUNT_USERNAME,
      repo: ghOutcome.primaryRepoChecked,
      checkedReposCount: ghOutcome.checkedReposCount,
      checkedVersion: targetVersion,
      checkedAtLabel,
      isTargetAccount: true,
      hasNewVersion: hasNewer,
      verifiedUrl,
      sourceDetail:
        githubManifest?.sourceDetail ??
        (ghOutcome.reachability === 'rate-limited'
          ? 'GitHub API จำกัดชั่วคราว'
          : `${GITHUB_PRIMARY_REPO}`),
      reachability: ghOutcome.reachability,
      highlights: githubManifest?.highlights,
    },
    sourceLabel: `GitHub บัญชี @${GITHUB_ACCOUNT_USERNAME} (${ghOutcome.primaryRepoChecked})`,
    checkedAtLabel,
    analysis,
  };
}

export async function checkLiveBrowserVersion(): Promise<UpdateCheckResult> {
  const checkedAtLabel = new Date().toLocaleTimeString('th-TH', {
    hour: '2-digit',
    minute: '2-digit',
  });
  const isNativeApp = Capacitor.isNativePlatform();

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return {
      status: 'offline',
      currentVersion: CURRENT_APP_VERSION,
      latestVersion: CURRENT_APP_VERSION,
      remoteManifest: null,
      waitingWorker: null,
      targetSyncUrl: null,
      isNativeApp,
      checkedFromBrowserServer: false,
      checkedFromGithub: false,
      sourceLabel: 'โหมดออฟไลน์ในเครื่อง',
      checkedAtLabel,
      analysis: analyzeVersionUpdate(
        CURRENT_APP_VERSION,
        CURRENT_APP_VERSION,
        null,
      ),
    };
  }

  let waitingWorker: ServiceWorker | null = null;
  if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
    try {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg) {
        await reg.update().catch(() => {});
        if (reg.waiting) {
          waitingWorker = reg.waiting;
        }
      }
    } catch {
      // Ignore service worker probe errors
    }
  }

  const currentOrigin =
    typeof window !== 'undefined' ? window.location.origin : '';
  const shouldCheckHostedBrowser =
    isNativeApp ||
    (currentOrigin !== LIVE_BROWSER_APP_URL &&
      currentOrigin !== DEV_BROWSER_APP_URL &&
      !currentOrigin.includes('localhost'));

  const [sameOriginManifest, liveManifestDirect, ghOutcome] =
    await Promise.all([
      fetchManifestWithTimeout('/version.json'),
      shouldCheckHostedBrowser
        ? fetchManifestWithTimeout(`${LIVE_BROWSER_APP_URL}/version.json`).then(
            async (res) =>
              res ??
              (await fetchManifestWithTimeout(
                `${DEV_BROWSER_APP_URL}/version.json`,
              )) ??
              (await fetchHtmlMetaVersionFallback(LIVE_BROWSER_APP_URL)),
          )
        : Promise.resolve(null),
      fetchGithubAccountReleaseInfo(4200),
    ]);

  const githubManifest = ghOutcome.manifest;
  let bestManifest: RemoteVersionManifest | null = sameOriginManifest;
  let checkedFromBrowserServer = Boolean(sameOriginManifest);
  const checkedFromGithub = ghOutcome.reachability === 'ok';

  if (liveManifestDirect) {
    const before = bestManifest;
    bestManifest = pickHigherManifest(bestManifest, liveManifestDirect);
    if (bestManifest !== before) {
      checkedFromBrowserServer = true;
    }
  }

  if (githubManifest) {
    bestManifest = pickHigherManifest(bestManifest, githubManifest);
  }

  const latestVersion = bestManifest?.version ?? CURRENT_APP_VERSION;
  const hasNewerVersion =
    compareSemver(latestVersion, CURRENT_APP_VERSION) > 0;
  const targetSyncUrl = sanitizeExternalUrl(
    bestManifest?.browserUrl,
    LIVE_BROWSER_APP_URL,
  );

  const sourceLabel =
    checkedFromGithub && checkedFromBrowserServer
      ? `GitHub (@${GITHUB_ACCOUNT_USERNAME}) + Browser`
      : checkedFromGithub
        ? `GitHub บัญชี @${GITHUB_ACCOUNT_USERNAME}`
        : checkedFromBrowserServer
          ? 'Browser Server ปัจจุบัน'
          : 'ตรวจสอบในเครื่อง';

  const analysis = analyzeVersionUpdate(
    CURRENT_APP_VERSION,
    latestVersion,
    bestManifest,
  );

  return {
    status: hasNewerVersion || waitingWorker ? 'update-ready' : 'up-to-date',
    currentVersion: CURRENT_APP_VERSION,
    latestVersion,
    remoteManifest: bestManifest,
    waitingWorker,
    targetSyncUrl,
    isNativeApp,
    checkedFromBrowserServer,
    checkedFromGithub,
    githubAccountDetails: {
      account: GITHUB_ACCOUNT_USERNAME,
      repo: ghOutcome.primaryRepoChecked,
      checkedReposCount: ghOutcome.checkedReposCount,
      checkedVersion: githubManifest?.version ?? latestVersion,
      checkedAtLabel,
      isTargetAccount: true,
      hasNewVersion:
        Boolean(githubManifest) &&
        compareSemver(githubManifest!.version, CURRENT_APP_VERSION) > 0,
      verifiedUrl: sanitizeExternalUrl(
        githubManifest?.githubUrl,
        CREATOR_GITHUB_REPO_URL,
      ),
      sourceDetail:
        githubManifest?.sourceDetail ??
        (ghOutcome.reachability === 'rate-limited'
          ? 'GitHub API จำกัดชั่วคราว'
          : ghOutcome.primaryRepoChecked),
      reachability: ghOutcome.reachability,
      highlights: githubManifest?.highlights,
    },
    sourceLabel,
    checkedAtLabel,
    analysis,
  };
}

/**
 * Applies the update directly inside the app:
 * - Clears stale Service Worker & CacheStorage entries
 * - Activates any waiting Service Worker
 * - If inside Capacitor native APK and a newer hosted browser URL exists, switches seamlessly inside WebView
 * - Otherwise forces a clean reload so the browser/PWA boots the latest version
 */
export async function applyInAppUpdate(
  result: UpdateCheckResult | null,
): Promise<void> {
  if (result?.waitingWorker) {
    try {
      result.waitingWorker.postMessage({type: 'SKIP_WAITING'});
    } catch {
      // Ignore postMessage failure
    }
  }

  if (typeof caches !== 'undefined') {
    try {
      const keys = await caches.keys();
      await Promise.all(keys.map((k) => caches.delete(k)));
    } catch {
      // Ignore CacheStorage cleanup errors
    }
  }

  if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
    try {
      const regs = await navigator.serviceWorker.getRegistrations();
      await Promise.all(regs.map((r) => r.update().catch(() => {})));
    } catch {
      // Ignore SW refresh errors
    }
  }

  if (typeof window === 'undefined') return;

  const isNative = Capacitor.isNativePlatform();
  const hasNewerRemote =
    result && compareSemver(result.latestVersion, CURRENT_APP_VERSION) > 0;

  if (isNative && hasNewerRemote && result?.targetSyncUrl) {
    const safeTarget = sanitizeExternalUrl(
      result.targetSyncUrl,
      LIVE_BROWSER_APP_URL,
    );
    window.location.replace(safeTarget);
    return;
  }

  // In browser/PWA, reload with clean cache-busting parameter
  const url = new URL(window.location.href);
  url.searchParams.set('v', result?.latestVersion ?? CURRENT_APP_VERSION);
  url.searchParams.set('ts', String(Date.now()));
  window.location.replace(url.toString());
}
