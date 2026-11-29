import { Component, computed, inject } from '@angular/core';
import { MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatTooltip } from '@angular/material/tooltip';
import { ThemeStore } from '../../../core/theme/theme-store';

@Component({
  selector: 'app-theme-toggle',
  imports: [MatIconButton, MatIcon, MatTooltip],
  template: `
    <button
      mat-icon-button
      type="button"
      class="toggle"
      [matTooltip]="label()"
      [attr.aria-label]="label()"
      (click)="theme.toggle()"
    >
      <mat-icon aria-hidden="true">{{ theme.mode() === 'dark' ? 'light_mode' : 'dark_mode' }}</mat-icon>
    </button>
  `,
  styles: `
    .toggle { color: var(--mat-sys-primary); }
    .toggle:hover { filter: drop-shadow(0 0 6px var(--neon-glow)); }
  `,
})
export class ThemeToggle {
  protected readonly theme = inject(ThemeStore);
  protected readonly label = computed(() =>
    this.theme.mode() === 'dark' ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro',
  );
}
