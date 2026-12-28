import { Injectable, computed, signal } from '@angular/core';
import { Casilla, Ficha, Partida, Victoria } from './domino-oculto.models';
import { NIVELES } from './domino-oculto.niveles';

const CLAVE_GUARDADO = 'domino-oculto';

export const mismaCasilla = (a: Casilla, b: Casilla): boolean => a[0] === b[0] && a[1] === b[1];

export const sonVecinas = (a: Casilla, b: Casilla): boolean =>
  Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) === 1;

/** Par sin orden: (5,2) y (2,5) dan "2-5". */
export const clavePar = (x: number, y: number): string => (x < y ? `${x}-${y}` : `${y}-${x}`);

/** Estado y reglas del juego. Los componentes solo leen señales y llaman métodos. */
@Injectable()
export class DominoOcultoService {
  private readonly partida = signal<Partida>(this.cargar());

  readonly seleccion = signal<Casilla | null>(null);
  readonly victoria = signal<Victoria | null>(null);
  /** Puntaje final, al completar el último nivel. */
  readonly puntajeFinal = signal<number | null>(null);

  readonly indiceNivel = computed(() => this.partida().nivel);
  readonly nivel = computed(() => NIVELES[this.partida().nivel]);
  readonly fichas = computed(() => this.partida().fichas);
  readonly movimientos = computed(() => this.partida().movs);
  readonly hechos = computed(() => this.partida().hechos);
  readonly totalFichas = computed(() => this.fichasDe(this.indiceNivel()));

  /** Cuántas veces aparece cada par entre las fichas colocadas. */
  readonly conteoPares = computed(() => {
    const cuenta: Record<string, number> = {};
    for (const ficha of this.fichas()) {
      const k = this.parDe(ficha);
      cuenta[k] = (cuenta[k] ?? 0) + 1;
    }
    return cuenta;
  });

  valor([f, c]: Casilla): number {
    return this.nivel().g[f][c];
  }

  parDe(ficha: Ficha): string {
    return clavePar(this.valor(ficha.a), this.valor(ficha.b));
  }

  fichaEn(p: Casilla): Ficha | undefined {
    return this.fichas().find((d) => mismaCasilla(d.a, p) || mismaCasilla(d.b, p));
  }

  colocar(a: Casilla, b: Casilla): void {
    if (this.fichaEn(a) || this.fichaEn(b) || !sonVecinas(a, b)) return;
    this.actualizar((p) => ({ fichas: [...p.fichas, { a, b }], movs: p.movs + 1 }));
    this.revisarVictoria();
  }

  sacar(ficha: Ficha): void {
    this.actualizar((p) => ({ fichas: p.fichas.filter((d) => d !== ficha) }));
  }

  deshacer(): void {
    this.actualizar((p) => ({ fichas: p.fichas.slice(0, -1) }));
  }

  estaLibre(i: number): boolean {
    return i === 0 || this.hechos().includes(i - 1) || this.hechos().includes(i);
  }

  irANivel(i: number): void {
    if (!this.estaLibre(i)) return;
    this.victoria.set(null);
    this.actualizar(() => ({ nivel: i, fichas: [], movs: 0 }));
  }

  reiniciar(): void {
    this.irANivel(this.indiceNivel());
  }

  siguiente(): void {
    this.irANivel((this.indiceNivel() + 1) % NIVELES.length);
  }

  /** Gana cuando todo está cubierto y no hay ningún par repetido. */
  private revisarVictoria(): void {
    const total = this.totalFichas();
    if (this.fichas().length !== total) return;
    if (Object.values(this.conteoPares()).some((q) => q > 1)) return;

    const i = this.indiceNivel();
    const movs = this.movimientos();
    this.actualizar((p) => {
      const puntos = NIVELES.map((_, k) => p.puntos[k] ?? null);
      puntos[i] = movs;
      return { puntos, hechos: p.hechos.includes(i) ? p.hechos : [...p.hechos, i] };
    });

    const ultimo = i === NIVELES.length - 1;
    let texto = `Lo resolviste en ${movs} movimientos (el mínimo es ${total}).`;
    if (ultimo) {
      const puntaje = this.calcularPuntaje();
      texto += ` Puntaje final: ${puntaje}.`;
      this.puntajeFinal.set(puntaje);
    }
    this.victoria.set({
      titulo: ultimo ? '¡Completaste todos los niveles!' : '¡Nivel superado!',
      texto,
      boton: ultimo ? 'Volver al nivel 1' : 'Siguiente nivel',
    });
  }

  /** 1000 si cada nivel se resolvió con el mínimo; baja en proporción a los movimientos extra. */
  private calcularPuntaje(): number {
    let minimo = 0;
    let usados = 0;
    NIVELES.forEach((_, i) => {
      const m = this.fichasDe(i);
      minimo += m;
      usados += this.partida().puntos[i] || m * 3;
    });
    return Math.round((1000 * minimo) / usados);
  }

  private fichasDe(i: number): number {
    const { n } = NIVELES[i];
    return ((n + 1) * (n + 2)) / 2;
  }

  private actualizar(cambio: (p: Partida) => Partial<Partida>): void {
    this.seleccion.set(null);
    this.puntajeFinal.set(null);
    this.partida.update((p) => ({ ...p, ...cambio(p) }));
    try {
      localStorage.setItem(CLAVE_GUARDADO, JSON.stringify(this.partida()));
    } catch {
      // Sin localStorage, la partida queda solo en memoria
    }
  }

  private cargar(): Partida {
    const nueva: Partida = { nivel: 0, fichas: [], movs: 0, hechos: [], puntos: [] };
    try {
      const guardada = JSON.parse(localStorage.getItem(CLAVE_GUARDADO) ?? 'null');
      if (guardada && Array.isArray(guardada.fichas) && NIVELES[guardada.nivel]) {
        return { ...nueva, ...guardada };
      }
    } catch {
      // Guardado ilegible: se empieza de cero
    }
    return nueva;
  }
}
