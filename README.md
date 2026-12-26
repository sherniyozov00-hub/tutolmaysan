# Tutolmaysan

Toshkentning haqiqiy ko'chalarida o'ynaladigan 3D runner. Qahramon qo'riqchidan qochadi: Tashkent City, Amir Temur xiyoboni, Navoiy ko'chasi, Chorsu va Furqat ko'chasi bo'ylab 13 km.

## Ishga tushirish

```
python3 -m http.server 8000
```

Keyin brauzerda `http://localhost:8000`. Tarqatish nusxasi: `python3 paket.py` (natija `dist/` papkasida).

## Fayllar

| Fayl | Vazifasi |
|---|---|
| `game.js` | o'yin mantig'i, tangalar, pasport, do'kon, boshqaruv |
| `city.js` | haqiqiy xaritadan ko'cha, bino, daraxt va bekatlarni quradi |
| `city.json` | xarita ma'lumoti (OpenStreetMap, ODbL) |
| `tosiq.js` | yo'ldagi to'siqlar va mashinalar ro'yxati |
| `hayot.js` | oqib turgan mashinalar va yo'lovchilar |
| `world.js` | teksturalar, mashina, odam va daraxt modellari |
| `tools/` | xarita, tekstura va model tayyorlash skriptlari |

Litsenziyalar: `LITSENZIYA.txt`. Xarita: © OpenStreetMap contributors.
