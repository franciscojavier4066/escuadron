#!/usr/bin/env bash
# Publica lo último de GitHub. Lo corre escuadron-actualizar.timer cada 2 minutos.
# La versión nueva solo entra si pasa las pruebas y no hay nadie en una sala; si no arranca, vuelve la anterior.
set -euo pipefail
REPO=${REPO:-https://github.com/franciscojavier4066/escuadron.git}
RAMAS=${RAMAS:-develop}
BASE=${BASE:-/opt/escuadron}
SALUD=${SALUD:-http://127.0.0.1:8080}
CODIGO=$BASE/codigo

como() { runuser -u escuadron -- env HOME=/var/lib/escuadron "$@"; }
responde() {
  for _ in $(seq 20); do
    curl -fsS --max-time 2 "$SALUD/health" >/dev/null 2>&1 && return 0
    sleep 1
  done
  return 1
}

[ -d "$CODIGO/.git" ] || como git clone --quiet --no-checkout "$REPO" "$CODIGO"
cd "$CODIGO"
como git fetch --quiet --prune origin

# La primera rama de la lista que ya trae estos archivos.
NUEVA=''
for r in $RAMAS; do
  if como git cat-file -e "origin/$r:server/aws/actualizar.sh" 2>/dev/null; then
    NUEVA=$(como git rev-parse "origin/$r")
    break
  fi
done
[ -n "$NUEVA" ] || { echo "Ninguna rama lista: $RAMAS"; exit 0; }

ACTUAL=$(basename "$(readlink -f "$BASE/actual" 2>/dev/null || echo ninguna)")
[ "$NUEVA" = "$ACTUAL" ] && exit 0
[ "$NUEVA" = "$(cat "$BASE/rechazada" 2>/dev/null || true)" ] && exit 0

DESTINO=$BASE/versiones/$NUEVA
if [ ! -f "$DESTINO/.lista" ]; then
  echo "Preparando $NUEVA"
  rm -rf "$DESTINO"
  como mkdir -p "$DESTINO"
  como git archive "$NUEVA" | como tar -x -C "$DESTINO"
  if ! como bash -c 'cd "$1" && npm ci --no-audit --no-fund && npm run check && npm test && npm run build && touch .lista' _ "$DESTINO"; then
    echo "No pasó las pruebas: $NUEVA"
    echo "$NUEVA" > "$BASE/rechazada"
    rm -rf "$DESTINO"
    exit 1
  fi
fi

JUGANDO=$(curl -fsS --max-time 3 "$SALUD/jugando" 2>/dev/null || echo 0)
if [ "$JUGANDO" != 0 ]; then
  echo "Hay $JUGANDO jugando; se publica cuando terminen"
  exit 0
fi

ln -sfn "$DESTINO" "$BASE/actual.nuevo"
mv -T "$BASE/actual.nuevo" "$BASE/actual"
systemctl restart escuadron.service
if responde; then
  echo "Publicada $NUEVA"
else
  echo "$NUEVA no arrancó; vuelve $ACTUAL"
  echo "$NUEVA" > "$BASE/rechazada"
  if [ -d "$BASE/versiones/$ACTUAL" ]; then
    ln -sfn "$BASE/versiones/$ACTUAL" "$BASE/actual.nuevo"
    mv -T "$BASE/actual.nuevo" "$BASE/actual"
    systemctl restart escuadron.service
  fi
  exit 1
fi

# Se guardan la versión actual y la anterior.
for v in "$BASE"/versiones/*; do
  case $(basename "$v") in "$NUEVA" | "$ACTUAL") ;; *) rm -rf "$v" ;; esac
done
