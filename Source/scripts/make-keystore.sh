#!/usr/bin/env bash
# Creates a NEW dedicated release keystore for KomakYar (JKS, RSA 4096, 30+ years).
# Usage: scripts/make-keystore.sh <output-dir>
# Writes <output-dir>/komakyar-release.jks and <output-dir>/keystore.properties (passwords: random).
# NEVER commit these files. NEVER reuse another app's key or the Android debug key.
set -euo pipefail
OUT="${1:?usage: make-keystore.sh <output-dir>}"
mkdir -p "$OUT"
JKS="$OUT/komakyar-release.jks"
[ -e "$JKS" ] && { echo "refusing to overwrite existing $JKS" >&2; exit 1; }
ALIAS="komakyar"
STORE_PW="$(openssl rand -base64 36 | tr -dc 'A-Za-z0-9' | head -c 28)"
KEY_PW="$STORE_PW"   # PKCS12-style single password keeps things simple and avoids mismatch mistakes
export KY_STORE_PW="$STORE_PW" KY_KEY_PW="$KEY_PW"
keytool -genkeypair -v -keystore "$JKS" -storetype JKS -alias "$ALIAS" \
  -keyalg RSA -keysize 4096 -validity 11000 \
  -dname "CN=Hamid Yarali, OU=KomakYar, O=Hamid Yarali" \
  -storepass:env KY_STORE_PW -keypass:env KY_KEY_PW >/dev/null 2>&1
umask 077
cat > "$OUT/keystore.properties" <<PROPS
storeFile=komakyar-release.jks
keyAlias=$ALIAS
storePassword=$STORE_PW
keyPassword=$KEY_PW
PROPS
echo "keystore created: $JKS (password stored only in keystore.properties)"
