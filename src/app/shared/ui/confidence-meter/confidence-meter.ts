import { Component, computed, input } from '@angular/core';

const SEGMENTS = Array.from({ length: 10 }, (_, index) => index);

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
      [attr.data-level]="level()"
    >
      <span class="leds" aria-hidden="true">
        @for (i of segments; track i) {
          <span class="led" [class.on]="i < lit()"></span>
        }
      </span>
      <span class="value">{{ percent() }}%</span>
    </div>
  `,
  styles: `
    .meter {
      --led-color: var(--danger);
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      font-family: var(--font-display);
      font-size: 0.75rem;
      font-weight: 600;
    }
    .meter[data-level='high'] { --led-color: var(--ok); }
    .meter[data-level='medium'] { --led-color: var(--warn); }
    .leds { display: inline-flex; gap: 2px; }
    .led {
      width: 4px;
      height: 12px;
      background: var(--edge);
      transform: skewX(-18deg);
      transition: background 200ms ease, box-shadow 200ms ease;
    }
    .led.on {
      background: var(--led-color);
      box-shadow: 0 0 6px -1px var(--led-color);
    }
    .value { min-width: 2.4rem; color: var(--led-color); }
  `,
})
export class ConfidenceMeter {
  /** Valor entre 0 y 1 (así lo devuelve la API). */
  readonly value = input.required<number>();

  protected readonly segments = SEGMENTS;
  protected readonly percent = computed(() => Math.round(Math.min(Math.max(this.value(), 0), 1) * 100));
  protected readonly lit = computed(() => Math.round(this.percent() / 10));
  protected readonly level = computed(() => {
    const p = this.percent();
    return p >= 80 ? 'high' : p >= 50 ? 'medium' : 'low';
  });
}
