import { TestBed } from '@angular/core/testing';
import { Ficha, Nivel } from './domino-oculto.models';
import { NIVELES } from './domino-oculto.niveles';
import { DominoOcultoService, clavePar } from './domino-oculto.service';

/** Busca todas las soluciones (corta en 2, alcanza para saber si es única). */
function soluciones({ n, g }: Nivel): Ficha[][] {
  const filas = n + 1, cols = n + 2;
  const casillas = g.flatMap((fila, f) => fila.map((_, c) => [f, c] as const));
  const libre = new Set(casillas.map(([f, c]) => f * cols + c));
  const usados = new Set<string>();
  const actual: Ficha[] = [], res: Ficha[][] = [];

  const opciones = (f: number, c: number) =>
    ([[f + 1, c], [f - 1, c], [f, c + 1], [f, c - 1]] as const).filter(([y, x]) =>
      y >= 0 && x >= 0 && y < filas && x < cols && libre.has(y * cols + x) && !usados.has(clavePar(g[f][c], g[y][x])));

  const probar = (): void => {
    if (!libre.size) { res.push([...actual]); return; }
    // Siempre la casilla con menos opciones
    let mejor = null as { f: number; c: number; ops: ReturnType<typeof opciones> } | null;
    for (const k of libre) {
      const f = Math.floor(k / cols), c = k % cols, ops = opciones(f, c);
      if (!mejor || ops.length < mejor.ops.length) mejor = { f, c, ops };
    }
    const { f, c, ops } = mejor!;
    for (const [y, x] of ops) {
      const par = clavePar(g[f][c], g[y][x]);
      libre.delete(f * cols + c); libre.delete(y * cols + x); usados.add(par);
      actual.push({ a: [f, c], b: [y, x] });
      probar();
      actual.pop();
      libre.add(f * cols + c); libre.add(y * cols + x); usados.delete(par);
      if (res.length > 1) return;
    }
  };
  probar();
  return res;
}

describe('DominoOcultoService', () => {
  let juego: DominoOcultoService;
  const crear = () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: [DominoOcultoService] });
    return TestBed.inject(DominoOcultoService);
  };

  beforeEach(() => {
    localStorage.clear();
    juego = crear();
  });

  it('todos los niveles tienen solución única', () => {
    NIVELES.forEach((nivel, i) => expect(soluciones(nivel).length).withContext(`nivel ${i + 1}`).toBe(1));
  });

  it('completar todo con el mínimo de movimientos da 1000 puntos', () => {
    NIVELES.forEach((nivel, i) => {
      expect(juego.indiceNivel()).toBe(i);
      for (const { a, b } of soluciones(nivel)[0]) juego.colocar(a, b);
      expect(juego.victoria()).not.toBeNull();
      if (i < NIVELES.length - 1) juego.siguiente();
    });
    expect(juego.puntajeFinal()).toBe(1000);
  });

  it('no coloca fichas sobre casillas ocupadas ni separadas', () => {
    juego.colocar([0, 0], [0, 2]);
    expect(juego.fichas().length).toBe(0);
    juego.colocar([0, 0], [0, 1]);
    juego.colocar([0, 1], [0, 2]);
    expect(juego.fichas().length).toBe(1);
  });

  it('no deja saltar a un nivel bloqueado', () => {
    juego.irANivel(3);
    expect(juego.indiceNivel()).toBe(0);
  });

  it('recupera la partida guardada', () => {
    juego.colocar([0, 0], [0, 1]);
    expect(crear().fichas()).toEqual([{ a: [0, 0], b: [0, 1] }]);
  });
});
