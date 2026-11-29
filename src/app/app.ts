import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ThemeStore } from './core/theme/theme-store';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  template: '<router-outlet />',
})
export class App {
  // Instanciar el servicio aplica el tema guardado en todas las pantallas, incluido el login.
  private readonly theme = inject(ThemeStore);
}