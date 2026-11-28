import { Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { RouterLink } from '@angular/router';
import { EmptyState } from '../../../shared/ui/empty-state/empty-state';

@Component({
  selector: 'app-not-found-page',
  imports: [RouterLink, MatButtonModule, EmptyState],
  template: `
    <main class="not-found">
      <app-empty-state icon="travel_explore" heading="Página no encontrada" message="La dirección que buscas no existe o se movió.">
        <a mat-flat-button routerLink="/">Volver al inicio</a>
      </app-empty-state>
    </main>
  `,
  styles: `
    .not-found { min-height: 100dvh; display: grid; place-items: center; padding: 1.5rem; }
  `,
})
export class NotFoundPage {}