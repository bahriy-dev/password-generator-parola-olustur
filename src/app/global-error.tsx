'use client';

import Link from 'next/link';
import './globals.css';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="tr" className="dark">
      <body className="min-h-screen flex flex-col items-center justify-center bg-bg text-fg px-4 font-sans antialiased">
        <div className="max-w-md w-full text-center space-y-6">
          <div className="space-y-2">
            <p aria-hidden className="text-[12px] text-subtle">
              <span className="text-primary">$</span> parola <span className="text-danger">→ exit 1</span>
            </p>
            <h1 className="text-5xl sm:text-6xl font-bold tracking-tighter text-danger">
              Hata<span aria-hidden className="term-cursor" />
            </h1>
            <p className="text-sm font-mono text-muted uppercase tracking-widest">
              Beklenmeyen Bir Sorun Oluştu
            </p>
          </div>

          <p className="text-sm text-muted leading-relaxed">
            İşlem sırasında beklenmeyen bir hata meydana geldi. Lütfen tekrar deneyin.
          </p>

          {process.env.NODE_ENV === 'development' && error?.message && (
            <pre className="text-xs text-left bg-surface-muted border border-line rounded-sm p-3 overflow-auto max-h-40 font-mono text-danger">
              {error.message}
            </pre>
          )}

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              onClick={reset}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm text-sm font-semibold bg-primary text-primary-fg hover:bg-primary-hover transition-colors shadow-sm cursor-pointer"
            >
              <span>↻</span>
              <span>Tekrar Dene</span>
            </button>
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm text-sm font-semibold bg-surface text-fg border border-line-strong hover:bg-surface-muted transition-colors"
            >
              <span>←</span>
              <span>Ana Sayfaya Dön</span>
            </Link>
          </div>

          <p className="text-[11px] font-mono text-subtle pt-4">
            Parola Oluştur &bull; parolaolustur.com
          </p>
        </div>
      </body>
    </html>
  );
}
