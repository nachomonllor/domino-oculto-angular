import { ChangeDetectionStrategy, Component, ElementRef, HostListener, computed, inject } from '@angular/core';
import { Casilla } from '../domino-oculto.models';
import { DominoOcultoService, mismaCasilla, sonVecinas } from '../domino-oculto.service';
import { PuntosComponent } from '../puntos/puntos.component';

@Component({
  selector: 'app-domino-tablero',
  standalone: true,
  imports: [PuntosComponent],
  templateUrl: './tablero.component.html',
  styleUrl: './tablero.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TableroComponent {
  private readonly juego = inject(DominoOcultoService);
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;

  /** Casilla donde empezó el arrastre. */
  private arrastre: Casilla | null = null;

  readonly filas = computed(() => this.juego.nivel().n + 1);
  readonly columnas = computed(() => this.juego.nivel().n + 2);

  readonly casillas = computed(() => {
    const sel = this.juego.seleccion();
    return this.juego.nivel().g.flatMap((fila, f) =>
      fila.map((valor, c) => ({
        f, c, valor,
        cubierta: !!this.juego.fichaEn([f, c]),
        seleccionada: !!sel && mismaCasilla(sel, [f, c]),
      })),
    );
  });

  readonly fichas = computed(() => {
    const cuenta = this.juego.conteoPares();
    return this.juego.fichas().map((ficha) => {
      // La primera mitad es la de arriba o la de la izquierda
      const enOrden = ficha.a[0] < ficha.b[0] || ficha.a[1] < ficha.b[1];
      const [p, q] = enOrden ? [ficha.a, ficha.b] : [ficha.b, ficha.a];
      return {
        fila: p[0],
        columna: p[1],
        vertical: p[1] === q[1],
        valores: [this.juego.valor(p), this.juego.valor(q)],
        repetida: cuenta[this.juego.parDe(ficha)] > 1,
      };
    });
  });

  @HostListener('pointerdown', ['$event'])
  alApoyar(ev: PointerEvent): void {
    const p = this.casillaDe(ev);
    if (!p) return;
    ev.preventDefault();

    const ficha = this.juego.fichaEn(p);
    if (ficha) {
      this.juego.sacar(ficha);
      return;
    }
    const sel = this.juego.seleccion();
    if (sel && sonVecinas(sel, p)) {
      this.juego.colocar(sel, p);
      return;
    }
    this.arrastre = sel && mismaCasilla(sel, p) ? null : p;
    this.juego.seleccion.set(this.arrastre);
  }

  @HostListener('pointermove', ['$event'])
  alMover(ev: PointerEvent): void {
    if (!this.arrastre) return;
    const p = this.casillaDe(ev);
    if (!p || !sonVecinas(this.arrastre, p) || this.juego.fichaEn(p)) return;
    this.juego.colocar(this.arrastre, p);
    this.arrastre = null;
  }

  @HostListener('window:pointerup')
  @HostListener('window:pointercancel')
  alSoltar(): void {
    this.arrastre = null;
  }

  /** En pantallas táctiles ev.target queda fijo al arrastrar, por eso se busca por coordenadas. */
  private casillaDe(ev: PointerEvent): Casilla | null {
    const el = document.elementFromPoint(ev.clientX, ev.clientY)?.closest<HTMLElement>('.celda');
    return el && this.host.contains(el) ? [Number(el.dataset['f']), Number(el.dataset['c'])] : null;
  }
}
