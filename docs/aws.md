# Servidor de Escuadrón 5 en AWS

Las salas pasan por un servidor pequeño siempre encendido (WebSocket). Así entra cualquiera desde su casa, aunque su módem no permita conexiones directas entre jugadores.

El enlace para jugar sigue siendo el de GitHub Pages: la página usa la dirección `E5_SERVIDOR` de `.github/workflows/pages.yml`. Sin ella, los jugadores se conectan entre sí con PeerJS, lo que falla entre algunas redes.

Servidor actual: instancia `escuadron5` en Lightsail (Virginia), https://100-61-95-2.sslip.io

## Crear el servidor (Lightsail)

1. Lightsail → **Create instance** → Virginia, Linux, **OS Only: Ubuntu 24.04**, plan de 5 USD al mes con IPv4.
2. En **Add launch script** pega:

```bash
#!/bin/bash
apt-get update && apt-get install -y git
git clone --depth 1 -b develop https://github.com/franciscojavier4066/escuadron.git /root/escuadron
bash /root/escuadron/server/aws/instalar.sh
```

3. En **Networking** abre el puerto **HTTPS 443** (el 80 ya viene abierto). En unos 3 minutos, `https://IP-CON-GUIONES.sslip.io/health` debe responder `ok` (por ejemplo `https://3-80-1-2.sslip.io/health`).
4. Ahí mismo crea una **IP estática** y agrégala a la instancia, para que la dirección no cambie. El servidor toma el nombre nuevo en unos 2 minutos.
5. Pon `wss://IP-CON-GUIONES.sslip.io/ws` en `E5_SERVIDOR`, dentro de `.github/workflows/pages.yml`.

## Publicación automática

El servidor busca cambios en `develop` cada 2 minutos (`escuadron-actualizar.timer`). No hay claves de AWS en GitHub: es el servidor quien baja el código público.

- Una versión nueva solo entra si pasa `npm run check`, `npm test` y `npm run build`.
- Espera a que no haya nadie en una sala privada, para no cortar partidas.
- Si no arranca, vuelve la anterior.

La página de GitHub se publica por su lado con cada cambio en `develop`.

## Protecciones

Un mensaje o una dirección mal hechos se ignoran: no tumban el servidor. Los topes están en `server/limites.js`:

| Tope | Valor |
|---|---|
| Conexiones en total | 300 |
| Conexiones a la vez desde una misma casa | 20 |
| Conexiones nuevas por minuto desde una misma casa | 60 |
| Personas por sala (5 juegan, el resto es margen para reconectarse) | 10 |
| Mensajes por segundo de cada jugador (el juego manda 30) | 60 |

`/jugando` solo responde dentro del servidor. En el firewall de Lightsail, la regla SSH puede dejarse solo para «Lightsail browser SSH»: el botón **Connect using SSH** sigue funcionando.

## Revisar o arreglar

En Lightsail, botón **Connect using SSH**:

```bash
systemctl status escuadron caddy
journalctl -u escuadron-actualizar -n 50
sudo systemctl start escuadron-actualizar   # publicar ya
```

Para dejar de pagar: borra la instancia **y** la IP estática (una IP sin instancia sí cobra), y quita `E5_SERVIDOR` de `pages.yml`.
