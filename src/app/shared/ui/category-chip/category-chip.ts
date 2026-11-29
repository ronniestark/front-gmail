import { Component, computed, input } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { CATEGORY_META, EmailCategory } from '../../../core/models/category';

@Component({
  selector: 'app-category-chip',
  imports: [MatIcon],
  host: {
    '[style.--chip-color]': 'meta().color',
    '[attr.title]': 'meta().description',
  },
  template: `
    <mat-icon aria-hidden="true">{{ meta().icon }}</mat-icon>
    <span>{{ category() }}</span>
  `,
  styles: `
    :host {
      display: inline-flex;
      align-items: center;
      gap: 0.3rem;
      padding: 0.15rem 0.6rem 0.15rem 0.4rem;
      border: 1px solid color-mix(in srgb, var(--chip-color) 55%, transparent);
      border-radius: 2px;
      font-family: var(--font-display);
      font-size: 0.75rem;
      font-weight: 600;
      letter-spacing: 0.03em;
      line-height: 1.5;
      color: color-mix(in srgb, var(--chip-color) var(--accent-text-pct), var(--accent-text-base));
      background: color-mix(in srgb, var(--chip-color) 13%, transparent);
      box-shadow: 0 0 10px -4px var(--chip-color);
    }
    mat-icon { font-size: 15px; width: 15px; height: 15px; }
  `,
})
export class CategoryChip {
  readonly category = input.required<EmailCategory>();
  protected readonly meta = computed(() => CATEGORY_META[this.category()]);
}
