import type { Block } from './tools/types';

/**
 * Turkish how-to articles for the questions people actually search ("e-Devlet şifresi nasıl olmalı",
 * "wifi şifresi oluşturma", "güçlü şifre örnekleri"). Turkish only: /rehber/<slug>. Each article sends the reader
 * to the tool that does the job. Keep claims to what the cited sources say; service-specific rules change, so
 * articles tell the reader to follow the rules the service shows rather than repeating them as fact.
 */
export interface Guide {
  slug: string;
  /** H1 on the page. */
  title: string;
  /** Search-result title (the brand is appended). */
  seoTitle: string;
  description: string;
  intro: string;
  sections: { title: string; blocks: Block[] }[];
  faq: { q: string; a: string }[];
  sources?: { label: string; url: string }[];
  /** Main call to action: an internal path and its label. */
  cta: { href: string; label: string };
  /** ISO date of the last content review. */
  updated: string;
}

const NIST_63B = { label: 'NIST SP 800-63B – Dijital kimlik yönergeleri', url: 'https://pages.nist.gov/800-63-4/sp800-63b.html' };
const EDEVLET_SIFRE = { label: 'e-Devlet Kapısı – e-Devlet şifresi bilgilendirmesi', url: 'https://www.turkiye.gov.tr/bilgilendirme?konu=eDevletSifresi' };
const EDEVLET_GUVENLIK = { label: 'e-Devlet Kapısı – Güvenlik bilgilendirmesi', url: 'https://www.turkiye.gov.tr/bilgilendirme?konu=guvenlik' };
const USOM = { label: 'USOM – Ulusal Siber Olaylara Müdahale Merkezi', url: 'https://www.usom.gov.tr/' };

export const GUIDES: Guide[] = [
  {
    slug: 'guclu-sifre-nasil-olusturulur',
    title: 'Güçlü şifre nasıl oluşturulur?',
    seoTitle: 'Güçlü Şifre Nasıl Oluşturulur? 7 Kural ve Örnekler',
    description: 'Güçlü şifre oluşturmanın kuralları: kaç karakter olmalı, hangi karakterler kullanılmalı, nelerden kaçınmalı. Örneklerle anlatım ve ücretsiz şifre oluşturucu.',
    intro: 'Güçlü bir şifre, tahmin edilemeyen ve başka hiçbir hesapta kullanılmayan şifredir. Karmaşık görünmesi tek başına yetmez: “Ankara2024!” büyük harf, rakam ve sembol içerse de saldırganların ilk denediği kalıplardandır. Aşağıdaki kurallar, akılda tutması kolay ama kırılması zor şifreler oluşturmanız için yeterlidir.',
    sections: [
      {
        title: 'Güçlü şifrenin 7 kuralı',
        blocks: [
          {
            steps: [
              '**En az 12, tercihen 16 karakter kullanın.** Uzunluk, şifre gücünü en çok artıran etkendir. Her ek karakter olası şifre sayısını katlar.',
              '**Rastgele olsun.** İsim, doğum tarihi, takım adı, plaka, telefon numarası gibi sizinle ilişkilendirilebilecek bilgileri kullanmayın.',
              '**Sözlük kelimesi ve klavye dizisi kullanmayın.** `qwerty`, `123456`, `asdf`, `sifre123` gibi diziler saniyeler içinde denenir.',
              '**Her hesapta farklı şifre kullanın.** Bir siteden sızan şifre, başka sitelerde otomatik olarak denenir.',
              '**Harf, rakam ve sembolü karıştırın** — ama uzunluk yerine değil, uzunlukla birlikte.',
              '**Önemli hesaplarda iki adımlı doğrulamayı açın.** Şifre sızsa bile hesabın ele geçirilmesi zorlaşır.',
              '**Şifreleri bir şifre yöneticisinde saklayın.** Böylece her hesap için uzun ve farklı şifreyi ezberlemeniz gerekmez.',
            ],
          },
        ],
      },
      {
        title: 'Zayıf ve güçlü şifre karşılaştırması',
        blocks: [
          {
            table: {
              head: ['Şifre', 'Neden zayıf / güçlü?'],
              rows: [
                ['`123456`', 'Dünyada en sık kullanılan şifrelerden biri; ilk denemede bulunur.'],
                ['`Fenerbahce1907`', 'Takım adı ve kuruluş yılı; sözlük saldırılarında yer alır.'],
                ['`Ayse.1990!`', 'İsim + doğum yılı + sembol: tahmin edilebilir bir kalıp.'],
                ['`k7#Qm2!vX9pL@4rT`', '16 rastgele karakter: tahmin edilemez (yaklaşık 102 bit).'],
                ['`bulut-kalem-deniz-ayva-zil`', '5 rastgele kelime: akılda kalır ve güçlüdür.'],
              ],
            },
          },
          { note: 'Bu sayfadaki örnekleri kendi şifreniz olarak kullanmayın; yayımlanmış her şifre artık tahmin listelerindedir. Kendi şifrenizi [şifre oluşturucu](/) ile üretin.' },
        ],
      },
      {
        title: 'Kaç karakterlik şifre yeterli?',
        blocks: [
          'Rastgele üretilmiş şifrelerde güç doğrudan hesaplanabilir. Harf, rakam ve sembol içeren bir şifrede 12 karakter yaklaşık 76 bit, 16 karakter yaklaşık 102 bit, 20 karakter yaklaşık 128 bit eder. Günlük hesaplar için 16 karakter fazlasıyla yeterlidir; e-posta ve bankacılık gibi kritik hesaplarda 20 karakter tercih edilebilir.',
          'Ezberlemeniz gereken şifrelerde (ör. bilgisayar girişi veya şifre yöneticisinin ana şifresi) rastgele kelimelerden oluşan bir [akılda kalıcı şifre](/araclar/passphrase-generator) daha pratiktir.',
        ],
      },
      {
        title: 'Şifrem güçlü mü, nasıl anlarım?',
        blocks: [
          'Kendi seçtiğiniz bir şifrenin tahmin edilebilir kalıplar içerip içermediğini [şifre güvenlik testi](/araclar/strength-checker) ile kontrol edebilirsiniz. Test tarayıcınızda çalışır; şifre hiçbir yere gönderilmez.',
        ],
      },
    ],
    faq: [
      { q: 'Güçlü bir şifre kaç karakter olmalı?', a: 'En az 12, tercihen 16 karakter. Rastgele üretilmiş 16 karakterlik bir şifre günümüzdeki saldırılara karşı fazlasıyla yeterlidir.' },
      { q: 'Şifrede Türkçe karakter kullanmalı mıyım?', a: 'Önerilmez. Bazı sistemler ç, ğ, ı, ö, ş, ü harflerini kabul etmez ya da farklı klavyelerde yazmak zorlaşır. Gücü artırmak için Türkçe karakter yerine birkaç karakter daha ekleyin.' },
      { q: 'Şifremi ne sıklıkla değiştirmeliyim?', a: 'Güçlü ve benzersiz bir şifreyi belirli aralıklarla değiştirmek zorunlu değildir; NIST de düzenli zorunlu değişikliği önermez. Şifrenin sızdığından şüpheleniyorsanız hemen değiştirin.' },
      { q: 'Online şifre oluşturucular güvenli mi?', a: 'Şifreyi tarayıcıda üreten ve sunucuya göndermeyen bir araç güvenlidir. Parola Oluştur şifreleri cihazınızda Web Crypto ile üretir; hiçbir şifre kaydedilmez veya gönderilmez.' },
    ],
    sources: [NIST_63B, EDEVLET_GUVENLIK],
    cta: { href: '/', label: 'Güçlü şifre oluştur' },
    updated: '2026-12-02',
  },
  {
    slug: 'guclu-sifre-ornekleri',
    title: 'Güçlü şifre örnekleri',
    seoTitle: 'Güçlü Şifre Örnekleri – Zayıf ve Güçlü Şifre Farkı',
    description: 'Güçlü şifre örnekleri ve zayıf şifrelerin neden kolay kırıldığı. Örnek kalıpları kopyalamadan kendi rastgele şifrenizi nasıl oluşturacağınızı öğrenin.',
    intro: 'Aşağıdaki örnekler güçlü bir şifrenin neye benzediğini göstermek içindir. Yayımlanmış hiçbir şifreyi, bu sayfadakiler dahil, kendi şifreniz olarak kullanmayın: saldırganlar internette yer alan şifreleri tahmin listelerine ekler. Kendi şifrenizi aynı yapıda, ama rastgele üretin.',
    sections: [
      {
        title: 'Güçlü şifre örnekleri (yapı olarak)',
        blocks: [
          {
            table: {
              head: ['Tür', 'Örnek', 'Ne zaman kullanılır?'],
              rows: [
                ['Rastgele 16 karakter', '`R4v!pZ8q#Lm2@xTe`', 'Şifre yöneticisinde saklanan web hesapları'],
                ['Rastgele 20 karakter', '`9kW$eB3n!Qz7@Ht5^mYd`', 'E-posta, banka, bulut hesapları'],
                ['Harf + rakam, 20 karakter', '`hT8kQ2mZ7vR4pN9wL3xB`', 'Sembol kabul etmeyen sistemler'],
                ['Kelime tabanlı (5 kelime)', '`elma-pusula-kirpi-deniz-yamaç`', 'Ezberlenmesi gereken şifreler'],
                ['Kelime + rakam', '`Bulut7-Kalem-Ayva-Zil`', 'Büyük harf ve rakam şartı olan sistemler'],
              ],
            },
          },
          { note: 'Bu örnekleri kopyalamak yerine [şifre oluşturucu](/) ile saniyeler içinde size özel bir şifre üretin.' },
        ],
      },
      {
        title: 'Zayıf şifre örnekleri ve neden zayıflar?',
        blocks: [
          {
            list: [
              '`123456`, `123456789`, `111111` — en sık kullanılan şifreler; ilk saniyede denenir.',
              '`qwerty`, `asdfgh`, `1q2w3e4r` — klavye dizileri, tüm saldırı listelerinde vardır.',
              '`sifre123`, `parola1`, `admin` — varsayılan veya kalıp şifreler.',
              '`Galatasaray1905`, `Besiktas1903` — takım adı ve yıl; Türkiye’de çok yaygındır.',
              '`Mehmet1985`, `Zeynep2010` — isim ve doğum yılı; sosyal medyadan kolayca tahmin edilir.',
              '`P@ssw0rd!` — harfleri benzer sembollerle değiştirmek (a→@, o→0) saldırganların bildiği bir yöntemdir.',
            ],
          },
        ],
      },
      {
        title: 'Akılda kalan güçlü şifre nasıl yapılır?',
        blocks: [
          'Rastgele seçilmiş 4–6 kelimeyi bir ayraçla birleştirmek hem güçlü hem de hatırlanabilir bir şifre verir. Önemli olan kelimeleri sizin değil, rastgele bir aracın seçmesidir; insanların seçtiği kelimeler tahmin edilebilir olur.',
          '[Akılda kalıcı şifre oluşturucu](/araclar/passphrase-generator) Türkçe veya İngilizce kelime listesinden rastgele kelimeler seçer ve gücünü bit olarak gösterir.',
        ],
      },
    ],
    faq: [
      { q: 'Örnek bir güçlü şifre verir misiniz?', a: 'Bu sayfadaki örnekler yalnızca yapıyı göstermek içindir; yayımlandıkları için kullanılmamalıdır. Size özel, kimsenin görmediği bir şifreyi şifre oluşturucu ile üretebilirsiniz.' },
      { q: '8 karakterlik şifre güçlü olur mu?', a: 'Hayır. 8 karakter, tüm karakter türleri kullanılsa bile günümüzde çevrimdışı saldırılara karşı yetersizdir. En az 12, tercihen 16 karakter kullanın.' },
      { q: 'Harfleri sembolle değiştirmek şifreyi güçlendirir mi?', a: 'Pek değil. “a” yerine “@”, “o” yerine “0” yazmak saldırı araçlarının otomatik denediği bir dönüşümdür. Uzunluk ve rastgelelik çok daha etkilidir.' },
    ],
    sources: [NIST_63B],
    cta: { href: '/araclar/strong-password-generator', label: 'Kendi güçlü şifreni üret' },
    updated: '2026-12-02',
  },
  {
    slug: 'e-devlet-sifresi-nasil-olmali',
    title: 'e-Devlet şifresi nasıl olmalı?',
    seoTitle: 'e-Devlet Şifresi Nasıl Olmalı? Güvenli Şifre Belirleme Rehberi',
    description: 'e-Devlet şifresi belirlerken nelere dikkat edilmeli? Güvenli e-Devlet şifresi örnek yapısı, kaçınılması gerekenler ve şifrenizi koruma yolları.',
    intro: 'e-Devlet şifresi; vergi, tapu, SGK ve banka işlemlerine kadar uzanan pek çok hizmete erişim sağlar. Bu yüzden en dikkatli seçilmesi gereken şifrelerden biridir. e-Devlet Kapısı, şifre belirlerken uyulması gereken kuralları şifre değiştirme ekranında gösterir; aşağıdaki öneriler bu kuralların üzerine eklenmesi gereken güvenlik adımlarıdır.',
    sections: [
      {
        title: 'Güvenli e-Devlet şifresi için öneriler',
        blocks: [
          {
            list: [
              'T.C. kimlik numaranızı, doğum tarihinizi, doğum yerinizi, telefon numaranızı veya yakınlarınızın adını kullanmayın. e-Devlet Kapısı da kişisel bilgilerin şifrede kullanılmamasını önerir.',
              '`1234`, `abcd`, `1111` gibi ardışık veya tekrar eden diziler kullanmayın.',
              'Büyük ve küçük harf, rakam ve izin veriliyorsa özel karakteri birlikte kullanın.',
              'Şifre değiştirme ekranında gösterilen uzunluk sınırı içinde kalarak mümkün olduğunca uzun bir şifre seçin.',
              'e-Devlet şifrenizi başka hiçbir sitede kullanmayın.',
              'Türkçe karakterlerden (ç, ğ, ı, ö, ş, ü) kaçının; farklı cihazlarda yazarken sorun çıkarabilir.',
            ],
          },
          { note: 'Kurallara uyan rastgele bir şifreyi [şifre oluşturucu](/) ile üretebilirsiniz: uzunluğu ekranda istenen sınıra göre ayarlayın, gerekirse sembolleri kapatın.' },
        ],
      },
      {
        title: 'e-Devlet şifresi nasıl alınır ve değiştirilir?',
        blocks: [
          'İlk e-Devlet şifresi PTT şubelerinden kimlik ile şahsen alınabilir. Şifre zarfıyla verilen geçici şifreyle ilk girişte yeni bir şifre belirlemeniz istenir. Mevcut şifrenizi giriş yaptıktan sonra “Şifre ve Güvenlik İşlemleri” bölümünden değiştirebilirsiniz. Güncel adımlar için [e-Devlet şifresi bilgilendirme sayfasına](https://www.turkiye.gov.tr/bilgilendirme?konu=eDevletSifresi) bakın.',
        ],
      },
      {
        title: 'Şifrenizi korumanın yolları',
        blocks: [
          {
            list: [
              'e-Devlet şifrenizi telefonla, SMS’le veya e-postayla kimseyle paylaşmayın. Kamu kurumları şifrenizi sormaz.',
              'Girişi yalnızca `turkiye.gov.tr` adresinden veya resmî e-Devlet uygulamasından yapın; bağlantılara tıklayarak giriş yapmayın.',
              'Mümkünse e-Devlet’e e-imza, mobil imza veya banka ile giriş gibi ek yöntemleri de tanımlayın.',
              'Şifrenizin başkası tarafından bilindiğinden şüphelenirseniz hemen değiştirin.',
            ],
          },
        ],
      },
    ],
    faq: [
      { q: 'e-Devlet şifresi kaç karakter olmalı?', a: 'Geçerli uzunluk sınırları e-Devlet’in şifre değiştirme ekranında gösterilir. Güvenlik açısından bu sınırlar içinde mümkün olduğunca uzun bir şifre seçin; en az 12 karakter iyi bir hedeftir.' },
      { q: 'e-Devlet şifresine doğum tarihi yazılabilir mi?', a: 'Yazılmamalıdır. Doğum tarihi, kimlik numarası ve doğum yeri gibi kişisel bilgiler kolayca öğrenilebilir; e-Devlet Kapısı da bunların şifrede kullanılmamasını önerir.' },
      { q: 'Güçlü bir e-Devlet şifresini nasıl hatırlarım?', a: 'Bir şifre yöneticisi kullanabilir ya da rastgele seçilmiş kelimelerden oluşan akılda kalıcı bir şifre oluşturabilirsiniz. Şifreyi telefonda not olarak veya kâğıtta açıkta saklamayın.' },
    ],
    sources: [EDEVLET_SIFRE, EDEVLET_GUVENLIK],
    cta: { href: '/', label: 'e-Devlet için güçlü şifre üret' },
    updated: '2026-12-02',
  },
  {
    slug: 'wifi-sifresi-olusturma',
    title: 'Wi-Fi şifresi nasıl oluşturulur?',
    seoTitle: 'Wi-Fi Şifresi Oluşturma – Güçlü Modem Şifresi Nasıl Olmalı?',
    description: 'Güçlü Wi-Fi (modem) şifresi nasıl oluşturulur? WPA2/WPA3 şifre uzunluğu, önerilen ayarlar ve modem şifresini değiştirme adımları.',
    intro: 'Kablosuz ağ şifreniz zayıfsa komşular ya da yakındaki herhangi biri ağınıza bağlanabilir, internetinizi kullanabilir ve ağdaki cihazlara erişmeye çalışabilir. İyi haber: Wi-Fi şifresini sık yazmadığınız için onu uzun ve rastgele yapmanın neredeyse hiçbir maliyeti yoktur.',
    sections: [
      {
        title: 'İyi bir Wi-Fi şifresinin özellikleri',
        blocks: [
          {
            list: [
              'WPA2 ve WPA3 standartlarında şifre (parola ifadesi) 8 ile 63 karakter arasında olabilir. 8 karakterlik alt sınırla yetinmeyin; **en az 16, tercihen 20 karakter** kullanın.',
              'Modemin üzerindeki varsayılan şifreyi değiştirin. Varsayılan şifreler bazen modem modeline göre tahmin edilebilir.',
              'Adınızı, adresinizi, telefon numaranızı veya ağ adını (SSID) şifrede kullanmayın.',
              'Misafirlere okunması kolay bir şifre vermek istiyorsanız benzer karakterleri (`l`, `1`, `O`, `0`) çıkarın ya da kelime tabanlı şifre kullanın.',
            ],
          },
          { note: '[Şifre oluşturucu](/) ile 20 karakterlik bir şifre üretin; “Benzer karakterleri çıkar” seçeneği şifreyi telefonda yazmayı kolaylaştırır.' },
        ],
      },
      {
        title: 'Modem şifresi nasıl değiştirilir?',
        blocks: [
          {
            steps: [
              'Modeme bağlı bir cihazdan tarayıcıyı açın ve modemin yönetim adresine gidin (çoğunlukla `192.168.1.1` veya `192.168.0.1`; doğru adres modemin altındaki etikette yazar).',
              'Etiketteki veya servis sağlayıcınızın verdiği yönetici bilgileriyle giriş yapın.',
              '“Kablosuz”, “Wi-Fi” veya “WLAN” ayarları bölümünü açın.',
              'Güvenlik türünü **WPA3** (cihazlarınız desteklemiyorsa **WPA2-PSK / AES**) olarak seçin. WEP ve WPA (eski) kullanmayın.',
              'Yeni şifreyi “Parola”, “Anahtar” veya “Pre-shared key” alanına yapıştırıp kaydedin. Ardından cihazlarınızı yeni şifreyle yeniden bağlayın.',
            ],
          },
          'Modemin yönetim paneli şifresini de varsayılan değerinden değiştirmeyi unutmayın; bu, Wi-Fi şifresinden ayrı bir şifredir.',
        ],
      },
      {
        title: 'Ek güvenlik ayarları',
        blocks: [
          {
            list: [
              'WPS özelliğini kullanmıyorsanız kapatın.',
              'Misafirler için ayrı bir misafir ağı açın; ana ağınızdaki cihazlara erişemezler.',
              'Modem yazılımını güncel tutun.',
            ],
          },
        ],
      },
    ],
    faq: [
      { q: 'Wi-Fi şifresi kaç karakter olmalı?', a: 'WPA2/WPA3 8 ile 63 karakter arasında şifre kabul eder. Güvenlik için en az 16, tercihen 20 karakterlik rastgele bir şifre kullanın.' },
      { q: 'Wi-Fi şifresinde Türkçe karakter kullanılır mı?', a: 'Kullanmayın. Standart yazdırılabilir ASCII karakterler öngörür; ç, ğ, ş gibi harfler bazı cihazlarda bağlantı sorununa yol açabilir.' },
      { q: 'Wi-Fi şifremi ne zaman değiştirmeliyim?', a: 'Şifreyi paylaştığınız birinin artık erişmemesi gerekiyorsa, ağınızda tanımadığınız cihazlar görüyorsanız veya hâlâ varsayılan şifreyi kullanıyorsanız hemen değiştirin.' },
    ],
    sources: [{ label: 'Wi-Fi Alliance – Wi-Fi güvenliği', url: 'https://www.wi-fi.org/discover-wi-fi/security' }],
    cta: { href: '/', label: 'Wi-Fi şifresi oluştur' },
    updated: '2026-12-02',
  },
  {
    slug: 'sosyal-medya-sifresi',
    title: 'Instagram, Gmail ve sosyal medya için güçlü şifre',
    seoTitle: 'Instagram ve Gmail Şifresi Nasıl Olmalı? Hesap Güvenliği',
    description: 'Instagram, Gmail, Facebook ve X hesapları için güçlü şifre nasıl seçilir? Hesabınızın çalınmasını önleyen şifre ve iki adımlı doğrulama önerileri.',
    intro: 'Sosyal medya hesapları çoğunlukla zayıf veya başka sitelerde de kullanılan şifreler yüzünden ele geçirilir. Bir sitede sızan e-posta ve şifre çiftleri, Instagram ve Gmail gibi popüler servislerde otomatik olarak denenir. Her hesaba ayrı, güçlü bir şifre ve iki adımlı doğrulama bu saldırıların büyük kısmını boşa çıkarır.',
    sections: [
      {
        title: 'Sosyal medya şifresi için kurallar',
        blocks: [
          {
            steps: [
              'Her hesap için **farklı** bir şifre kullanın. E-posta şifrenizi özellikle hiçbir yerde tekrar kullanmayın; e-postası ele geçen kişi diğer hesapların şifresini sıfırlayabilir.',
              'En az 16 karakterlik rastgele bir şifre seçin.',
              'Kullanıcı adınızı, takip ettiğiniz takımı, evcil hayvanınızın adını ya da profilinizde görünen herhangi bir bilgiyi şifrede kullanmayın.',
              '**İki adımlı doğrulamayı açın.** SMS yerine mümkünse kimlik doğrulama uygulaması (TOTP) kullanın.',
              'Kurtarma e-postası ve telefon numaranızın güncel olduğundan emin olun.',
            ],
          },
          { note: 'Her hesap için ayrı şifreyi [şifre oluşturucu](/) ile üretin ve bir şifre yöneticisinde saklayın.' },
        ],
      },
      {
        title: 'Hesabınızı çalmaya yönelik yaygın tuzaklar',
        blocks: [
          {
            list: [
              '“Telif ihlali”, “mavi tik” veya “hesabınız kapatılacak” diyen mesajlardaki bağlantılar sahte giriş sayfalarına götürür. Giriş yapmadan önce adres çubuğunu kontrol edin.',
              'Size gelen doğrulama kodunu kimseyle paylaşmayın; “yanlışlıkla sana kod gönderdim” mesajları hesap ele geçirme girişimidir.',
              'Takipçi veya beğeni vaat eden uygulamalara şifrenizi vermeyin.',
            ],
          },
          'Şüpheli bağlantıları [USOM](https://www.usom.gov.tr/) üzerinden ihbar edebilirsiniz.',
        ],
      },
    ],
    faq: [
      { q: 'Instagram şifresi kaç karakter olmalı?', a: 'Instagram kısa şifrelere de izin verir, ancak güvenlik için en az 16 karakterlik rastgele bir şifre kullanın ve iki adımlı doğrulamayı açın.' },
      { q: 'Aynı şifreyi Instagram ve Gmail’de kullanırsam ne olur?', a: 'Herhangi bir sitede şifreniz sızarsa saldırganlar aynı e-posta ve şifreyi diğer servislerde dener. E-posta hesabınız ele geçerse diğer hesapların şifreleri de sıfırlanabilir.' },
      { q: 'Hesabım çalındıysa ne yapmalıyım?', a: 'Servisin resmî hesap kurtarma sayfasını kullanın, e-posta şifrenizi hemen değiştirin, oturumları kapatın ve iki adımlı doğrulamayı açın. Aynı şifreyi kullandığınız tüm hesaplarda şifreyi değiştirin.' },
    ],
    sources: [USOM, NIST_63B],
    cta: { href: '/', label: 'Sosyal medya için şifre üret' },
    updated: '2026-12-02',
  },
  {
    slug: 'banka-sifresi-ve-pin',
    title: 'Banka şifresi ve kart PIN’i nasıl seçilir?',
    seoTitle: 'Banka Şifresi ve Kart PIN Kodu Nasıl Olmalı? Güvenli PIN Seçimi',
    description: 'İnternet bankacılığı şifresi ve kredi kartı PIN kodu nasıl seçilmeli? Kaçınılması gereken PIN’ler ve rastgele PIN oluşturma.',
    intro: 'Bankalar internet ve mobil bankacılık şifreleri için genellikle yalnızca rakamlardan oluşan, kısa şifreler ister. Kısa bir şifrede her rakamın önemi büyüktür: doğum yılı veya `123456` gibi tahmin edilebilir bir seçim, şifrenin bütün gücünü ortadan kaldırır.',
    sections: [
      {
        title: 'Kaçınılması gereken PIN ve şifreler',
        blocks: [
          {
            list: [
              'Ardışık rakamlar: `1234`, `123456`, `4321`.',
              'Tekrar eden rakamlar: `0000`, `1111`, `112233`.',
              'Doğum yılı, doğum tarihi (`1985`, `150390`), kimlik numarasının parçaları.',
              'Telefon numaranızın son hanesi, plaka veya ev numarası.',
              'Klavyede düz çizgi oluşturan diziler: `2580`, `147258`.',
              'Başka bir kartın veya hesabın PIN’i.',
            ],
          },
        ],
      },
      {
        title: 'Güvenli PIN nasıl seçilir?',
        blocks: [
          'En güvenli PIN, bir aracın rastgele seçtiği PIN’dir. [PIN oluşturucu](/araclar/pin-generator) 4, 6 veya daha fazla haneli rastgele PIN üretir; tekrar eden ve ardışık rakamları dışarıda bırakabilir.',
          'Bankanız harf de kabul ediyorsa, internet bankacılığı şifresinde rakamlarla birlikte harf kullanmak şifreyi çok daha güçlü yapar.',
        ],
      },
      {
        title: 'Banka hesabınızı korumak için',
        blocks: [
          {
            list: [
              'Banka çalışanları, polis veya savcılık sizden asla şifre ya da SMS ile gelen tek kullanımlık kod istemez.',
              'Bankanın mobil uygulamasına ve internet şubesine yalnızca resmî uygulama veya adres üzerinden girin.',
              'PIN’i kartın yanında, cüzdanda veya telefon notlarında saklamayın.',
              'ATM’de ve POS cihazında PIN girerken tuş takımını elinizle kapatın.',
            ],
          },
        ],
      },
    ],
    faq: [
      { q: '4 haneli mi 6 haneli mi PIN daha güvenli?', a: '6 haneli PIN 1.000.000, 4 haneli PIN 10.000 olasılık sunar. Seçme şansınız varsa 6 haneli rastgele bir PIN kullanın.' },
      { q: 'Kart PIN’imi doğum yılım yapabilir miyim?', a: 'Yapmamalısınız. Kartla birlikte kimliğiniz de kaybolur veya çalınırsa doğum yılı ilk denenecek PIN’dir.' },
      { q: 'Tüm kartlarımda aynı PIN’i kullanmak riskli mi?', a: 'Evet. Bir PIN öğrenildiğinde tüm kartlarınız risk altına girer. Her karta farklı bir rastgele PIN verin.' },
    ],
    sources: [EDEVLET_GUVENLIK],
    cta: { href: '/araclar/pin-generator', label: 'Rastgele PIN oluştur' },
    updated: '2026-12-02',
  },
  {
    slug: 'sifre-yoneticisi-nedir',
    title: 'Şifre yöneticisi nedir, neden kullanılmalı?',
    seoTitle: 'Şifre Yöneticisi Nedir? Güvenli mi, Nasıl Kullanılır?',
    description: 'Şifre yöneticisi nedir, nasıl çalışır ve güvenli midir? Her hesap için farklı güçlü şifre kullanmanın en kolay yolu.',
    intro: 'Güçlü şifrenin iki şartı vardır: uzun ve rastgele olması, her hesapta farklı olması. Onlarca hesap için bunları ezberlemek mümkün değildir. Şifre yöneticisi, şifrelerinizi şifrelenmiş bir kasada saklar ve siz yalnızca tek bir ana şifreyi hatırlarsınız.',
    sections: [
      {
        title: 'Şifre yöneticisi nasıl çalışır?',
        blocks: [
          'Şifre yöneticisi, kaydettiğiniz şifreleri ana şifrenizden türetilen bir anahtarla şifreler. İyi tasarlanmış yöneticilerde kasa cihazınızda şifrelenir; senkronizasyon sunucusu bile şifrelerinizi okuyamaz. Giriş sayfalarında şifreyi otomatik doldurur ve yeni hesaplar için rastgele şifre üretir.',
          'Tarayıcıların (Chrome, Safari, Firefox, Edge) ve telefonların yerleşik şifre yöneticileri çoğu kişi için yeterli bir başlangıçtır. Bitwarden, 1Password, Proton Pass ve KeePassXC gibi bağımsız yöneticiler ise farklı cihaz ve tarayıcılar arasında çalışır.',
        ],
      },
      {
        title: 'Ana şifre nasıl seçilir?',
        blocks: [
          'Ana şifre her şeyin anahtarıdır ve her gün elle yazılır. Bu yüzden rastgele seçilmiş 5–7 kelimeden oluşan bir [akılda kalıcı şifre](/araclar/passphrase-generator) en iyi seçimdir. Ana şifreyi başka hiçbir yerde kullanmayın ve şifre yöneticisinde iki adımlı doğrulamayı açın.',
        ],
      },
      {
        title: 'Şifre yöneticisi güvenli mi?',
        blocks: [
          'Hiçbir yöntem risksiz değildir, ama şifre yöneticisi kullanmamanın riski daha büyüktür: insanlar yönetici olmadan şifreleri tekrar kullanır ve kısa tutar. Şifre tekrarı, hesapların ele geçirilmesinin en yaygın nedenlerindendir. Güçlü bir ana şifre ve iki adımlı doğrulama ile şifre yöneticisi, şifreleri kâğıtta veya not uygulamasında tutmaktan çok daha güvenlidir.',
        ],
      },
    ],
    faq: [
      { q: 'Tarayıcının şifre kaydetme özelliği yeterli mi?', a: 'Çoğu kişi için iyi bir başlangıçtır. Cihazınızın ekran kilidinin güçlü olduğundan ve tarayıcı hesabınızda iki adımlı doğrulamanın açık olduğundan emin olun.' },
      { q: 'Ana şifremi unutursam ne olur?', a: 'Çoğu güvenli şifre yöneticisinde ana şifre kurtarılamaz; kasa açılamaz. Kurtarma kodunu kâğıda yazıp güvenli bir yerde saklayın.' },
      { q: 'Şifre yöneticisi şifre de üretir mi?', a: 'Evet, çoğu yönetici yeni hesaplar için rastgele şifre üretir. Yöneticinizin dışındaki ihtiyaçlar için Parola Oluştur’u kullanabilirsiniz.' },
    ],
    sources: [NIST_63B],
    cta: { href: '/araclar/passphrase-generator', label: 'Ana şifre için kelime tabanlı şifre üret' },
    updated: '2026-12-02',
  },
];

export const getGuide = (slug: string) => GUIDES.find((guide) => guide.slug === slug);
