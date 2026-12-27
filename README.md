# Tutolmaysan

Tashkent City markazida o'ynaladigan 3D runner. Yopiq halqa 3,4 km: park, City Mall ichi, Hilton, Kongress-xoll, Nest One, JW Marriott va Boulevard.

## Ishga tushirish

```
python3 -m http.server 8000
```

Keyin brauzerda `http://localhost:8000`. Tarqatish nusxasi: `python3 paket.py` (natija `dist/` papkasida).

## Fayllar

| Fayl | Vazifasi |
|---|---|
| `game.js` | o'yin mantig'i, tangalar, pasport, do'kon, boshqaruv |
| `daraxt.js` | daraxtlarni o'stiradi (shox, tana, barg) |
| `avto.js` | mall ichidagi showroom: mashinalar va taxtachalar |
| `eskalator.js` | ishlaydigan eskalatorlar va 2-qavat ko'prigi |
| `salon.json` | showroomga diler modelini qo'yish (pastga qarang) |
| `city.js` | haqiqiy xaritadan ko'cha, bino, daraxt va bekatlarni quradi |
| `markaz.js` | City Mall, Hilton, Nest One va boshqa markaz binolari |
| `city.json` | xarita ma'lumoti (OpenStreetMap, ODbL) |
| `tosiq.js` | yo'ldagi to'siqlar va mashinalar ro'yxati |
| `hayot.js` | oqib turgan mashinalar va yo'lovchilar |
| `world.js` | teksturalar, mashina, odam va daraxt modellari |
| `tools/` | xarita, tekstura va model tayyorlash skriptlari |

Litsenziyalar: `LITSENZIYA.txt`. Xarita: © OpenStreetMap contributors.

## Showroomga haqiqiy mashina qo'yish

Brend yoki diler bilan kelishilgan, litsenziyasi bor `.glb` modelni papkaga soling va `salon.json` ga yozing:

```json
{ "3": { "nomi": "MODEL NOMI", "yili": "2026-yil", "q": [["Motor", "..."], ["Quvvat", "..."]], "fayl": "model.glb", "uzunligi": 4.6 } }
```

Raqam - `avto.js` dagi `SALON` ro'yxatidagi joy (0 - markazdagi aylana, 1-8 - yon tomonlar). `fayl` yozilmasa, faqat taxtachadagi yozuv o'zgaradi.
