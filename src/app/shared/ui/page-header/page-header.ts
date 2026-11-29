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
      align-items: flex-end;
      justify-content: space-between;
      gap: 1rem;
      margin-bottom: var(--app-gap);
      padding-bottom: 1rem;
      border-bottom: 1px solid var(--edge);
      position: relative;
    }
    // Tramo de la línea inferior en neón: marca el inicio de la página.
    header::after {
      content: '';
      position: absolute;
      left: 0;
      bottom: -1px;
      width: 72px;
      height: 2px;
      background: linear-gradient(90deg, var(--neon-1), var(--neon-2));
      box-shadow: 0 0 10px var(--neon-glow);
    }
    h1 { font: var(--mat-sys-headline-medium); font-weight: 700; }
    p { margin: 0.25rem 0 0; }
    .actions { display: flex; gap: 0.5rem; flex-wrap: wrap; }
  `,
})
export class PageHeader {
  readonly heading = input.required<string>();
  readonly subheading = input<string>();
}
