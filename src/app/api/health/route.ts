import { getRecentAlerts } from '@/lib/monitoring';
import { getReportsSummary } from '@/lib/reports';

export async function GET(request: Request) {
  const commit = process.env.RAILWAY_GIT_COMMIT_SHA;
  const detail = new URL(request.url).searchParams.get('detail') === '1';

  if (!detail) {
    return Response.json(
      {
        status: 'ok',
        service: 'parolaolustur',
        ...(commit && /^[a-f0-9]{40}$/.test(commit) ? { commit } : {}),
        runtime: process.version,
      },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  }

  const reports = getReportsSummary();
  const alerts = getRecentAlerts();
  return Response.json(
    {
      status: 'ok',
      service: 'parolaolustur',
      ...(commit && /^[a-f0-9]{40}$/.test(commit) ? { commit } : {}),
      runtime: process.version,
      reports,
      alerts: {
        recentCount: alerts.length,
        lastAlertAt: alerts[0]?.at,
      },
    },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}
