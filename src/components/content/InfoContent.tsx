'use client';

import { cardList, Collapsible } from '@/components/tools/ToolArticle';
import { PageHeader } from '@/components/ui/form';
import { DEVCONTROL_KEY, META_PIXEL_ID } from '@/lib/analytics';
import { useLocale } from '@/lib/i18n';
import { en } from '@/lib/i18n/en';
import { tr } from '@/lib/i18n/tr';
import Link from 'next/link';
import type { ReactNode } from 'react';

// Same column as every other page so headings line up when moving between routes.
const prose = 'font-prose mx-auto max-w-4xl space-y-8 text-[15px] leading-[1.7] text-muted';
const link = 'font-medium text-primary-soft-fg underline decoration-primary/30 underline-offset-[3px] hover:decoration-current';

export function FaqContent() {
  const { lang } = useLocale();
  const t = lang === 'en' ? en : tr;
  return (
    <div className={prose}>
      <PageHeader title={t.faq.title} />
      <div className={cardList}>
        {t.faq.items.map((item) => (
          <Collapsible key={item.q} title={item.q}>
            <p className="text-muted">{item.a}</p>
          </Collapsible>
        ))}
      </div>
    </div>
  );
}

export function GuideContent() {
  const { lang, href } = useLocale();
  const t = lang === 'en' ? en : tr;
  return (
    <article className={prose}>
      <PageHeader title={t.guide.title} description={t.guide.subtitle} />
      <div className={cardList}>
        {t.guide.topics.map((topic) => (
          <Collapsible key={topic.title} title={topic.title}>
            <p className="text-fg/90">{topic.text}</p>
          </Collapsible>
        ))}
      </div>
      {lang === 'en' ? (
        <p className="border-t border-line pt-4 text-sm">
          To create passwords, use the <Link href={href('/')} className={link}>password generator</Link>; for storing passwords on a server, see the{' '}
          <Link href={href('/araclar/argon2id-generator')} className={link}>Argon2id</Link> and{' '}
          <Link href={href('/araclar/bcrypt-generator')} className={link}>bcrypt</Link> tools.
        </p>
      ) : (
        <p className="border-t border-line pt-4 text-sm">
          Parola üretmek için <Link href={href('/')} className={link}>parola oluşturucuyu</Link>, sunucu tarafında parola saklamak için{' '}
          <Link href={href('/araclar/argon2id-generator')} className={link}>Argon2id</Link> veya{' '}
          <Link href={href('/araclar/bcrypt-generator')} className={link}>bcrypt</Link> araçlarını inceleyin.
        </p>
      )}
    </article>
  );
}

function Item({ term, children }: { term: string; children: ReactNode }) {
  return (
    <div className="grid gap-1 py-3.5 sm:grid-cols-[13rem_1fr] sm:gap-4">
      <dt className="font-medium text-fg">{term}</dt>
      <dd>{children}</dd>
    </div>
  );
}

/** States what actually happens to data, matching the implementation. */
export function PrivacyContent() {
  const { lang } = useLocale();
  if (lang === 'en') {
    return (
      <article className={prose}>
        <PageHeader title="Local processing and privacy" description="What happens to the values you type and generate on this site." />
        <dl className="divide-y divide-line">
          <Item term="Passwords and inputs">Generated values and anything you type into a tool are processed in your browser (in a Web Worker for heavy operations). The application has no feature that sends them to a server.</Item>
          <Item term="Randomness">All random values come from the browser’s Web Crypto CSPRNG. If it is unavailable the operation fails instead of falling back to a weaker source.</Item>
          <Item term="Files">Files you hash are read into memory in the browser (max 10 MiB) and are not uploaded.</Item>
          <Item term="Stored preferences">Your theme, sidebar and cookie choice are kept in localStorage. Secrets and results are never stored.</Item>
          <Item term="Issue reports">If you voluntarily submit a bug report via “Report an issue”, only the selected category, page address, optional note you wrote, and a generated tracking code are sent to our server for review—never your tool inputs or passwords.</Item>
          {DEVCONTROL_KEY && <Item term="Usage measurement">After you accept, a small first-party script (DevControl, run by the site owner) counts page views and a few anonymous product steps such as “password generated” and “copied”, with only the settings used (mode, length, character types). It sets no cookies, stores no IP address, keeps a random session ID only in your browser tab and never receives what you type or the generated values. Rejecting or later withdrawing consent stops it immediately.</Item>}
          {META_PIXEL_ID ? (
            <Item term="Analytics and ads">Google Analytics 4 (visit statistics) and the Meta Pixel (ad measurement) load only after you click “Accept” in the cookie banner; until then, and if you reject, no third-party script runs and no tracking cookie is set. When accepted, they receive the page address, browser and device information and an anonymous visitor ID, and set their own cookies. What you type into the tools and their results are never sent to them; Meta’s automatic button and form data collection is turned off. You can change your choice at any time with “Cookie settings” at the bottom of the page.</Item>
          ) : (
            <Item term="Analytics">Optional visit statistics load only when configured and after you click “Accept” in the cookie banner; until then, and if you reject, no analytics script runs and no tracking cookie is set. What you type into the tools and their results are never sent, and form interaction tracking is turned off. You can change your choice at any time with “Cookie settings” at the bottom of the page.</Item>
          )}
          <Item term="Network">Page files (HTML, JavaScript, CSS, fonts) and optional cached offline assets via the Service Worker are loaded from this site’s server like any website. Apart from the optional services above, which load only with your consent, there are no third-party scripts.</Item>
          <Item term="Libraries and standards">Uses the browser’s native Web Crypto API (CSPRNG, AES-256-GCM, PBKDF2, RSA-OAEP/PSS, ECDSA, ECDH), @noble/hashes (SHA-2, SHA-3, BLAKE2/3, Keccak, Argon2, scrypt, HMAC, HKDF), bcryptjs, zxcvbn, and the EFF Long Wordlist (CC BY 3.0).</Item>
          <Item term="Source and disclosures">The source code is public on <a href="https://github.com/bahriy-dev/password-generator-parola-olustur" target="_blank" rel="noopener noreferrer" className={link}>GitHub</a>. Vulnerability reporting instructions live in <a href="https://github.com/bahriy-dev/password-generator-parola-olustur/blob/main/SECURITY.md" target="_blank" rel="noopener noreferrer" className={link}>SECURITY.md</a> and <a href="/.well-known/security.txt" className={link}>/.well-known/security.txt</a>.</Item>
          <Item term="Limits">This project has not undergone an independent third-party security audit, and no 100% security guarantee is implied. JavaScript cannot guarantee constant-time execution, and a compromised device or browser extension can read what you type. Use a password manager (such as KeePassXC or Bitwarden) to store generated passwords.</Item>
        </dl>
      </article>
    );
  }
  return (
    <article className={prose}>
      <PageHeader title="Yerel hesaplama ve gizlilik" description="Bu sitede yazdığınız ve ürettiğiniz değerlere ne olduğu." />
      <dl className="divide-y divide-line">
        <Item term="Parolalar ve girdiler">Üretilen değerler ve araçlara yazdığınız her şey tarayıcınızda işlenir (ağır işlemler Web Worker içinde). Uygulamada bunları sunucuya gönderen bir özellik yoktur.</Item>
        <Item term="Rastgelelik">Tüm rastgele değerler tarayıcının Web Crypto CSPRNG kaynağından gelir. Bu kaynak yoksa işlem daha zayıf bir yönteme geçmez, hata verir.</Item>
        <Item term="Dosyalar">Hash’i alınan dosyalar tarayıcı belleğinde okunur (en fazla 10 MiB) ve yüklenmez.</Item>
        <Item term="Saklanan tercihler">Tema, kenar menüsü ve çerez tercihiniz localStorage’da tutulur. Gizli değerler ve sonuçlar hiçbir yerde saklanmaz.</Item>
        <Item term="Hata bildirimleri">“Hata bildir” formunu gönüllü olarak gönderirseniz yalnızca seçtiğiniz sorun türü, sayfa adresi, yazdığınız isteğe bağlı açıklama ve takip kodu inceleme için sunucumuza iletilir; araç girdileriniz ve ürettiğiniz parolalar asla gönderilmez.</Item>
        {DEVCONTROL_KEY && <Item term="Kullanım ölçümü">Kabul ettiğinizde site sahibine ait küçük bir birinci taraf kod (DevControl) sayfa görüntülemelerini ve “parola üretildi”, “kopyalandı” gibi birkaç anonim kullanım adımını yalnızca kullanılan ayarlarla (mod, uzunluk, karakter türleri) sayar. Çerez oluşturmaz, IP adresi saklamaz, rastgele oturum kimliğini yalnızca tarayıcı sekmenizde tutar; yazdığınız değerleri ve üretilen sonuçları hiçbir koşulda almaz. Reddettiğinizde veya onayı geri aldığınızda hemen durur.</Item>}
        {META_PIXEL_ID ? (
          <Item term="Analitik ve reklam ölçümü">Google Analytics 4 (ziyaret istatistikleri) ve Meta Pixel (reklam ölçümü) yalnız çerez penceresinde “Kabul et”e bastığınızda yüklenir; o zamana kadar ve reddederseniz hiçbir üçüncü taraf kodu çalışmaz, izleme çerezi oluşturulmaz. Kabul ettiğinizde bu servisler sayfa adresini, tarayıcı ve cihaz bilgisini ve anonim bir ziyaretçi kimliğini alır ve kendi çerezlerini oluşturur. Araçlara yazdığınız değerler ve sonuçlar bu servislere hiçbir koşulda gönderilmez; Meta’nın düğme ve form verisini otomatik toplaması kapalıdır. Tercihinizi sayfanın altındaki “Çerez tercihleri” bağlantısıyla istediğiniz zaman değiştbilirsiniz.</Item>
        ) : (
          <Item term="Analitik">İsteğe bağlı ziyaret istatistikleri yalnızca yapılandırılmışsa ve çerez penceresinde “Kabul et”e bastığınızda yüklenir; o zamana kadar ve reddederseniz hiçbir analitik kodu çalışmaz, izleme çerezi oluşturulmaz. Araçlara yazdığınız değerler ve sonuçlar hiçbir koşulda gönderilmez; form etkileşimi ölçümü kapalıdır. Tercihinizi sayfanın altındaki “Çerez tercihleri” bağlantısıyla istediğiniz zaman değiştirebilirsiniz.</Item>
        )}
        <Item term="Ağ">Sayfa dosyaları (HTML, JavaScript, CSS, fontlar) ve çevrimdışı destek için Service Worker önbelleği her web sitesinde olduğu gibi bu sitenin sunucusundan yüklenir. Yalnız onayınızla yüklenen yukarıdaki isteğe bağlı servisler dışında üçüncü taraf kodu yoktur.</Item>
        <Item term="Kütüphaneler ve standartlar">Tarayıcının yerleşik Web Crypto API’si (CSPRNG, AES-256-GCM, PBKDF2, RSA-OAEP/PSS, ECDSA, ECDH), @noble/hashes (SHA-2, SHA-3, BLAKE2/3, Keccak, Argon2, scrypt, HMAC, HKDF), bcryptjs, zxcvbn ve EFF Long Wordlist (CC BY 3.0) kullanılır.</Item>
        <Item term="Kaynak kod ve güvenlik bildirimi">Kaynak kodu <a href="https://github.com/bahriy-dev/password-generator-parola-olustur" target="_blank" rel="noopener noreferrer" className={link}>GitHub</a> üzerinde açıktır. Güvenlik açığı bildirim kuralları <a href="https://github.com/bahriy-dev/password-generator-parola-olustur/blob/main/SECURITY.md" target="_blank" rel="noopener noreferrer" className={link}>SECURITY.md</a> ve <a href="/.well-known/security.txt" className={link}>/.well-known/security.txt</a> adreslerinde yer alır.</Item>
        <Item term="Sınırlar">Bu proje bağımsız bir üçüncü taraf güvenlik denetiminden geçmemiştir ve %100 güvenlik garantisi verilmez. JavaScript sabit zamanlı çalışmayı garanti edemez; ele geçirilmiş bir cihaz veya tarayıcı eklentisi yazdıklarınızı okuyabilir. Üretilen parolaları KeePassXC veya Bitwarden gibi güvenilir bir parola yöneticisinde saklayın.</Item>
      </dl>
    </article>
  );
}
