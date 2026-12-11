import type { Locale } from '@/lib/i18n/routing';
import type { ToolContent } from './tools/types';

// The short explainer under the home page generator. Links are internal paths.
export const HOME_CONTENT: Record<Locale, ToolContent> = {
  tr: {
    sections: [
      {
        title: 'Güçlü şifre nasıl oluşturulur?',
        blocks: [{ steps: [
          'Parola türünü seçin. Bir hesap için rastgele parola, elle yazmanız gereken durumlarda parola ifadesi kullanabilirsiniz.',
          'Hesabın kabul ettiği uzunluğu ve karakterleri ayarlayın. Uzun, rastgele ve başka hesaplarda kullanılmayan bir şifre seçin.',
          'Yeni parola oluşturun ve kopyalayın. Çıktıyı bir parola yöneticisinde saklayın; burada gösterilen örnekleri hesap şifresi olarak kullanmayın.',
          'Her hesapta farklı parola kullanın. Hizmet destekliyorsa çok faktörlü doğrulamayı da açın.',
        ] }],
      },

      {
        title: 'Nasıl çalışır?',
        blocks: [
          'Parolalar tarayıcınızdaki Web Crypto rastgele sayı üreticisiyle (CSPRNG) oluşturulur ve sunucuya gönderilmez. Karakter seçiminde modulo sapması olmaması için reddetme örneklemesi kullanılır; seçtiğiniz kurallar (ör. her türden en az bir karakter) karşılanamıyorsa sessizce gevşetilmez, hata gösterilir.',
        ],
      },
      {
        title: 'Entropi değeri ne anlatır?',
        blocks: [
          'Gösterilen bit değeri, seçili ayarlarla üretilebilecek tüm çıktıların sayısının log₂ değeridir. Rastgele üretilmiş bir parolanın tahmin edilme güçlüğünü bu değer belirler. Kendi seçtiğiniz bir parolanın gücünü ölçmek için [parola gücü analizi](/araclar/strength-checker) aracını kullanın.',
        ],
      },
      {
        title: 'Hangi türü seçmeli?',
        blocks: [
          {
            list: [
              '**Rastgele parola:** parola yöneticisinde saklanacak hesaplar ve uygulama gizli anahtarları için.',
              '**Parola ifadesi:** ezberlenmesi veya elle yazılması gereken ana parolalar için. 5–6 kelime önerilir.',
              '**PIN:** yalnız rakam kabul eden ve deneme sayısını sınırlayan sistemler için.',
            ],
          },
        ],
      },
    ],
    faq: [
      { q: 'Şifre oluşturucu ücretsiz mi?', a: 'Evet. Rastgele parola, parola ifadesi ve PIN oluşturmak için hesap açmanız gerekmez.' },
      { q: 'Oluşturduğum şifre kaydediliyor mu?', a: 'Parola üretimi tarayıcınızda yapılır; oluşturulan parola sunucuya gönderilmez. Kopyaladığınız parola cihazınızın panosuna gider; ortak cihazlarda panoyu ve ekranı korumayı unutmayın.' },
      { q: 'Şifre ile parola arasında fark var mı?', a: 'Hesaba giriş için kullanılan gizli metin günlük dilde hem şifre hem parola olarak adlandırılır. Parola ifadesi ise rastgele seçilen birkaç kelimeden oluşur.' },
      { q: 'Birden fazla şifreyi nasıl oluşturabilirim?', a: '[Toplu parola oluşturucu](/toplu-parola) ile birden fazla çıktı hazırlayabilirsiniz. Her hesabın parolasını ayrı tutun.' },
      { q: 'Parolamın gücünü nasıl kontrol ederim?', a: '[Parola gücü ölçer](/araclar/strength-checker) yaygın örüntüleri değerlendirir. Sonuç bir tahmindir; hesabın ele geçirilemeyeceğini veya kesin kırılma süresini garanti etmez.' },
      { q: 'Güçlü bir şifre kaç karakter olmalı?', a: 'Rastgele üretilip bir parola yöneticisinde saklanacak şifreler için en az 16 karakter önerilir; bu, tüm karakter türleriyle yaklaşık 100 bittir. Ana parola veya şifreleme anahtarı için 20 karakter ve üzerini ya da 5–6 kelimelik bir [parola ifadesi](/araclar/passphrase-generator) seçin. NIST SP 800-63B-4, tek başına kullanılan parolalar için en az 15 karakter ister.' },
      { q: '8 karakterli şifre yeterli mi?', a: 'Tüm karakter türlerini içeren 8 karakterlik rastgele bir şifre yaklaşık 50 bittir. Hizmet giriş denemelerini sınırlıyorsa kullanılabilir, ama sızan bir veritabanına karşı zayıf kalır. Hesap izin veriyorsa 16 karakter veya üzerini kullanın.' },
      { q: 'Akılda kalıcı ama güçlü şifre nasıl oluşturulur?', a: 'Rastgele seçilmiş 5–6 kelimeden oluşan bir parola ifadesi hem kolay yazılır hem de güçlüdür. Kelimeleri kendiniz seçmeyin; [parola ifadesi oluşturucu](/araclar/passphrase-generator) Türkçe veya İngilizce kelime listesinden rastgele seçer.' },
      { q: 'Banka veya telefon için PIN nasıl oluşturulur?', a: '[PIN oluşturucu](/araclar/pin-generator) 4, 6 veya daha fazla haneli rastgele PIN üretir; doğum yılı, 1234 veya 0000 gibi tahmin edilebilir diziler yerine bunu kullanın.' },
      { q: 'Site sembol kabul etmiyorsa ne yapmalıyım?', a: 'Sembolleri kapatın ve uzunluğu birkaç karakter artırın. 20 karakterlik harf ve rakamdan oluşan bir şifre yaklaşık 119 bittir; bu, çoğu sembollü kısa şifreden daha güçlüdür.' },
      { q: 'Şifremi ne sıklıkla değiştirmeliyim?', a: 'Güçlü ve benzersiz bir şifreyi belirli aralıklarla değiştirmek gerekmez; NIST de zorunlu periyodik değişikliği önermez. Şifrenin sızdığından şüpheleniyorsanız veya hizmet bir ihlal bildirdiyse hemen değiştirin.' },
      { q: 'Her hesap için farklı şifre kullanmak gerekli mi?', a: 'Evet. Bir sitede sızan şifre, aynı şifreyi kullandığınız diğer hesaplarda da denenir. Her hesap için ayrı şifre üretin ve bunları Bitwarden veya KeePassXC gibi bir parola yöneticisinde saklayın.' },
      { q: 'Bu şifre oluşturucu güvenli mi?', a: 'Şifreler tarayıcınızın kriptografik rastgele sayı üreticisiyle (`crypto.getRandomValues`) cihazınızda üretilir ve sunucuya gönderilmez. Kaynak kodu [GitHub’da](https://github.com/bahriy-dev/password-generator-parola-olustur) açıktır; nasıl çalıştığını kendiniz inceleyebilirsiniz.' },
    ],
    sources: [{ label: 'NIST SP 800-63B-4 · Parola ve kimlik doğrulama rehberi', url: 'https://pages.nist.gov/800-63-4/sp800-63b.html' }],
  },
  en: {
    sections: [
      {
        title: 'How to generate a strong password',
        blocks: [{ steps: [
          'Choose random password for an account, or a passphrase when you need to type it by hand.',
          'Set the length and characters your account accepts. Choose a long, random password that you do not use anywhere else.',
          'Generate and copy the result, then store it in a password manager. Do not use published examples as real passwords.',
          'Use a different password for every account and enable multi-factor authentication when available.',
        ] }],
      },

      {
        title: 'How does it work?',
        blocks: [
          'Passwords are created with your browser’s Web Crypto random number generator (CSPRNG) and are never sent to a server. Characters are picked with rejection sampling so there is no modulo bias, and if the rules you choose (such as at least one character of each type) cannot be met, you get an error instead of quietly relaxed rules.',
        ],
      },
      {
        title: 'What does the entropy figure mean?',
        blocks: [
          'The number of bits shown is log₂ of how many different outputs the selected settings can produce. For a randomly generated password, that number is what determines how hard it is to guess. To rate a password you chose yourself, use the [password strength checker](/araclar/strength-checker).',
        ],
      },
      {
        title: 'Which type should I choose?',
        blocks: [
          {
            list: [
              '**Random password:** for accounts stored in a password manager and for application secrets.',
              '**Passphrase:** for master passwords you need to remember or type by hand. Five to six words are recommended.',
              '**PIN:** for systems that accept only digits and limit the number of attempts.',
            ],
          },
        ],
      },
    ],
    faq: [
      { q: 'Is this password generator free?', a: 'Yes. You can generate passwords, passphrases and PINs without an account.' },
      { q: 'Are generated passwords saved on a server?', a: 'Generation runs in your browser and the generated password is not sent to a server. Copying puts the result on your device clipboard; protect your screen and clipboard on shared devices.' },
      { q: 'Can I generate several passwords at once?', a: 'Use the [bulk password generator](/toplu-parola) for multiple outputs. Keep a unique password for each account.' },
      { q: 'How do I check password strength?', a: 'The [password strength checker](/araclar/strength-checker) estimates common patterns. It does not guarantee account safety or an exact cracking time.' },
      { q: 'How long should a strong password be?', a: 'For random passwords stored in a password manager, use at least 16 characters, about 100 bits with all character types. For a master password or encryption key, use 20 or more characters or a [passphrase](/araclar/passphrase-generator) of five to six words. NIST SP 800-63B-4 requires at least 15 characters for passwords used on their own.' },
      { q: 'Is an 8-character password enough?', a: 'A random 8-character password using all character types is about 50 bits. That can be acceptable where login attempts are limited, but it is weak against a leaked database. Use 16 characters or more when the account allows it.' },
      { q: 'How do I make a password that is easy to remember but strong?', a: 'A passphrase of five to six randomly chosen words is easy to type and strong. Do not pick the words yourself; the [passphrase generator](/araclar/passphrase-generator) picks them at random from a Turkish or English word list.' },
      { q: 'How do I generate a PIN for a bank card or phone?', a: 'The [PIN generator](/araclar/pin-generator) makes random PINs of 4, 6 or more digits. Use it instead of guessable sequences such as a birth year, 1234 or 0000.' },
      { q: 'What if a site does not accept symbols?', a: 'Turn symbols off and add a few characters of length. A 20-character password of letters and numbers is about 119 bits, stronger than most short passwords with symbols.' },
      { q: 'How often should I change my password?', a: 'A strong, unique password does not need changing on a schedule, and NIST does not recommend forced periodic changes. Change it at once if you suspect it leaked or the service reports a breach.' },
      { q: 'Do I need a different password for every account?', a: 'Yes. A password leaked from one site is tried on every other account that uses it. Generate a separate password for each account and keep them in a password manager such as Bitwarden or KeePassXC.' },
      { q: 'Is this password generator safe?', a: 'Passwords are generated on your device with your browser’s cryptographic random number generator (`crypto.getRandomValues`) and are not sent to a server. The source code is [open on GitHub](https://github.com/bahriy-dev/password-generator-parola-olustur), so you can check how it works yourself.' },
    ],
    sources: [{ label: 'NIST SP 800-63B-4 · Authentication and password guidance', url: 'https://pages.nist.gov/800-63-4/sp800-63b.html' }],
  },
};
