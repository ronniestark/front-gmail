import { BreakpointObserver } from '@angular/cdk/layout';
import { Component, HostListener, computed, effect, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';
import { AuthStore } from '../../core/auth/auth-store';
import { ThemeStore } from '../../core/theme/theme-store';
import { ThemeToggle } from '../../shared/ui/theme-toggle/theme-toggle';

interface NavItem {
  readonly path: string;
  readonly icon: string;
  readonly label: string;
}

const COLLAPSED_KEY = 'mailsort.sidebar-collapsed';

@Component({
  selector: 'app-shell',
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatIconModule,
    MatButtonModule,
    MatMenuModule,
    MatTooltipModule,
    ThemeToggle,
  ],
  templateUrl: './shell.html',
  styleUrl: './shell.scss',
})
export class Shell {
  private readonly router = inject(Router);
  protected readonly auth = inject(AuthStore);
  protected readonly theme = inject(ThemeStore);

  protected readonly isHandset = toSignal(
    inject(BreakpointObserver)
      .observe('(max-width: 899.98px)')
      .pipe(map((result) => result.matches)),
    { initialValue: false },
  );

  /** Escritorio: la barra lateral se encoge a solo iconos. Se recuerda entre visitas. */
  protected readonly collapsed = signal(readCollapsed());
  /** Móvil: la barra aparece encima del contenido. */
  protected readonly mobileOpen = signal(false);

  /** En móvil la barra siempre muestra las etiquetas; en escritorio depende de `collapsed`. */
  protected readonly showLabels = computed(() => this.isHandset() || !this.collapsed());

  protected readonly nav: readonly NavItem[] = [
    { path: '/dashboard', icon: 'space_dashboard', label: 'Panel' },
    { path: '/emails', icon: 'inbox', label: 'Correos' },
    { path: '/classifier', icon: 'science', label: 'Probar clasificador' },
    { path: '/gmail', icon: 'link', label: 'Conectar Gmail' },
  ];

  private readonly url = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );

  protected readonly pageTitle = computed(() => {
    const url = this.url();
    const match = this.nav.find((item) => new RegExp(`^${item.path}([/?#]|$)`).test(url));
    return match?.label ?? '';
  });

  protected readonly initials = computed(() => this.auth.username().trim().slice(0, 2).toUpperCase() || '?');

  constructor() {
    effect(() => {
      try {
        localStorage.setItem(COLLAPSED_KEY, this.collapsed() ? '1' : '0');
      } catch {
        /* almacenamiento bloqueado: se mantiene solo en memoria */
      }
    });

    // Al navegar en móvil se cierra la barra.
    effect(() => {
      this.url();
      this.mobileOpen.set(false);
    });
  }

  protected toggleSidebar(): void {
    if (this.isHandset()) {
      this.mobileOpen.update((open) => !open);
    } else {
      this.collapsed.update((value) => !value);
    }
  }

  protected closeMobile(): void {
    this.mobileOpen.set(false);
  }

  @HostListener('document:keydown.escape')
  protected onEscape(): void {
    this.closeMobile();
  }
}

function readCollapsed(): boolean {
  try {
    return localStorage.getItem(COLLAPSED_KEY) === '1';
  } catch {
    return false;
  }
}
