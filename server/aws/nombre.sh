#!/usr/bin/env bash
# Da nombre y HTTPS al servidor a partir de su IP pública (1-2-3-4.sslip.io), sin tocar ningún dominio.
# Corre antes de cada búsqueda de cambios, por si la IP cambió (por ejemplo, al ponerle una IP fija).
set -euo pipefail
IMDS=http://169.254.169.254/latest
CLAVE=$(curl -fsS --max-time 3 -X PUT -H 'X-aws-ec2-metadata-token-ttl-seconds: 60' "$IMDS/api/token")
IP=$(curl -fsS --max-time 3 -H "X-aws-ec2-metadata-token: $CLAVE" "$IMDS/meta-data/public-ipv4")
[[ $IP =~ ^[0-9]+(\.[0-9]+){3}$ ]] || { echo "No se pudo leer la IP pública" >&2; exit 1; }

NUEVO=$(printf '%s {\n\treverse_proxy 127.0.0.1:8080\n}' "${IP//./-}.sslip.io")
[ "$NUEVO" = "$(cat /etc/caddy/Caddyfile)" ] && exit 0
echo "$NUEVO" > /etc/caddy/Caddyfile
systemctl reload-or-restart caddy
echo "Nombre: https://${IP//./-}.sslip.io"
