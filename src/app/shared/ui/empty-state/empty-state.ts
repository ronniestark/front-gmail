import { Component, input } from '@angular/core';
import { MatIcon } from '@angular/material/icon';

@Component({
  selector: 'app-empty-state',
  imports: [MatIcon],
  template: `
    <section class="empty surface-card">
      <mat-icon aria-hidden="true">{{ icon() }}</mat-icon>
      <h2>{{ heading() }}</h2>
      @if (message()) {
        <p class="muted">{{ message() }}</p>
      }
      <ng-content />
    </section>
  `,
  styles: `
    .empty { display: grid; justify-items: center; gap: 0.5rem; text-align: center; padding: 2.5rem 1.5rem; }
    mat-icon { font-size: 48px; width: 48px; height: 48px; color: var(--mat-sys-primary); }
    h2 { font: var(--mat-sys-title-large); }
    p { margin: 0 0 0.5rem; max-width: 42ch; }
  `,
})
export class EmptyState {
  readonly icon = input('inbox');
  readonly heading = input.required<string>();
  readonly message = input<string>();
}