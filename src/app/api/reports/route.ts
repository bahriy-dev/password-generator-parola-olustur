import {
  createBugReport,
  getReportById,
  getReportsSummary,
  listBugReports,
  validateReportSubmission,
} from '@/lib/reports';
import {
  createRequestRateLimiter,
  rateLimitResponse,
  requestRateLimitKey,
} from '@/lib/request-rate-limit';
import { equalText } from '@/lib/security';

const allowPostReport = createRequestRateLimiter({ limit: 8, windowMs: 10 * 60_000 });
const allowGetReport = createRequestRateLimiter({ limit: 30, windowMs: 60_000 });

function isAuthorizedAdmin(request: Request): boolean {
  const configuredKey = process.env.DEVCONTROL_INGEST_KEY?.trim();
  if (!configuredKey) return false;
  const authHeader = request.headers.get('authorization')?.trim();
  const bearerToken = authHeader?.toLowerCase().startsWith('bearer ')
    ? authHeader.slice(7).trim()
    : '';
  const apiKey = request.headers.get('x-api-key')?.trim() ?? '';
  const candidate = bearerToken || apiKey;
  return candidate.length > 0 && equalText(candidate, configuredKey);
}

export async function POST(request: Request) {
  const clientKey = requestRateLimitKey(request);
  const rate = allowPostReport(clientKey);
  if (!rate.allowed) return rateLimitResponse(rate.retryAfterSeconds);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Geçersiz bildirim verisi.' }, { status: 400 });
  }

  const parsed = validateReportSubmission(body);
  if (!parsed.ok) {
    return Response.json({ error: parsed.error }, { status: 400 });
  }

  // Honeypot spam trap: respond 202 without storing or alerting if bot filled hidden field.
  if (parsed.data.website && parsed.data.website.trim().length > 0) {
    return Response.json(
      { ok: true, id: 'RPT-ACCEPTED', status: 'pending-review' },
      { status: 202, headers: { 'Cache-Control': 'no-store' } },
    );
  }

  const { report, duplicate } = createBugReport(parsed.data, clientKey);
  return Response.json(
    {
      ok: true,
      id: report.id,
      status: report.status,
      createdAt: report.createdAt,
      duplicate,
      message:
        report.locale === 'en'
          ? 'Your report has been received and added to the review queue.'
          : 'Bildirimin alındı ve inceleme sırasına eklendi.',
    },
    { status: duplicate ? 200 : 201, headers: { 'Cache-Control': 'no-store' } },
  );
}

export async function GET(request: Request) {
  const rate = allowGetReport(requestRateLimitKey(request));
  if (!rate.allowed) return rateLimitResponse(rate.retryAfterSeconds);

  const url = new URL(request.url);
  const scope = url.searchParams.get('scope')?.trim();
  if (scope === 'list') {
    if (!isAuthorizedAdmin(request)) {
      return Response.json(
        { error: 'Unauthorized' },
        { status: 401, headers: { 'Cache-Control': 'no-store' } },
      );
    }
    const rawLimit = Number(url.searchParams.get('limit') ?? '50');
    const limit = Number.isFinite(rawLimit) ? rawLimit : 50;
    return Response.json(
      {
        service: 'parolaolustur',
        summary: getReportsSummary(),
        reports: listBugReports(limit),
      },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  }

  const id = url.searchParams.get('id')?.trim();
  if (id) {
    const found = getReportById(id);
    if (!found) {
      return Response.json(
        { error: 'Bildirim bulunamadı.' },
        { status: 404, headers: { 'Cache-Control': 'no-store' } },
      );
    }
    return Response.json(found, { headers: { 'Cache-Control': 'no-store' } });
  }

  return Response.json(getReportsSummary(), { headers: { 'Cache-Control': 'no-store' } });
}
