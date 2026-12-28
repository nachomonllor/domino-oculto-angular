DEPLOY: https://domino-oculto-nacho.web.app/

# Dominó Oculto

Angular 19, la misma versión que la sala de juegos.

```bash
npm install
npm start        # http://localhost:4200
npm test
npm run build    # queda en dist/domino-oculto/browser
```

## Estructura

Todo el juego está en `src/app/domino-oculto/`. Las reglas y el estado viven en `domino-oculto.service.ts`; los componentes solo dibujan.
El componente emite `(resultado)` con el puntaje (0 a 1000) al completar el último nivel.
`app.component.ts` se lo manda a la sala con `postMessage` cuando corre dentro de un iframe.

## Sumarlo a la sala

### Opción A: por iframe, como los demás juegos HTML (recomendada)

La sala ya guarda el puntaje sola. Los dos proyectos siguen separados.

1. `npm run build:sala`
2. Copiar el contenido de `dist/domino-oculto/browser` a `src/assets/juegos/domino-oculto/` de la sala. Si ya había una versión, borrar antes esa carpeta.
3. Copiar `para-la-sala/domino-oculto.svg` a `src/assets/games/`.
4. En `src/app/juegos-html/juegos-html.ts`:

```ts
{ id: 'domino-oculto', codigo: 'domino_oculto', nombre: 'Dominó Oculto', archivo: 'domino-oculto/index.html' },
```

5. En la lista `games` de `src/app/homeX/home/home.ts`:

```ts
{
  title: 'Dominó Oculto',
  route: '/jugar/domino-oculto',
  thumb: 'assets/games/domino-oculto.svg',
  category: 'Puzzles',
  description: 'La grilla esconde un juego completo de dominó: encontrá las fichas sin repetir ningún par.',
  tags: ['puzzle', 'lógica', 'dominó'],
  badge: 'Nuevo'
},
```

6. Ejecutar `para-la-sala/registrar-juego.sql` en Supabase.

### Opción B: como componente dentro de la sala

1. Copiar la carpeta `src/app/domino-oculto/` a `src/app/` de la sala.
2. Agregar la ruta en `app.routes.ts`, antes de `**`:

```ts
{ path: 'domino-oculto', loadComponent: () => import('./domino-oculto/domino-oculto.component').then(m => m.DominoOcultoComponent) },
```

3. Agregar las fuentes en `src/index.html`:

```html
<link href="https://fonts.googleapis.com/css2?family=Archivo+Black&family=Archivo:wght@400;600&display=swap" rel="stylesheet">
```

Para guardar el puntaje hay que usar `<app-domino-oculto (resultado)="...">` desde un componente de la sala que llame a `ResultsService.save('domino_oculto', puntaje)`.

### Opción C: solo un link

Se publica por separado y se enlaza. En este caso la sala no recibe el puntaje.
