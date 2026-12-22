# Amigo Secreto 🎁

Sorteo de amigo secreto con un link de un solo uso para cada persona.

**Demo:** https://vicmmoram.github.io/amigo-secreto/

## Cómo se usa

1. En **Configuración** escribe los participantes, uno por línea.
2. Si alguien ya compró regalo, agrega su pareja para que se mantenga.
3. Sortea y envía a cada persona su link.

## Límites

No hay servidor:

- La configuración y el sorteo se guardan solo en el navegador de quien organiza.
- "Un solo uso" aplica por navegador; en otro dispositivo el link se puede volver a abrir.
- El link va codificado, no cifrado: quien lo tenga puede saber la pareja.

## Desarrollo

Requiere Node 20.19 o superior.

```sh
npm install
npm run dev      # servidor local
npm test         # pruebas del sorteo
npm run deploy   # prueba, compila y publica en GitHub Pages
```

## Estructura

| Archivo | Contenido |
| --- | --- |
| `src/sorteo.js` | Lógica del sorteo y de los links |
| `src/main.jsx` | Pantallas |
| `src/Navidad.jsx` | Luces, acebo y nieve |
| `src/estilos.css` | Estilos |
| `scripts/deploy.js` | Publicación en la rama `gh-pages` |
