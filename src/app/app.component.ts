import { Component } from '@angular/core';
import { DominoOcultoComponent } from './domino-oculto/domino-oculto.component';

/** Tiene que coincidir con el id del catálogo JUEGOS_HTML de la sala. */
const ID_JUEGO = 'domino-oculto';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [DominoOcultoComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent {
  /** Si el juego corre dentro del iframe de la sala, le manda el puntaje para que lo guarde. */
  avisarSala(puntaje: number): void {
    if (window.parent === window) return;
    window.parent.postMessage({ tipo: 'sala-juegos:resultado', juego: ID_JUEGO, puntaje }, '*');
  }
}
