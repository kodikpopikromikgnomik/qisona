window.QS_DATA_TR = {
  "cases": {
    "salamuri": {
      "n": "Salamuri",
      "sign": "SALAMURI",
      "kind": "Hinkal restoranı · Gorod AVM, Moskova",
      "tag": "QR menü ve yönetim paneli",
      "status": "Misafir menüsü ve işletme paneli hazır",
      "lead": "Menü sadece tezgahta görünüyordu. Artık konuklar telefondan bakabiliyor, işletmeci fiyat ve içerikleri güncelleyebiliyor.",
      "problem": "Fiyat ve içerik soruları sırayı uzatıyordu. Mekânın sitesi yoktu, yorum toplanmıyor ve bahşiş yalnızca nakit verilebiliyordu.",
      "role": "Tasarım, menü ve panel geliştirme, bütçe ve yayına geçiş planı",
      "facts": [
        [
          "14",
          "menü bölümü"
        ],
        [
          "82",
          "yemek"
        ],
        [
          "2",
          "dil · RU ve EN"
        ],
        [
          "4",
          "bahşiş için QR kod"
        ]
      ],
      "arch": [
        [
          "Misafir menüsü",
          "QR ile arama, etsiz ve acılı yemek filtreleri, içerikler ve sofra yöneticisinin önerileri açılır. Örnek fotoğraflar işaretlidir."
        ],
        [
          "İşletme paneli",
          "İşletmeci sıralamayı, fiyatları ve fotoğrafları değiştirir, tükenen yemekleri gizler. Menü anında güncellenir."
        ],
        [
          "Mekânda",
          "Bahşiş için dört QR kod, yorumlar için NFC etiketi, Yandex Maps, 2GIS ve Yandex Eda."
        ]
      ],
      "decisions": [
        "Sipariş ve ödeme tezgahta kaldı. Konuk önceden seçimini yapıyor, ekibin iş akışı değişmiyor.",
        "Site ve menü tek hesapla aynı panelden yönetiliyor.",
        "Ortak masalarda hangi işletmeye ait olduğu anlaşılmayacağı için NFC etiketini tezgâha yerleştirdik."
      ],
      "stack": [
        "HTML, CSS, JavaScript",
        "Mobil öncelikli tasarım",
        "RU / EN",
        "QR ve NFC NTAG",
        "Yandex Maps, 2GIS"
      ],
      "result": "14 bölüm ve 82 yemek Rusça ve İngilizce sunuluyor. Panel ve açılış planı hazır. Demoda değişiklikler kaydedilmez.",
      "demo": {
        "type": "pair",
        "a": {
          "label": "Misafir",
          "src": "work/salamuri-menu/index.html",
          "poster": "s-menu"
        },
        "b": {
          "label": "İşletmeci",
          "src": "work/salamuri-admin/index.html",
          "poster": "s-admin"
        }
      },
      "gallery": [
        [
          "s-menu",
          "Hinkal bölümü",
          "m"
        ],
        [
          "s-menu2",
          "Haçapuri ve soğuk mezeler",
          "m"
        ],
        [
          "s-admin",
          "Panel · bölüm sıralaması",
          "m"
        ],
        [
          "s-admin-d",
          "Masaüstü paneli",
          "d"
        ]
      ]
    },
    "chuburu": {
      "n": "CHUBURU",
      "sign": "CHUBURU",
      "kind": "Şavurma dükkânı · Çistıye Prudı, Moskova",
      "tag": "Kasa takibi ve NFC ile yorumlar",
      "status": "Şavurma dükkânı · NFC etiketi ve kasa uygulaması",
      "lead": "İşletmeci giderleri notlarla takip ediyordu. iPhone tarzında bir uygulama geliştirdik ve tezgâha NFC etiketi koyduk.",
      "problem": "Nakit ve kart ödemeleri karışıyor, bakiye ve hedef takibi zorlaşıyordu. Müşteriler yorum için haritada dükkânı aramak istemiyordu.",
      "role": "Ürün tasarımı, arayüz, geliştirme ve NFC kurulumu",
      "facts": [
        [
          "NFC",
          "tezgâhta yorum etiketi"
        ],
        [
          "5",
          "uygulama bölümü"
        ],
        [
          "2",
          "kasa · nakit ve kart"
        ],
        [
          "CSV",
          "Excel’e aktarım"
        ]
      ],
      "arch": [
        [
          "İşlemler",
          "İki dokunuşla gelir veya gider girişi. Tutar, kategori, ödeme türü, tarih ve not. Düzenli giderler tekrarlanabilir."
        ],
        [
          "Bakiyeler ve hedef",
          "Kasa ve banka ayrı izlenir. Açılış bakiyeleri ve ciro hedefi raporlarda belirlenir."
        ],
        [
          "Raporlar ve tablo",
          "Günlükten yıllığa kâr, marj ve kategori bazında giderler. Tablo dışa aktarılabilir."
        ]
      ],
      "decisions": [
        "Bulut bağlantısı kesilirse uygulama tarayıcı depolamasına geçer.",
        "Rusça Excel için noktalı virgül, yerel tarih biçimi ve formül koruması kullandık.",
        "Tanıdık iPhone arayüzü kasiyerin alışmasını kolaylaştırıyor."
      ],
      "stack": [
        "HTML, CSS, JavaScript",
        "Artifact DB ve localStorage",
        "Excel için CSV",
        "NFC NTAG"
      ],
      "result": "20 Kasım 2026’da tezgâha yorum sayfasını açan NFC etiketini kurduk. İşlemler, bakiyeler, hedefler, raporlar, tablo ve hesap makinesi hazır. Veriler örnektir.",
      "gallery": [
        [
          "c-home",
          "Kâr, kasa ve son 14 gün",
          "m"
        ],
        [
          "c-rep",
          "Aylık raporlar",
          "m"
        ]
      ]
    },
    "myata": {
      "n": "Myata CRM",
      "sign": "MYATA",
      "kind": "Güzellik salonlarına özel CRM",
      "tag": "Randevular, müşteriler ve bordro",
      "status": "Salon CRM’i · demo ve Geometria sürümü",
      "lead": "Salonlar randevuları defter ve mesajlarda tutuyordu. Takvimi, müşteri kayıtlarını ve ücretleri tek yerde topladık.",
      "problem": "Boş saatleri, onaysız randevuları ve geri dönmeyen müşterileri zamanında fark etmek gerekiyordu.",
      "role": "Ürün, tasarım, geliştirme, rakip ve fiyat araştırması",
      "facts": [
        [
          "9",
          "bölüm"
        ],
        [
          "4",
          "demo çalışanı"
        ],
        [
          "2",
          "tema · açık ve koyu"
        ],
        [
          "1",
          "kurumsal sürüm"
        ]
      ],
      "arch": [
        [
          "Genel bakış",
          "Ciro, bugünkü randevular, çalışan doluluğu ve ortalama sepet."
        ],
        [
          "Günlük işler",
          "Çalışan takvimi, ziyaret geçmişi, talepler ve çevrim içi randevu."
        ],
        [
          "Finans",
          "Bordro, ekip, fiyat listesi ve hizmet analizi."
        ]
      ],
      "decisions": [
        "Salonun günlük işlemlerini tek çalışma alanında topladık.",
        "Geometria sürümünde turuncu renk, dağ motifi ve tırnaklı yazı kullandık.",
        "Tarayıcı testinde demoyu durduran ayrılmış bir işlev adı tespit ettik."
      ],
      "stack": [
        "HTML, CSS, JavaScript",
        "Bölüm yönlendirmesi",
        "Açık ve koyu tema",
        "Örnek veriler"
      ],
      "result": "Randevudan bordroya dokuz CRM bölümü, iki tema ve Geometria için ayrı bir sürüm.",
      "demo": {
        "type": "browser",
        "src": "work/myata/index.html",
        "poster": "m-over",
        "tabs": [
          [
            "overview",
            "Genel bakış",
            "m-over"
          ],
          [
            "schedule",
            "Takvim",
            "m-sched"
          ],
          [
            "clients",
            "Müşteriler",
            "m-cli"
          ],
          [
            "booking",
            "Çevrim içi randevu",
            "m-book"
          ],
          [
            "payroll",
            "Bordro",
            "m-pay"
          ],
          [
            "analytics",
            "Analiz",
            "m-an"
          ]
        ]
      },
      "gallery": [
        [
          "m-over",
          "Günün özeti",
          "d"
        ],
        [
          "m-sched",
          "Çalışan takvimi",
          "d"
        ],
        [
          "m-pay",
          "Bordro",
          "d"
        ],
        [
          "m-an",
          "Analiz",
          "d"
        ]
      ]
    },
    "gratuito": {
      "n": "GRATUITO",
      "sign": "GRATUITO",
      "kind": "Premium giyim mağazası · Kutuzovski 30",
      "tag": "Vitrin sitesi ve sipariş CRM’i",
      "status": "Mağaza · site ve sipariş yönetimi",
      "lead": "Mağaza Instagram ve Telegram üzerinden satış yapıyordu. Kataloğu sipariş takibine bağladık.",
      "problem": "Alıcılar beden stoklarını ve ziyaret saatlerini göremiyordu.",
      "role": "Site ve CRM tasarımı, geliştirme ve metinler",
      "facts": [
        [
          "24/7",
          "mağazaya erişim"
        ],
        [
          "7",
          "sipariş durumu"
        ],
        [
          "3",
          "CRM bölümü"
        ],
        [
          "60 dk.",
          "ziyaret öncesi bildirim"
        ]
      ],
      "arch": [
        [
          "Site",
          "Açılan kapı animasyonu, renk ve stok filtreleri, beden tablosu, ziyaret planı, yol tarifi ve yorumlar."
        ],
        [
          "CRM",
          "İlk kayıttan teslimata siparişler, müşteriler ve stok."
        ],
        [
          "Stok ve veriler",
          "Ödeme stoktan düşer, iptal stoğu geri yükler. Kayıtlar mağazanın Google Sheets dosyasında tutulur."
        ]
      ],
      "decisions": [
        "Site, ürünleri denemek isteyen müşterinin mağaza ziyaretini planlamasına yardımcı oluyor.",
        "Site, temsilciye gönderilecek mesajı kopyalamaya hazırlar.",
        "Veriler ek abonelik gerektirmeden mağazanın tablosunda kalır."
      ],
      "stack": [
        "HTML, CSS, JavaScript",
        "Veri tabanı olarak Google Sheets",
        "Telegram",
        "CSS animasyonları"
      ],
      "result": "Site ve CRM demoları hazır. CRM örnek veri kullanıyor. Tablo bağlantısı kurulum kılavuzunda anlatılıyor.",
      "demo": {
        "type": "switch",
        "items": [
          [
            "Site",
            "work/gratuito-site/index.html",
            "g-site"
          ],
          [
            "CRM",
            "work/gratuito-crm/index.html",
            "g-crm"
          ]
        ]
      },
      "gallery": [
        [
          "g-site",
          "Site açılışı",
          "d"
        ],
        [
          "g-mob",
          "Mobil site",
          "m"
        ],
        [
          "g-crm",
          "CRM · duruma göre siparişler",
          "d"
        ]
      ]
    },
    "vardis": {
      "n": "Vardis Guli",
      "sign": "VARDIS GULI",
      "kind": "Giyim mağazası · Gürcistan",
      "tag": "Üç dilde site ve CRM",
      "status": "Gürcistan’daki mağaza · üç dilli ön izleme",
      "lead": "Mağaza sitesi ve yönetim sistemi Gürcüce, Rusça ve İngilizce sunuluyor.",
      "problem": "Müşteriler üç dil konuşuyor ve katalog her hafta değişiyor.",
      "role": "Mimari, site ve CRM arayüzü, çeviri",
      "facts": [
        [
          "3",
          "dil · KA, RU, EN"
        ],
        [
          "GEL",
          "lari cinsinden fiyatlar"
        ],
        [
          "2",
          "mod · site ve CRM"
        ],
        [
          "2",
          "tema"
        ]
      ],
      "arch": [
        [
          "Site",
          "Katalog, favoriler, sepet, ziyaret randevusu, marka ve iletişim."
        ],
        [
          "CRM",
          "Özet, ürünler, metinler ve iletişim bilgileri. Boş alanlar işaretli."
        ],
        [
          "Diller",
          "Her ekran üç dilde. Dil, sayfa yenilenmeden değişiyor."
        ]
      ],
      "decisions": [
        "Eksik bilgiler için CRM’de doldurma uyarısı gösteriliyor.",
        "Gürcüce metin için ayrı bir yazı tipi seçtik.",
        "Örnek ürünlerde [DEMO] etiketi var."
      ],
      "stack": [
        "HTML, CSS, JavaScript",
        "Ekran şablonları",
        "ka / ru / en",
        "Gömülü yazı tipleri"
      ],
      "result": "Örnek veriler ve dil seçimiyle site ve CRM’in statik ön izlemesi.",
      "gallery": [
        [
          "v-ru",
          "Rusça ana sayfa",
          "d"
        ],
        [
          "v-ka",
          "Gürcüce ana sayfa",
          "d"
        ],
        [
          "v-admin",
          "CRM",
          "d"
        ]
      ]
    },
    "ves": {
      "n": "VES SHOP",
      "sign": "VES SHOP",
      "kind": "ARTEM VES · vintage giyim",
      "tag": "Katalog ve Telegram siparişleri",
      "status": "Vintage giyim · 38 ürün ve Telegram",
      "lead": "Satıcı montları yalnızca Telegram’da satıyordu. Ürünleri tek katalogda birleştirdik.",
      "problem": "Stok ve yorumlar iki kanala dağılmıştı. Alıcılar beden ararken çok sayıda gönderi tarıyordu.",
      "role": "Tasarım, geliştirme, fotoğraf ve veri düzenleme",
      "facts": [
        [
          "38",
          "katalog ürünü"
        ],
        [
          "18",
          "marka"
        ],
        [
          "5",
          "kategori"
        ],
        [
          "XS–XL",
          "beden filtresi"
        ]
      ],
      "arch": [
        [
          "Katalog",
          "Marka, kategori ve beden filtreleri, arama, sıralama ve favoriler."
        ],
        [
          "Sipariş",
          "Sepet, @artemves için ürün, beden ve adet bilgileriyle mesaj oluşturur."
        ],
        [
          "Hız",
          "Yazı tipleri yerel olarak sunulur. Fotoğrafların küçük sürümleri de bulunur."
        ]
      ],
      "decisions": [
        "Yeni ürünler sayfa koduna dokunmadan ayrı bir dosyaya eklenir.",
        "Yazı tipleri harici bir hizmete bağlı değil."
      ],
      "stack": [
        "HTML, CSS, JavaScript",
        "JS katalog verileri",
        "Ekrana uyumlu görseller",
        "Telegram"
      ],
      "result": "Satıcının fotoğrafları, filtreler ve Telegram siparişleriyle 38 ürünlük katalog.",
      "demo": {
        "type": "shots",
        "items": [
          [
            "ves-d",
            "Açılış · tüm ürünler",
            "d"
          ],
          [
            "ves-m",
            "Mobil ana sayfa",
            "m"
          ],
          [
            "ves-m2",
            "Filtreli katalog",
            "m"
          ]
        ]
      },
      "gallery": [
        [
          "ves-d",
          "Açılış · tüm ürünler",
          "d"
        ],
        [
          "ves-m",
          "Mobil ana sayfa",
          "m"
        ],
        [
          "ves-m2",
          "Markalar, kategoriler ve bedenler",
          "m"
        ]
      ]
    }
  },
  "arena": {
    "n": "Exam Arena",
    "kind": "Kendi ürünümüz · Telegram Mini App",
    "lead": "Ehliyet teorisini oyunla çalışın. Doğru yanıt rakibe hasar verir. Hatalar 1, 3 ve 7 gün sonra tekrarlanır. Arkadaşlar aynı sorularda yarışır.",
    "status": "Çalışan v0.7 prototipi · sunucu, bot ve mini uygulama",
    "facts": [
      [
        "800",
        "resmî sınav sorusu"
      ],
      [
        "40",
        "soru seti · A, B, M"
      ],
      [
        "240",
        "dil sorusu"
      ],
      [
        "0",
        "harici sunucu bağımlılığı"
      ]
    ],
    "modules": [
      [
        "bot",
        "Telegram botu",
        "Başlatma düğmesi ve düello davet bağlantıları."
      ],
      [
        "app",
        "Mini uygulama",
        "Kombolar, hız bonusu, günlük tur, 20 soruluk deneme ve konu rotası."
      ],
      [
        "srv",
        "Node.js sunucusu",
        "Harici kütüphanesiz API, istek sınırı, hata günlüğü ve günlük yedekleme."
      ],
      [
        "db",
        "SQLite",
        "Oyuncular, ilerleme, hataların aralıklı tekrarı ve düellolar."
      ],
      [
        "imp",
        "Soru seti aktarımı",
        "Betikle 800 görselli soru aktardık ve başlık kodlaması hatasını düzelttik."
      ],
      [
        "eng",
        "3D motoru",
        "Özel JavaScript motoru, boya, cam, krom, kauçuk, yumuşak gölgeler, beş araç sınıfı ve karakter."
      ]
    ],
    "shots": [
      [
        "arena-home",
        "Menü · seviye, sürücü kursu, göçmen yolu ve günlük tur"
      ],
      [
        "arena-battle",
        "Mücadele · resmî sınav sorusu"
      ],
      [
        "arena-mistake",
        "Yanıttan hemen sonra hata açıklaması"
      ],
      [
        "arena-hero",
        "Garaj · 3D araç ve karakter"
      ],
      [
        "arena-path",
        "Göçmen yolu · pasaport ve altı belge"
      ]
    ],
    "note": "0.7 sürümünde dört ülke için altışar belge, A1–B1 düzeyinde 240 dil sorusu, CSV alışverişi, onay ekranları ve kurulum kılavuzu bulunuyor."
  },
  "lab": [
    [
      "JARVIS",
      "Geliştiriliyor",
      "Sesli bilgisayar asistanı. İşlemler doğrudan yürütülür, sesli onay bekler veya engellenir. Zor sorular Claude’a gider. Site ve e-posta metinleri veri olarak işlenir."
    ],
    [
      "QISONA💻 otomatik yayın",
      "Yayında",
      "Yapay zekâyla kodlama üzerine Telegram kanalı. Bot gece dâhil dört saatte bir fotoğraflı gönderi yayımlıyor."
    ],
    [
      "Yapay zekâ ajanlarıyla araştırma",
      "Tamamlandı",
      "Ajanlar Yandex Maps ve şirket sitelerinden 127 firmanın verilerini doğruladı. Beş ölçütte 0–100 puan verip kaynaklarla Excel, Word ve PDF dosyalarına aktardı."
    ]
  ],
  "more": [
    [
      "maxel",
      "MAXEL",
      "Filion AVM giyim mağazası · metrodan yol tarifi, katalog, bedenler ve Telegram siparişi."
    ],
    [
      "shugur",
      "SHUGUR",
      "Erkek giyim · iki mağaza, asansör tipi kat göstergeleri ve Yandex Maps rotaları."
    ],
    [
      "noble",
      "Noble House",
      "Tadilat firması · keşif, teklif, yenileme, temizlik ve metrekareye göre maliyet hesabı."
    ],
    [
      "shift",
      "Shift Game Club",
      "Oyun salonu konsepti · neon tabela, yer rezervasyonu ve gizli sürprizler. Veriler kurgusaldır."
    ]
  ]
};
