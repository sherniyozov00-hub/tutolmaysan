#!/bin/bash
# Sinov APK yig'ish: bash android/yig.sh  (Ubuntu: apt install aapt dalvik-exchange zipalign apksigner libandroid-23-java default-jdk-headless)
# Kalit (sinov.jks) repoga qo'yilmaydi: yo'q bo'lsa yangisi yaratiladi. Do'konga chiqarish uchun o'z kalitingiz kerak bo'ladi.
set -e; cd "$(dirname "$0")"; J=/usr/lib/android-sdk/platforms/android-23/android.jar; K=${KALIT:-$PWD/sinov.jks}; P=${PAROL:-sinovkalit}
python3 ../paket.py >/dev/null; rm -rf b; mkdir -p b/obj b/gen b/assets/w; cp -r ../dist/. b/assets/w/; cp -r shrift b/assets/w/
python3 - <<'P'
p='b/assets/w/index.html';h=open(p).read();L='<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Rubik:wght@500;700;900&display=swap">';assert L in h
R={'latin':'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD','latin-ext':'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+1E00-1E9F,U+1EF2-1EFF'}
open(p,'w').write(h.replace(L,'<style>'+''.join(f"@font-face{{font-family:Rubik;font-weight:{w};font-display:swap;src:url(shrift/rubik-{s}-{w}-normal.woff2) format('woff2');unicode-range:{r}}}" for w in(500,700,900) for s,r in R.items())+'</style>'))
P
aapt package -f -m -M AndroidManifest.xml -S res -A b/assets -I $J -J b/gen --min-sdk-version 24 --target-sdk-version 34 -0 arsc -F b/x.apk
javac -nowarn --release 8 -cp $J -d b/obj $(find stub src b/gen -name "*.java") 2>&1 | grep -v "^warning\|^Note\|1 warning\|Picked up" || true; rm -rf b/obj/android
(cd b/obj && dalvik-exchange --dex --min-sdk-version=24 --output=../classes.dex .); (cd b && aapt add x.apk classes.dex >/dev/null)
[ -f "$K" ] || keytool -genkeypair -keystore "$K" -storepass "$P" -alias sinov -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Tutolmaysan sinov, C=UZ"
zipalign -f -p 4 b/x.apk b/y.apk; apksigner sign --ks "$K" --ks-pass "pass:$P" --min-sdk-version 24 --out Tutolmaysan-sinov.apk b/y.apk; rm -rf b *.idsig; ls -la Tutolmaysan-sinov.apk
