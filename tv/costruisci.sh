#!/usr/bin/env bash
# Costruisce IndovinaTu.apk con i soli strumenti dell'SDK Android. Uso: tv/costruisci.sh [numero versione]
set -euo pipefail
cd "$(dirname "$0")"
N="${1:-1}"
SDK="${ANDROID_HOME:?ANDROID_HOME non impostata}"
BT="$(ls -d "$SDK"/build-tools/* | grep -E '/[0-9.]+$' | sort -V | tail -1)"
JAR="$(ls -d "$SDK"/platforms/android-*/ | grep -E 'android-[0-9.]+/$' | sort -V | tail -1)android.jar"
echo "Build tools: $BT"; echo "Piattaforma: $JAR"
rm -rf out; mkdir -p out/classi out/dex out/assets
cp -r ../web/. out/assets/
rm -f out/assets/sw.js out/assets/manifest.webmanifest
# dentro l'app il service worker non serve
sed -i '/serviceWorker/d; /rel="manifest"/d' out/assets/index.html
"$BT/aapt2" compile --dir res -o out/res.zip
"$BT/aapt2" link -o out/base.apk -I "$JAR" --manifest AndroidManifest.xml -A out/assets \
  --min-sdk-version 23 --target-sdk-version 34 --version-code "$N" --version-name "1.$N" out/res.zip
javac -encoding UTF-8 -source 8 -target 8 -Xlint:-options -classpath "$JAR" -d out/classi $(find src -name '*.java')
"$BT/d8" --release --min-api 23 --lib "$JAR" --output out/dex $(find out/classi -name '*.class')
(cd out/dex && zip -q ../base.apk classes.dex)
"$BT/zipalign" -f 4 out/base.apk out/allineato.apk
"$BT/apksigner" sign --ks firma.jks --ks-pass pass:indovinatu --out out/IndovinaTu.apk out/allineato.apk
"$BT/apksigner" verify --verbose out/IndovinaTu.apk
"$BT/aapt2" dump badging out/IndovinaTu.apk | grep -E "^package|launchable"
