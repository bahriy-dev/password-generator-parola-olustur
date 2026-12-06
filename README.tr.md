# Parola Oluştur — Güvenlik ve Geliştirici Araçları

Tarayıcında parola ve parola cümlesi üret, hash değerlerini karşılaştır ve token içeriklerini incele. Araçlar Türkçe ve İngilizce kullanılabilir.

[English](README.md) · [Canlı uygulama](https://parolaolustur.com) · [Çalıştırma](#çalıştırma) · [Katkı rehberi](CONTRIBUTING.md) · [Güvenlik](SECURITY.md) · [Dağıtım](docs/deployment.md)

MIT lisanslı bu Next.js uygulaması, Türkçe ve İngilizce tarayıcı tabanlı güvenlik ve kriptografi geliştirici araçları platformudur; kendi sunucunda çalıştırabilirsin.

Parola Oluştur günlük teknik işlemleri kolaylaştıran bir **yardımcı araç platformudur**; bir parola yöneticisi değildir ve ürettiğiniz gizli verileri saklamaz. Parolalarınızı KeePassXC veya Bitwarden gibi güvenilir bir parola yöneticisinde saklayın.

## Neler yapılabilir?

- **Parola, Passphrase ve PIN:** Web Crypto CSPRNG (modulo sapmasız reddetme örneklemesi) ile rastgele parola, 7.776 kelimelik resmi EFF Long Wordlist (CC BY 3.0) ve genişletilmiş temiz Türkçe kelime listesiyle bağımsız/eşit olasılıklı passphrase, PIN, toplu üretim ve zxcvbn örüntü analizi.
- **Hash, KDF ve Sağlama Toplamları:** SHA-2, SHA-3, BLAKE2b, BLAKE3, Keccak-256, RIPEMD-160, CRC32/CRC32C, Adler-32, FNV-1a, MurmurHash3, çoklu hash, hash tanımlama/doğrulama; Argon2 (id/i/d), scrypt, PBKDF2-HMAC, bcrypt.
- **Şifreleme, Token ve Veri Dönüştürme:** AES-256-GCM (AEAD), RSA-OAEP/PSS, ECDSA P-256, Ed25519, HKDF-SHA256, HMAC, JWT oluşturma/çözme/doğrulama, HOTP/TOTP, UUID v4/v7, NanoID, Base64, Hex, URL ve HTML Entity.
- **PWA ve Bildirim Altyapısı:** Android 13–16 dinamik temalı `monochrome` + `maskable` + `any` PWA ikonları, sürümlü Service Worker (`/sw.js`), RFC 9116 `/.well-known/security.txt`, isteğe bağlı hata bildirim formu (`/api/reports`) ve DevControl webhook entegrasyonu.

## Çalıştırma

Node.js 24+ ve npm gerekir: `npm ci`, ardından `npm run dev`.

Üretim derlemesi için `npm run build && npm start`.

## Kalite ve güvenlik kontrolleri

- `npm run typecheck` (`tsc --noEmit`)
- `npm run lint -- --max-warnings 0`
- `npm test`: kriptografi referans vektörleri, kısıt, katalog, rapor API ve denetim testleri
- `npm run build`
- `npx playwright install chromium firefox webkit` ve `npm run test:e2e`: araç akışları, hidrasyon, sitemap SEO/meta ve açık/koyu temada axe WCAG 2.1 AA denetimi
- `npm audit --omit=dev --audit-level=moderate`

## Güvenlik sınırları ve referanslar

- Rastgelelik Web Crypto CSPRNG (`crypto.getRandomValues`) kullanır; `Math.random()` kullanılmaz; güvenli kaynak yoksa işlem hata verir.
- Araç girdileri ve sonuçlar tarayıcı dışına gönderilmez (ağır işlemler iptal edilebilir Web Worker içinde çalışır; dosyalar 10 MiB ile sınırlıdır).
- `AES-CBC`, `ChaCha20-Poly1305` ve `Shamir` araçları devre dışıdır; `MD5` ve `SHA-1` için güvenlik uyarıları gösterilir.
- Bu proje bağımsız üçüncü taraf güvenlik denetiminden geçmemiştir ve %100 güvenlik garantisi verilmez; JavaScript sabit zamanlı çalışmayı garanti edemez.
- Resmi standart referansları:
  - [NIST SP 800-63B](https://pages.nist.gov/800-63-3/sp800-63b.html) · [NIST SP 800-38D (AES-GCM)](https://csrc.nist.gov/pubs/sp/800/38/d/final)
  - [OWASP Password Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)
  - [EFF Dice-Generated Passphrases (CC BY 3.0)](https://www.eff.org/dice) (`eff_large_wordlist.txt` SHA-256: `addd35536511597a02fa0a9ff1e5284677b8883b83e986e43f15a3db996b903e`)
  - [RFC 9106 (Argon2)](https://www.rfc-editor.org/rfc/rfc9106) · [RFC 7519 (JWT)](https://www.rfc-editor.org/rfc/rfc7519) · [RFC 4226 (HOTP)](https://www.rfc-editor.org/rfc/rfc4226) · [RFC 6238 (TOTP)](https://www.rfc-editor.org/rfc/rfc6238) · [RFC 9116 (security.txt)](https://www.rfc-editor.org/rfc/rfc9116)

Güvenlik bildirimleri için [SECURITY.md](SECURITY.md) ve `/.well-known/security.txt`, kendi sunucunuzda çalıştırmak için [dağıtım rehberi](docs/deployment.md).
