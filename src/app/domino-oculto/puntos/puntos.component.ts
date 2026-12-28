import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/** Posiciones de los puntos en una grilla de 3x3, como [x, y]. */
const PUNTOS: [number, number][][] = [
  [],
  [[1, 1]],
  [[0, 0], [2, 2]],
  [[0, 0], [1, 1], [2, 2]],
  [[0, 0], [2, 0], [0, 2], [2, 2]],
  [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]],
  [[0, 0], [0, 1], [0, 2], [2, 0], [2, 1], [2, 2]],
  [[0, 0], [0, 1], [0, 2], [1, 1], [2, 0], [2, 1], [2, 2]],
  [[0, 0], [0, 1], [0, 2], [1, 0], [1, 2], [2, 0], [2, 1], [2, 2]],
  [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2], [2, 0], [2, 1], [2, 2]],
];

/** Un número (0 a 9) dibujado como los puntos de una ficha de dominó. */
@Component({
  selector: 'app-domino-puntos',
  standalone: true,
  templateUrl: './puntos.component.html',
  styleUrl: './puntos.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PuntosComponent {
  readonly valor = input.required<number>();
  readonly circulos = computed(() => PUNTOS[this.valor()].map(([x, y]) => ({ x: 20 + x * 30, y: 20 + y * 30 })));
}
