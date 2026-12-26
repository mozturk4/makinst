# İstanbul Makinisti

İstanbul'un gerçek metro, Marmaray, tramvay ve metrobüs hatlarında geçen, tarayıcıda çalışan birinci şahıs 3D makinist simülasyonu.

## Oynanış

1. Haritadan taşıt türünü, hattı, yönü, saati ve havayı seç.
2. İlk duraktaki perondan makinist odasına yürü, göreve giriş yap ve kabine bin.
3. Aküyü ve cer gücünü aç, farları yak, fren testini yap, kapıları açıp yolcuları al.
4. Hız sınırına ve sinyallere uyarak sür, durma noktasında dur, doğru taraftaki kapıları aç.
5. Son durakta karşı yöne dön ya da mesaiyi imzalayıp raporunu gör.

| İşlem | Klavye |
| --- | --- |
| Yürü | WASD, koşmak için Shift |
| Bin, göreve gir, kabinden çık | F |
| Kol ileri / geri, boş, acil fren | W / S, X, B |
| Sol / sağ kapı | Q / E |
| Anons, korna | N, K |
| Far, silecek | L, R |
| Otomatik sürüş, zaman hızı, yön | T, H, G |
| Kamera, harita, uyanıklık, duraklat | C, M, Boşluk, P |

Telefonda ekrandaki kol ve düğmeler kullanılır. Yatay tutmak daha rahattır.

## Çalıştırma

Derleme adımı yoktur; dosyaları bir web sunucusundan açmak yeterlidir.

```sh
python3 -m http.server 8000
# http://localhost:8000
```

## Kapsam (26 Aralık 2026)

- Metro: M1A, M1B, M2, M2 Seyrantepe, M3, M4, M5, M6, M7, M8, M9, M11, M12
- Marmaray: Halkalı – Gebze
- Tramvay: T1, T2, T3, T4, T5, T6 (Sirkeci – Kazlıçeşme)
- Metrobüs: Beylikdüzü – Söğütlüçeşme
- Füniküler hatları yalnızca haritada görünür. Yolcuya açılmamış istasyonlar (M12 Atakent ve SBÜ Hastanesi gibi) yoktur.

Hat güzergâhları, durak adları ve konumları gerçektir. İstasyon içleri, çevre binalar, peron yönleri, araç dizileri, hız sınırları, sinyaller, tünel giriş noktaları ve tarife temsilidir; arazi düz kabul edilir.

## Kod

| Dosya | Görev |
| --- | --- |
| `js/hat.js` | Hat ekseni, kurp, hız sınırı, tarife, kıyı maskesi |
| `js/dunya.js`, `js/durak.js` | Tünel, yüzey, köprü, anıt ve istasyon üretimi |
| `js/arac.js` | Araç, kapılar, kabin ve ekranlar |
| `js/yolcu.js`, `js/ses.js` | Yolcular ve sentezlenmiş sesler |
| `js/harita.js`, `js/main.js` | Ağ haritası, fizik, görev akışı, arayüz |
| `araclar/veri_uret.py` | `veri/ag.json` dosyasını kaynak veriden üretir |

## Veri ve lisans

`veri/ag.json`, © OpenStreetMap katkıcıları verisinden türetilmiştir ve [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) ile sunulur. Geometri ve durak noktaları [Metro-Istanbul-General-City-Map](https://github.com/Hero4mohamed/Metro-Istanbul-General-City-Map) ve [istanbul-metro-wallboard](https://github.com/ulucaydin/istanbul-metro-wallboard) depolarındaki OSM türevlerinden alınmıştır. `vendor/` içindeki three.js MIT lisanslıdır.

Bağımsız bir hayran projesidir; Metro İstanbul, TCDD Taşımacılık ve İETT ile bağlantısı yoktur.
