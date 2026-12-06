import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { appendFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { dispatchMonitorAlert } from './monitoring';
import { getReportCategoryLabel, isReportCategory, type ReportCategory } from './report-categories';

export { getReportCategoryLabel, REPORT_CATEGORIES, type ReportCategory } from './report-categories';

export type ReportSubmissionInput = {
  category: ReportCategory;
  pagePath: string;
  toolId?: string;
  locale: 'tr' | 'en';
  note?: string;
  website?: string;
};

export type BugReport = {
  id: string;
  category: ReportCategory;
  pagePath: string;
  toolId?: string;
  locale: 'tr' | 'en';
  note?: string;
  status: 'pending-review';
  createdAt: string;
};

const MAX_IN_MEMORY = 500;
const reports: BugReport[] = [];
const duplicateGuard = new Map<string, number>();
let hydratedFromDisk = false;

const reportsDir = () => process.env.REPORTS_CACHE_DIR || join(process.cwd(), '.cache', 'reports');
const reportsFile = () => join(reportsDir(), 'reports.jsonl');
const isTestEnv = () => process.env.NODE_ENV === 'test' || Boolean(process.env.NODE_TEST_CONTEXT);

function hydrateFromDiskOnce(): void {
  if (hydratedFromDisk || isTestEnv()) return;
  hydratedFromDisk = true;
  try {
    const raw = readFileSync(reportsFile(), 'utf8');
    const lines = raw.split('\n').filter((line) => line.trim().length > 0);
    const loaded: BugReport[] = [];
    for (const line of lines.slice(-MAX_IN_MEMORY)) {
      try {
        const parsed = JSON.parse(line) as Partial<BugReport>;
        if (
          typeof parsed.id === 'string' &&
          isReportCategory(parsed.category) &&
          typeof parsed.pagePath === 'string' &&
          typeof parsed.createdAt === 'string'
        ) {
          loaded.push({
            id: parsed.id,
            category: parsed.category,
            pagePath: parsed.pagePath,
            ...(typeof parsed.toolId === 'string' ? { toolId: parsed.toolId } : {}),
            locale: parsed.locale === 'en' ? 'en' : 'tr',
            ...(typeof parsed.note === 'string' ? { note: parsed.note } : {}),
            status: 'pending-review',
            createdAt: parsed.createdAt,
          });
        }
      } catch {
        /* ignore malformed historical line */
      }
    }
    if (loaded.length > 0) {
      reports.push(...loaded.reverse().slice(0, MAX_IN_MEMORY));
    }
  } catch {
    /* file does not exist yet on fresh deployments */
  }
}

export function validateReportSubmission(
  raw: unknown,
): { ok: true; data: ReportSubmissionInput } | { ok: false; error: string } {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, error: 'Geçersiz bildirim verisi.' };
  }
  const body = raw as Record<string, unknown>;
  if (!isReportCategory(body.category)) {
    return { ok: false, error: 'Lütfen geçerli bir sorun türü seçin.' };
  }

  const rawPath = typeof body.pagePath === 'string' ? body.pagePath.trim() : '';
  if (!rawPath || rawPath.length > 200) {
    return { ok: false, error: 'Geçersiz sayfa bilgisi.' };
  }
  const pagePath = rawPath.startsWith('/') ? rawPath : `/${rawPath}`;

  let toolId: string | undefined;
  if (body.toolId !== undefined && body.toolId !== null && body.toolId !== '') {
    if (typeof body.toolId !== 'string') return { ok: false, error: 'Geçersiz araç kimliği.' };
    const cleanTool = body.toolId.trim();
    if (cleanTool.length > 80 || !/^[a-z0-9:-]+$/i.test(cleanTool)) {
      return { ok: false, error: 'Geçersiz araç kimliği.' };
    }
    toolId = cleanTool;
  }

  const locale: 'tr' | 'en' = body.locale === 'en' ? 'en' : 'tr';

  let note: string | undefined;
  if (body.note !== undefined && body.note !== null) {
    if (typeof body.note !== 'string') return { ok: false, error: 'Açıklama metin olmalı.' };
    const cleanNote = body.note.trim();
    if (cleanNote.length > 500) {
      return { ok: false, error: 'Açıklama en fazla 500 karakter olabilir.' };
    }
    if (cleanNote.length > 0) note = cleanNote;
  }

  let website: string | undefined;
  if (body.website !== undefined && body.website !== null) {
    if (typeof body.website !== 'string' || body.website.length > 100) {
      return { ok: false, error: 'Geçersiz bildirim verisi.' };
    }
    website = body.website;
  }

  return {
    ok: true,
    data: {
      category: body.category,
      pagePath,
      ...(toolId ? { toolId } : {}),
      locale,
      ...(note ? { note } : {}),
      ...(website !== undefined ? { website } : {}),
    },
  };
}

export function createBugReport(
  input: ReportSubmissionInput,
  clientKey: string,
): { report: BugReport; duplicate: boolean } {
  hydrateFromDiskOnce();
  const dedupeKey = `${clientKey}|${input.pagePath}|${input.category}`;
  const now = Date.now();
  const prevAt = duplicateGuard.get(dedupeKey);
  if (prevAt && now - prevAt < 15 * 60_000) {
    const existing = reports.find(
      (r) => r.pagePath === input.pagePath && r.category === input.category,
    );
    if (existing) return { report: existing, duplicate: true };
  }
  duplicateGuard.set(dedupeKey, now);
  if (duplicateGuard.size > 2000) duplicateGuard.delete(duplicateGuard.keys().next().value!);

  const report: BugReport = {
    id: `RPT-${randomUUID().slice(0, 8).toUpperCase()}`,
    category: input.category,
    pagePath: input.pagePath,
    ...(input.toolId ? { toolId: input.toolId } : {}),
    locale: input.locale,
    ...(input.note ? { note: input.note } : {}),
    status: 'pending-review',
    createdAt: new Date(now).toISOString(),
  };

  reports.unshift(report);
  if (reports.length > MAX_IN_MEMORY) reports.pop();

  if (!isTestEnv()) {
    void persistReport(report);
    const label = getReportCategoryLabel(report.category, 'tr');
    const summaryParts = [
      `${report.pagePath}`,
      ...(report.toolId ? [`(${report.toolId})`] : []),
      `— ${label}`,
      `(Takip: ${report.id})`,
      ...(report.note ? [`| Not: ${report.note}`] : []),
    ];
    void dispatchMonitorAlert({
      key: `report:${report.id}`,
      severity: 'warning',
      title: `Kullanıcı hata bildirimi (${report.pagePath})`,
      message: summaryParts.join(' '),
      pagePath: report.pagePath,
      ...(report.toolId ? { toolId: report.toolId } : {}),
      locale: report.locale,
      report,
    });
  }

  return { report, duplicate: false };
}

async function persistReport(report: BugReport): Promise<void> {
  try {
    await mkdir(reportsDir(), { recursive: true, mode: 0o700 });
    await appendFile(reportsFile(), JSON.stringify(report) + '\n', { mode: 0o600 });
  } catch {
    // Persistence failure must not break the tracking response.
  }
}

export function getReportById(id: string) {
  hydrateFromDiskOnce();
  const found = reports.find((r) => r.id === id);
  if (!found) return undefined;
  return {
    id: found.id,
    category: found.category,
    pagePath: found.pagePath,
    ...(found.toolId ? { toolId: found.toolId } : {}),
    locale: found.locale,
    status: found.status,
    createdAt: found.createdAt,
  };
}

export function getReportsSummary() {
  hydrateFromDiskOnce();
  const byCategory: Record<string, number> = {};
  for (const r of reports) {
    byCategory[r.category] = (byCategory[r.category] ?? 0) + 1;
  }
  return {
    totalReceived: reports.length,
    pendingReview: reports.length,
    byCategory,
    lastReportedAt: reports[0]?.createdAt,
  };
}

export function listBugReports(limit = 50): BugReport[] {
  hydrateFromDiskOnce();
  const bounded = Math.min(200, Math.max(1, Math.trunc(limit)));
  return reports.slice(0, bounded);
}

export function resetReportsForTests() {
  reports.length = 0;
  duplicateGuard.clear();
  hydratedFromDisk = false;
}
