import { Component, input } from '@angular/core';

@Component({
  selector: 'app-page-header',
  template: `
    <header>
      <div>
        <h1>{{ heading() }}</h1>
        @if (subheading()) {
          <p class="muted">{{ subheading() }}</p>
        }
      </div>
      <div class="actions"><ng-content /></div>
    </header>
  `,
  styles: `
    header {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      margin-bottom: var(--app-gap);
    }
    h1 { font: var(--mat-sys-headline-small); }
    p { margin: 0.25rem 0 0; }
    .actions { display: flex; gap: 0.5rem; flex-wrap: wrap; }
  `,
})
export class PageHeader {
  readonly heading = input.required<string>();
  readonly subheading = input<string>();
}