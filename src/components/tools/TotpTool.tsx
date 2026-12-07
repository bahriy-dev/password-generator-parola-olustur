'use client';
import { useLocale } from '@/lib/i18n';
import { localizeMessage } from '@/lib/i18n/messages';
import { Button, CopyButton, Field, Notice, TextInput } from '@/components/ui/form';
import { workerJob } from '@/lib/worker-client';
import { Eye, EyeOff } from 'lucide-react';
import { useCallback, useEffect, useId, useRef, useState } from 'react';

const STEP = 30;

/** Current code first, then time left; the code refreshes itself when its 30 s window ends. */
export function TotpTool() {
  const { t, lang } = useLocale();
  const id = useId();
  const [secret, setSecret] = useState('');
  const [visible, setVisible] = useState(false);
  const [active, setActive] = useState(false);
  const [code, setCode] = useState('');
  const [remaining, setRemaining] = useState(0);
  const [error, setError] = useState('');
  const windowRef = useRef(-1);
  const controllerRef = useRef<AbortController | null>(null);

  useEffect(() => () => controllerRef.current?.abort(), []);

  const compute = useCallback(async () => {
    controllerRef.current?.abort();
    const job = new AbortController();
    controllerRef.current = job;
    try {
      const { token } = JSON.parse(
        await workerJob<string>(
          { tool: { id: 'totp-generator', inputVal: secret, secondaryInput: '', tertiaryInput: '', optionNumber: 0, mode: '' } },
          job.signal,
        ),
      ) as { token: string };
      if (controllerRef.current === job) {
        setCode(token);
        setError('');
      }
    } catch (e) {
      if (controllerRef.current === job && !job.signal.aborted) {
        setActive(false);
        setCode('');
        setError(e instanceof Error ? localizeMessage(e.message, lang) : t.totp.failed);
      }
    }
  }, [secret, lang, t.totp.failed]);

  useEffect(() => {
    if (!active) return;
    const tick = () => {
      const now = Math.floor(Date.now() / 1000);
      setRemaining(STEP - (now % STEP));
      const current = Math.floor(now / STEP);
      if (current !== windowRef.current) {
        windowRef.current = current;
        compute();
      }
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => {
      clearInterval(timer);
      controllerRef.current?.abort();
    };
  }, [active, compute]);

  return (
    <div className="space-y-5">
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          windowRef.current = -1;
          setError('');
          setActive(true);
        }}
      >
        <Field label={t.totp.secret} htmlFor={id} hint={t.totp.secretHint}>
          <div className="relative">
            <TextInput
              id={id}
              type={visible ? 'text' : 'password'}
              mono
              value={secret}
              onChange={(e) => {
                controllerRef.current?.abort();
                setSecret(e.target.value.replace(/\s/g, ''));
                setActive(false);
                setCode('');
                setError('');
              }}
              placeholder="JBSWY3DPEHPK3PXP"
              autoComplete="off"
              spellCheck={false}
              className="pr-10"
            />
            <button
              type="button"
              onClick={() => setVisible((v) => !v)}
              aria-label={visible ? t.common.hide : t.common.show}
              aria-pressed={visible}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-subtle transition-colors hover:text-fg cursor-pointer"
            >
              {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
        </Field>
        <p className="text-[13px] text-muted">
          <span className="font-medium text-fg">{t.runner.params}</span> {t.totp.params}
        </p>
        <Button type="submit" variant="primary" disabled={!secret}>
          {t.totp.generate}
        </Button>
      </form>

      {error && <Notice tone="error">{error}</Notice>}

      {active && code && (
        <section aria-label={t.totp.code} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-bg/80 px-5 py-4 dark:bg-black/35">
          <div>
            <output aria-live="polite" className="font-mono text-3xl font-semibold tracking-[0.2em] text-fg tabular-nums sm:text-4xl">
              {code.slice(0, 3)} {code.slice(3)}
            </output>
            <div className="mt-2.5 flex items-center gap-2.5 text-[13px] text-muted">
              <span className="h-1.5 w-36 overflow-hidden rounded-full bg-line" aria-hidden>
                <span className={`block h-full rounded-full transition-all ${remaining <= 5 ? 'bg-amber-500' : 'bg-primary'}`} style={{ width: `${(remaining / STEP) * 100}%` }} />
              </span>
              <span className="tabular-nums font-medium">{t.totp.remaining(remaining)}</span>
            </div>
          </div>
          <CopyButton value={code} size="md" />
        </section>
      )}
    </div>
  );
}
