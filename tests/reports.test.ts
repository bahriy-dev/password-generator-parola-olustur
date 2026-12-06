import test from 'node:test';
import assert from 'node:assert/strict';
import { POST as reportPOST, GET as reportGET } from '../src/app/api/reports/route';
import { GET as healthGET } from '../src/app/api/health/route';
import { resetReportsForTests } from '../src/lib/reports';
import { dispatchMonitorAlert, getRecentAlerts, resetAlertsForTests } from '../src/lib/monitoring';

test('Bug report API validates input, traps honeypot, prevents duplicates and never exposes PII', async () => {
  resetReportsForTests();

  const invalid = await reportPOST(
    new Request('https://example.test/api/reports', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ category: 'invalid', pagePath: '' }),
    }),
  );
  assert.equal(invalid.status, 400);

  // Honeypot spam trap
  const spam = await reportPOST(
    new Request('https://example.test/api/reports', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-forwarded-for': '10.0.0.1' },
      body: JSON.stringify({
        category: 'tool-error',
        pagePath: '/hash',
        website: 'http://spam.example',
      }),
    }),
  );
  assert.equal(spam.status, 202);

  // Valid submission
  const valid = await reportPOST(
    new Request('https://example.test/api/reports', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-forwarded-for': '10.0.0.2' },
      body: JSON.stringify({
        category: 'wrong-output',
        pagePath: '/araclar/aes-gcm',
        toolId: 'aes-gcm',
        locale: 'tr',
        note: 'Şifreleme sonrası çıktı kopyalanırken sorun oluştu.',
      }),
    }),
  );
  assert.equal(valid.status, 201);
  const body = (await valid.json()) as { ok: boolean; id: string; status: string; duplicate: boolean };
  assert.equal(body.ok, true);
  assert.match(body.id, /^RPT-/);
  assert.equal(body.status, 'pending-review');
  assert.equal(body.duplicate, false);

  // Public tracking lookup never leaks IP or free-text note
  const lookup = await reportGET(new Request(`https://example.test/api/reports?id=${body.id}`, {
    headers: { 'x-forwarded-for': '10.0.0.3' },
  }));
  assert.equal(lookup.status, 200);
  const tracked = (await lookup.json()) as Record<string, unknown>;
  assert.equal(tracked.id, body.id);
  assert.equal(tracked.status, 'pending-review');
  assert.equal('note' in tracked, false);
  assert.equal('10.0.0.2' in tracked, false);

  // Duplicate report within 15 minutes returns same tracking ID
  const dup = await reportPOST(
    new Request('https://example.test/api/reports', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-forwarded-for': '10.0.0.2' },
      body: JSON.stringify({
        category: 'wrong-output',
        pagePath: '/araclar/aes-gcm',
        toolId: 'aes-gcm',
        locale: 'tr',
      }),
    }),
  );
  assert.equal(dup.status, 200);
  const dupBody = (await dup.json()) as { id: string; duplicate: boolean };
  assert.equal(dupBody.id, body.id);
  assert.equal(dupBody.duplicate, true);
});

test('Admin report feed requires DEVCONTROL_INGEST_KEY and health endpoint never leaks secrets', async () => {
  resetReportsForTests();
  const prevKey = process.env.DEVCONTROL_INGEST_KEY;
  const prevWebhook = process.env.DEVCONTROL_ALERT_WEBHOOK;
  const prevTg = process.env.TELEGRAM_BOT_TOKEN;
  try {
    process.env.DEVCONTROL_INGEST_KEY = 'super-secret-ingest-key';
    process.env.DEVCONTROL_ALERT_WEBHOOK = 'https://devcontrol.example.test/webhook';
    process.env.TELEGRAM_BOT_TOKEN = 'super-secret-telegram-token';

    const created = await reportPOST(
      new Request('https://example.test/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-forwarded-for': '10.0.0.9' },
        body: JSON.stringify({
          category: 'ui-bug',
          pagePath: '/en/hash/sha-256',
          toolId: 'hash:sha-256',
          locale: 'en',
          note: 'Mobile alignment check',
        }),
      }),
    );
    assert.equal(created.status, 201);

    const unauth = await reportGET(
      new Request('https://example.test/api/reports?scope=list', {
        headers: { 'x-forwarded-for': '10.0.0.10' },
      }),
    );
    assert.equal(unauth.status, 401);

    const wrongKey = await reportGET(
      new Request('https://example.test/api/reports?scope=list', {
        headers: { 'x-forwarded-for': '10.0.0.11', Authorization: 'Bearer wrong-key' },
      }),
    );
    assert.equal(wrongKey.status, 401);

    const authed = await reportGET(
      new Request('https://example.test/api/reports?scope=list', {
        headers: { 'x-forwarded-for': '10.0.0.12', Authorization: 'Bearer super-secret-ingest-key' },
      }),
    );
    assert.equal(authed.status, 200);
    const listJson = (await authed.json()) as {
      service: string;
      reports: Array<{ id: string; note?: string; pagePath: string }>;
    };
    assert.equal(listJson.service, 'parolaolustur');
    assert.equal(listJson.reports.length, 1);
    assert.equal(listJson.reports[0].note, 'Mobile alignment check');

    const healthRes = await healthGET(new Request('https://example.test/api/health?detail=1'));
    assert.equal(healthRes.status, 200);
    const healthText = await healthRes.text();
    assert.doesNotMatch(healthText, /super-secret/);
  } finally {
    if (prevKey === undefined) delete process.env.DEVCONTROL_INGEST_KEY;
    else process.env.DEVCONTROL_INGEST_KEY = prevKey;
    if (prevWebhook === undefined) delete process.env.DEVCONTROL_ALERT_WEBHOOK;
    else process.env.DEVCONTROL_ALERT_WEBHOOK = prevWebhook;
    if (prevTg === undefined) delete process.env.TELEGRAM_BOT_TOKEN;
    else process.env.TELEGRAM_BOT_TOKEN = prevTg;
  }
});

test('DevControl webhook dispatcher sends authorized payload and respects cooldown', async () => {
  resetAlertsForTests();
  const prevWebhook = process.env.DEVCONTROL_ALERT_WEBHOOK;
  const prevKey = process.env.DEVCONTROL_INGEST_KEY;
  try {
    process.env.DEVCONTROL_ALERT_WEBHOOK = 'https://devcontrol.example.test/api/ingest';
    process.env.DEVCONTROL_INGEST_KEY = 'dc-key-123';
    const calls: Array<{ url: string; headers: Record<string, string>; body: Record<string, unknown> }> = [];
    const mockFetch: typeof fetch = async (input, init) => {
      calls.push({
        url: String(input),
        headers: (init?.headers ?? {}) as Record<string, string>,
        body: JSON.parse(String(init?.body ?? '{}')) as Record<string, unknown>,
      });
      return new Response(JSON.stringify({ ok: true }), { status: 200 });
    };

    const first = await dispatchMonitorAlert(
      {
        key: 'report:RPT-TEST1',
        severity: 'warning',
        title: 'Kullanıcı hata bildirimi (/hash)',
        message: '/hash — Araç çalışmıyor',
        pagePath: '/hash',
      },
      { fetchFn: mockFetch, forceInTest: true },
    );
    assert.equal(first, true);
    assert.equal(calls.length, 1);
    assert.equal(calls[0].url, 'https://devcontrol.example.test/api/ingest');
    assert.equal(calls[0].headers['Authorization'], 'Bearer dc-key-123');
    assert.equal(calls[0].headers['X-Api-Key'], 'dc-key-123');
    assert.equal(calls[0].body.service, 'parolaolustur');
    assert.equal(getRecentAlerts().length, 1);

    // Same key within cooldown is suppressed
    const second = await dispatchMonitorAlert(
      {
        key: 'report:RPT-TEST1',
        severity: 'warning',
        title: 'Kullanıcı hata bildirimi (/hash)',
        message: '/hash — Araç çalışmıyor',
      },
      { fetchFn: mockFetch, forceInTest: true },
    );
    assert.equal(second, false);
    assert.equal(calls.length, 1);
  } finally {
    if (prevWebhook === undefined) delete process.env.DEVCONTROL_ALERT_WEBHOOK;
    else process.env.DEVCONTROL_ALERT_WEBHOOK = prevWebhook;
    if (prevKey === undefined) delete process.env.DEVCONTROL_INGEST_KEY;
    else process.env.DEVCONTROL_INGEST_KEY = prevKey;
  }
});

