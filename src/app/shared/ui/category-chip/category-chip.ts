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
      gap: 0.25rem;
      padding: 0.125rem 0.625rem 0.125rem 0.375rem;
      border-radius: 999px;
      font-size: 0.75rem;
      font-weight: 500;
      line-height: 1.5;
      color: var(--chip-color);
      background: color-mix(in srgb, var(--chip-color) 14%, transparent);
    }
    mat-icon { font-size: 16px; width: 16px; height: 16px; }
  `,
})
export class CategoryChip {
  readonly category = input.required<EmailCategory>();
  protected readonly meta = computed(() => CATEGORY_META[this.category()]);
}