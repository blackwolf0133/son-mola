# Zaman Durağı · suç dosyası formatı (8 Aralık 2026)

Kanal: dünyaca bilinen, kaynaklarla doğrulanmış gerçek suç dosyaları, dedektif/FBI soruşturmaları. Karanlık "film noir" çizimler, gerilimli Gemini anlatıcı (Charon), sentetik gerilim müziği.
Her gün 1 Reel. Hedef: her cümlenin sonunda izleyicide "peki ya sonra?" dedirtmek. Video 70-85 sn, 9-10 sahne (toplam 165-185 kelime).

## Dosya (`episodes/NNN_kisa_ad.json`, id 3 haneli sayı: 201, 202...)
```json
{
 "id": "203", "slug": "kisa_ad", "title": "Kısa Başlık", "seed": 2203,
 "kanca_yazi": "En fazla 8 kelime, cevap vermeyen merak cümlesi",
 "scenes": [{"text": "Seslenen ve ekranda yazan Türkçe cümle(ler).", "prompt": "English scene description", "yer": "Yer, Ülke · Yıl", "sis": 0.3, "sicak": true}],
 "son_kart": "FAİL MEÇHUL", "son_alt": "Her gün yeni bir suç dosyası",
 "caption": "Kanca + 1-2 cümle + doğruluk notu\n\nHer gün yeni bir suç dosyası için takip et 🗂️",
 "hashtags": ["#konu", "#sucdosyası", "#...", "#...", "#zamanduragi"]
}
```
`son_kart`: çözülmemiş vakada "FAİL MEÇHUL", çözülmüş/mahkûm vakada "DOSYA KAPANDI", kanıtı eksik vakada "DOSYA HÂLÂ AÇIK".

## Anlatım ("ya sonra?" kuralları, ZORUNLU)
1. İlk cümle: şok eden ya da merak açan kanca (tarih/yer/isimle başlama). Örn. "Bir adam 200 bin dolarla uçaktan atladı. Neden bulunamadı?"
2. Her sahnenin SON cümlesi bir döngü açar: soru ("Ama bu ad bile gerçek miydi?"), tehdit ("Ama asıl plan başkaydı."), ters köşe ("Sonra bir çocuk bir şey buldu."). Sahne tek başına bitmez, bir sonrakini çağırır. Sırayla: kanca → suç → ilk ipucu → plan/yöntem → dönüm noktası → soruşturma (dedektif, FBI, polis; ne buldular, ne bulamadılar) → beklenmedik delil → bugünkü durum → kanıtlanan şu / cevapsız soru.
3. Cümleler kısa (8-14 kelime). Sıfat yığma, tekrar yok. Sayılar/tarihler doğru ve kaynaklı.
4. Son sahne: cevapsız tek soru + izleyicinin birine göndermesi için doğal bir sebep ("Bunu ... arkadaşına gönder."). Caption'a ek çağrı yok.
5. Dürüstlük: kanıtlanan ile iddia/teori açıkça ayrılır ("anlatılana göre", "kanıtlanamadı"). Şüpheli ismi verme; hayattaki kişiye suç atfetme; mahkûmiyeti olmayan kimseyi suçlu gösterme.

## Konu ve güvenlik kuralları
- Vakalar: dünyaca bilinen, kaynaklarla doğrulanmış, ağırlıkla çözülmüş ya da tarihî/çözülememiş büyük dosyalar (kaçışlar, soygunlar, kaçırmalar, casusluk, dedektif hikâyeleri, kayıp sanat eserleri, sahtecilik, seri olmayan ilginç vakalar). Çocuk mağdurlu, cinsel suç içeren, aile yası taze (son ~30 yıl) olan, Türkiye'de yakın tarihli vakalar YOK.
- Kan, ceset, yara, işkence, ayrıntılı yöntem tarifi (silah/bomba/zehir yapımı) YOK; suç "nasıl yapılır" öğretmez. Mağdur ve ölenlere saygılı dil.
- Her doğruluk: tarih, yer, isim, sayı EN AZ 2 güvenilir kaynaktan (FBI/polis arşivi, National Archives, Britannica, History, büyük haber kurumları). Emin olmadığın bir cümleyi yazma.
- Gerçek kişilerin yüzü/portresi istenmez; kişiler arkadan, silüet, gölgede. Yazı/tabela isteme. Başka kanalların metnini kopyalama.

## Çizim
FLUX.2-klein-4B (CPU), stil `engine/scenes.py` içinde: film noir, düşük anahtar ışık, koyu turkuaz gölge + tek sıcak amber ışık, grenli. Prompt İngilizce, 1-2 cümle, somut: yer, nesne, ışık. `sis` 0-0.5, `sicak:true` mum/lamba sahnelerinde. `yer` sol üst etiket.

## Ses
Gemini TTS, ses `assets/voice/gemini_ses` (Charon). Tek istekte bölümün tamamı okunur; noktalama gerilim ritmini verir (kısa cümle, nokta, duraklama).

---

## 16 Aralık: KEŞFET kuralları (ZORUNLU; instagram-agent-skill ve viral-hooks repolarından, MIT)

Kaynaklar: github.com/Jakeschincariol/instagram-agent-skill (ig-reel, ig-caption, ig-viral, ig-audit), github.com/artemnovitckii/content-skills
(viral-hooks), github.com/rediumvex/viral-hooks-skill. Kalıpları KENDİ cümlelerimizle Türkçeye uyarla; başka kanalın metnini kopyalama.

**1. Kanca (ilk 2 sn):** Her bölüm için önce 3 FARKLI kalıpta kanca yaz (tezat, merak boşluğu, iddialı/ters köşe, ortak dert,
"kimse söylemez", sayı/somut ayrıntı...), en güçlüsünü seç. Seçmeden önce üç "kanca katili"ne bak:
- GECİKME: konu ilk 2 saniyede gelmiyor (selam, "bugün size...", tarih/yer ile başlamak). Konudan önceki her kelimeyi sil.
- KARMAŞA: iki kez okunması gereken cümle. En çok 8-10 kelime, tek fikir, etken çatı, basit kelime.
- ALAKASIZLIK: izleyici kendini göremiyor. "Ben/o" yerine mümkünse "sen"; izleyicinin zaten yaşadığı bir duyguya dokun.

**2. Döngü (son cümle):** Son cümle ya da son kart, kancadaki bir kelimeyi/imgeyi tekrar etsin; video baştan başladığında kanca
cevap gibi otursun (tekrar izlenme sinyali). Örn. kanca "Sana taş attılar." → son "Sana atılan taşlarla kaleni ör."

**3. Açıklama (caption):** Video zaten kancayı taşıyor; açıklama ikinci bir kanca değil.
- İlk satır (akışta "...devamı"ndan önce görünen ~125 karakter): kısa merak cümlesi ya da TEK çağrı. Selam, etiket ya da emoji ile başlama.
- 1-2 kısa cümle içinde insanların Instagram aramasında yazacağı 2-3 ifade doğal cümle olarak geçsin (Instagram araması açıklama
  metnini okur; etiketten daha değerli). Örn. "kısa ibretlik hikâye", "Nasreddin Hoca fıkrası", "çözülmemiş gizem", "motivasyon sözleri".
- TEK çağrı (gönder / kaydet / takip et; ikisi birden değil). Link yok.
- Etiket en çok 5, KONU etiketi. #keşfet #viral #fyp #foryou #explore #explorepage #reels gibi genel etiketler YASAK (robot bunları
  zaten siler): Instagram'ın kendisi etiketlerin erişimi artırmadığını, yalnızca konu etiketi olduğunu söylüyor.

**4. Kontrol:** Yazdıktan sonra kendine sor: (a) 1,5 sn'de durur muydum? (b) kanca tek okumada anlaşılıyor mu? (c) son cümle kancaya
bağlanıyor mu? (d) açıklamada aranacak ifadeler var mı, tek çağrı mı? Biri "hayır" ise düzelt.
