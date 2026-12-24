#!/usr/bin/env bash
# Prepara un Ubuntu 24.04 recién creado (Lightsail) para el juego. Se puede correr otra vez sin problema.
# Deja: Caddy (HTTPS), el juego como servicio y un reloj que publica solo lo nuevo de GitHub.
set -euo pipefail
export DEBIAN_FRONTEND=noninteractive
AQUI=$(cd "$(dirname "$0")" && pwd)

# 512 MB de memoria no alcanzan para construir: se agrega 1 GB de intercambio.
if [ ! -f /swapfile ]; then
  fallocate -l 1G /swapfile
  chmod 600 /swapfile
  mkswap /swapfile
  echo '/swapfile none swap sw 0 0' >> /etc/fstab
  swapon /swapfile
fi

apt-get update
apt-get install -y ca-certificates curl git gnupg unattended-upgrades
if ! command -v node >/dev/null; then
  curl -fsSL https://deb.nodesource.com/gpgkey/nodesource.gpg.key | gpg --dearmor --yes -o /usr/share/keyrings/nodesource.gpg
  echo 'deb [signed-by=/usr/share/keyrings/nodesource.gpg] https://deb.nodesource.com/node_22.x nodistro main' \
    > /etc/apt/sources.list.d/nodesource.list
  apt-get update
fi
apt-get install -y nodejs caddy

id escuadron >/dev/null 2>&1 || useradd --system --create-home --home-dir /var/lib/escuadron --shell /usr/sbin/nologin escuadron
install -d -o escuadron -g escuadron /opt/escuadron /opt/escuadron/versiones

install -m 755 "$AQUI/actualizar.sh" /usr/local/bin/escuadron-actualizar
install -m 755 "$AQUI/nombre.sh" /usr/local/bin/escuadron-nombre
install -m 644 "$AQUI"/escuadron.service "$AQUI"/escuadron-actualizar.service "$AQUI"/escuadron-actualizar.timer \
  /etc/systemd/system/
systemctl daemon-reload
systemctl enable escuadron.service caddy
systemctl enable --now escuadron-actualizar.timer
echo "Listo. La primera versión se publica en unos minutos."
