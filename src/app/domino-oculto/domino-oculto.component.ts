import {
  ChangeDetectionStrategy, Component, ElementRef, Injector,
  afterNextRender, computed, effect, inject, output, viewChild,
} from '@angular/core';
import { NIVELES } from './domino-oculto.niveles';
import { DominoOcultoService, clavePar } from './domino-oculto.service';
import { TableroComponent } from './tablero/tablero.component';

@Component({
  selector: 'app-domino-oculto',
  standalone: true,
  imports: [TableroComponent],
  providers: [DominoOcultoService],
  templateUrl: './domino-oculto.component.html',
  styleUrl: './domino-oculto.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DominoOcultoComponent {
  readonly juego = inject(DominoOcultoService);
  private readonly injector = inject(Injector);

  /** Emite el puntaje final (0 a 1000) al completar el último nivel. */
  readonly resultado = output<number>();

  private readonly botonCartel = viewChild<ElementRef<HTMLButtonElement>>('botonCartel');

  readonly niveles = NIVELES.map((_, i) => i);

  /** Triángulo de pares de 0 a n; null son los huecos de la grilla. */
  readonly pares = computed(() => {
    const { n } = this.juego.nivel();
    const cuenta = this.juego.conteoPares();
    const numeros = Array.from({ length: n + 1 }, (_, i) => i);
    return numeros.flatMap((a) =>
      numeros.map((b) => (b < a ? null : { texto: `${a}·${b}`, veces: cuenta[clavePar(a, b)] ?? 0 })),
    );
  });

  constructor() {
    effect(() => {
      const puntaje = this.juego.puntajeFinal();
      if (puntaje !== null) this.resultado.emit(puntaje);
    });
    effect(() => {
      if (!this.juego.victoria()) return;
      afterNextRender(() => this.botonCartel()?.nativeElement.focus(), { injector: this.injector });
    });
  }
}
