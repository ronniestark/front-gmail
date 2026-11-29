import { Component, input } from '@angular/core';
import { MatIcon } from '@angular/material/icon';

@Component({
  selector: 'app-empty-state',
  imports: [MatIcon],
  template: `
    <section class="empty surface-card">
      <span class="badge" aria-hidden="true"><mat-icon>{{ icon() }}</mat-icon></span>
      <h2>{{ heading() }}</h2>
      @if (message()) {
        <p class="muted">{{ message() }}</p>
      }
      <ng-content />
    </section>
  `,
  styles: `
    .empty { display: grid; justify-items: center; gap: 0.5rem; text-align: center; padding: 2.5rem 1.5rem; }
    .badge {
      display: grid;
      place-items: center;
      width: 64px;
      height: 64px;
      margin-bottom: 0.5rem;
      border: 1px solid color-mix(in srgb, var(--neon-1) 60%, transparent);
      color: var(--neon-1);
      background: color-mix(in srgb, var(--neon-1) 10%, transparent);
      clip-path: polygon(12px 0, 100% 0, 100% calc(100% - 12px), calc(100% - 12px) 100%, 0 100%, 0 12px);
    }
    mat-icon { font-size: 32px; width: 32px; height: 32px; filter: drop-shadow(0 0 6px var(--neon-glow)); }
    h2 { font: var(--mat-sys-title-large); }
    p { margin: 0 0 0.5rem; max-width: 42ch; }
  `,
})
export class EmptyState {
  readonly icon = input('inbox');
  readonly heading = input.required<string>();
  readonly message = input<string>();
}
