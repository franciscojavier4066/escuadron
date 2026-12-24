# Publicar Escuadrón 5 en AWS

El juego necesita un servidor que esté siempre encendido, porque las salas en línea usan WebSocket. Una página estática sola (S3 o una carpeta del sitio) muestra el juego, pero no permite jugar juntos.

## Opción recomendada para develop: EC2 o Lightsail con Docker

1. Crea una instancia pequeña (por ejemplo Lightsail de 5 USD/mes o EC2 t4g.micro) con Ubuntu.
2. Abre los puertos 80 y 443.
3. Instala Docker y Git, y luego:

```bash
git clone -b develop https://github.com/franciscojavier4066/escuadron.git
cd escuadron
docker build -t escuadron5 .
docker run -d --restart unless-stopped -p 8080:8080 --name escuadron5 escuadron5
```

4. Pon delante un proxy con HTTPS (Caddy es el más sencillo). Ejemplo de `/etc/caddy/Caddyfile` para un subdominio:

```
escuadron-dev.digitalconquest.agency {
    reverse_proxy localhost:8080
}
```

Caddy saca el certificado solo y deja pasar el WebSocket (`/ws`) sin configuración extra.

5. En el DNS del dominio, crea un registro A de `escuadron-dev` apuntando a la IP de la instancia.

Para actualizar después de cada cambio en `develop`:

```bash
cd escuadron && git pull && docker build -t escuadron5 . && docker rm -f escuadron5 && docker run -d --restart unless-stopped -p 8080:8080 --name escuadron5 escuadron5
```

## Si quieres el juego dentro de un sitio que ya tienes

Corre `npm ci && npm run build` y sube lo que queda en `dist/web/` a una carpeta del sitio (por ejemplo `/escuadron/`) y dejar el servidor corriendo en otra parte. En ese caso agrega esta línea dentro del `<head>` de `index.html`, con la dirección real del servidor:

```html
<meta name="e5-server" content="wss://escuadron-dev.digitalconquest.agency/ws">
```

## Comprobar que funciona

- `https://TU-DOMINIO/health` debe responder `ok`.
- Abre el juego en dos navegadores. Arriba debe decir «Sala pública conectada». Crea una sala en uno y únete con el código en el otro.
