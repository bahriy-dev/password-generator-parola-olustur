'use client';

import { Button } from '@/components/ui/form';
import { useLocale } from '@/lib/i18n';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { t } = useLocale();
  return (
    <div className="mx-auto max-w-4xl space-y-4 py-12">
      <h1 className="text-2xl font-semibold tracking-tight text-fg">{t.error.title}</h1>
      <p className="text-[15px] text-muted">{t.error.text}</p>
      {process.env.NODE_ENV === 'development' && error?.message && (
        <pre className="max-h-32 overflow-auto rounded-xl border border-line bg-surface-muted p-3 font-mono text-xs text-danger">{error.message}</pre>
      )}
      <Button variant="primary" onClick={reset}>{t.error.retry}</Button>
    </div>
  );
}
