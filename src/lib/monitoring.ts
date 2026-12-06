export type AlertSeverity = 'critical' | 'warning' | 'recovery';

export type MonitorAlert = {
  key: string;
  severity: AlertSeverity;
  title: string;
  message: string;
  pagePath?: string;
  toolId?: string;
  locale?: string;
  metrics?: Record<string, string | number | boolean>;
  report?: Record<string, unknown>;
};

const COOLDOWN_MS = 30 * 60_000;
const sentAlerts = new Map<string, { at: number; severity: AlertSeverity }>();
const recentAlerts: Array<MonitorAlert & { at: string; delivered: boolean }> = [];
const isTestEnv = () => process.env.NODE_ENV === 'test' || Boolean(process.env.NODE_TEST_CONTEXT);

export function getRecentAlerts() {
  return [...recentAlerts];
}

export function resetAlertsForTests() {
  sentAlerts.clear();
  recentAlerts.length = 0;
}

function escapeTelegram(text: string): string {
  return text.replace(/[_*[\]()~`>#+\-=|{}.!]/g, '\\$&');
}

async function postTelegram(alert: MonitorAlert, fetchFn: typeof fetch): Promise<boolean> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();
  if (!token || !chatId) return false;
  const icon = alert.severity === 'critical' ? '🚨' : alert.severity === 'recovery' ? '✅' : '⚠️';
  const lines = [
    `${icon} *Parola Oluştur — ${escapeTelegram(alert.title)}*`,
    escapeTelegram(alert.message),
    ...(alert.pagePath ? [`Sayfa: ${escapeTelegram(alert.pagePath)}`] : []),
    ...(alert.toolId ? [`Araç: ${escapeTelegram(alert.toolId)}`] : []),
  ];
  try {
    const res = await fetchFn(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: lines.join('\n'),
        parse_mode: 'MarkdownV2',
        disable_web_page_preview: true,
      }),
      signal: AbortSignal.timeout(5_000),
    });
    return res.ok;
  } catch {
    return false;
  }
}

async function postDevControl(alert: MonitorAlert, fetchFn: typeof fetch): Promise<boolean> {
  const webhook = process.env.DEVCONTROL_ALERT_WEBHOOK?.trim();
  const key = process.env.DEVCONTROL_INGEST_KEY?.trim();
  if (!webhook) return false;
  try {
    const res = await fetchFn(webhook, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(key ? { Authorization: `Bearer ${key}`, 'X-Api-Key': key } : {}),
      },
      body: JSON.stringify({
        service: 'parolaolustur',
        timestamp: new Date().toISOString(),
        ...alert,
      }),
      signal: AbortSignal.timeout(5_000),
    });
    return res.ok;
  } catch {
    return false;
  }
}

/**
 * Emits an operational alert or user bug report to DevControl (bahriyilmaz.dev/admin) and/or Telegram.
 * Identical alert keys are deduplicated within a 30-minute cooldown unless severity escalates or recovers.
 */
export async function dispatchMonitorAlert(
  alert: MonitorAlert,
  options?: { fetchFn?: typeof fetch; forceInTest?: boolean },
): Promise<boolean> {
  if (isTestEnv() && !options?.forceInTest) return false;
  const fetchFn = options?.fetchFn ?? fetch;
  const now = Date.now();
  const prev = sentAlerts.get(alert.key);

  if (alert.severity === 'recovery') {
    if (!prev || prev.severity === 'recovery') return false;
  } else if (prev && prev.severity === alert.severity && now - prev.at < COOLDOWN_MS) {
    return false;
  }

  sentAlerts.set(alert.key, { at: now, severity: alert.severity });
  const [tgOk, dcOk] = await Promise.all([postTelegram(alert, fetchFn), postDevControl(alert, fetchFn)]);
  const delivered = tgOk || dcOk;
  recentAlerts.unshift({ ...alert, at: new Date(now).toISOString(), delivered });
  if (recentAlerts.length > 50) recentAlerts.pop();

  if (!isTestEnv()) {
    const logLine = JSON.stringify({
      at: new Date(now).toISOString(),
      level: alert.severity === 'critical' ? 'error' : 'warn',
      event: 'monitor_alert',
      key: alert.key,
      title: alert.title,
      pagePath: alert.pagePath,
      toolId: alert.toolId,
      delivered,
    });
    if (alert.severity === 'critical') console.error(logLine);
    else console.warn(logLine);
  }
  return delivered;
}
