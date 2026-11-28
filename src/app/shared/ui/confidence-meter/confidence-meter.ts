import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-confidence-meter',
  template: `
    <div
      class="meter"
      role="meter"
      aria-valuemin="0"
      aria-valuemax="100"
      [attr.aria-valuenow]="percent()"
      [attr.aria-label]="'Confianza ' + percent() + '%'"
    >
      <span class="track"><span class="fill" [attr.data-level]="level()" [style.width.%]="percent()"></span></span>
      <span class="value">{{ percent() }}%</span>
    </div>
  `,
  styles: `
    .meter { display: inline-flex; align-items: center; gap: 0.5rem; font-size: 0.75rem; }
    .track { width: 64px; height: 6px; border-radius: 3px; background: var(--mat-sys-surface-container-highest); overflow: hidden; }
    .fill { display: block; height: 100%; border-radius: 3px; transition: width 300ms ease; }
    .fill[data-level='high'] { background: #2e7d32; }
    .fill[data-level='medium'] { background: #f9a825; }
    .fill[data-level='low'] { background: #c62828; }
    .value { min-width: 2.5rem; color: var(--mat-sys-on-surface-variant); }
  `,
})
export class ConfidenceMeter {
  /** Valor entre 0 y 1 (así lo devuelve la API). */
  readonly value = input.required<number>();

  protected readonly percent = computed(() => Math.round(Math.min(Math.max(this.value(), 0), 1) * 100));
  protected readonly level = computed(() => {
    const p = this.percent();
    return p >= 80 ? 'high' : p >= 50 ? 'medium' : 'low';
  });
}