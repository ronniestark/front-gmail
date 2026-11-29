import { Component, inject, input, signal } from '@angular/core';
import { FormField, form, required } from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { AuthApi } from '../../../core/auth/auth-api';
import { AuthStore } from '../../../core/auth/auth-store';
import { safeReturnUrl } from '../../../core/auth/safe-url';
import { getErrorMessage } from '../../../core/http/http-error';
import { ThemeToggle } from '../../../shared/ui/theme-toggle/theme-toggle';

@Component({
  selector: 'app-login-page',
  imports: [
    FormField,
    RouterLink,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    ThemeToggle,
  ],
  templateUrl: './login-page.html',
  styleUrl: '../auth-layout.scss',
})
export class LoginPage {
  private readonly authApi = inject(AuthApi);
  private readonly auth = inject(AuthStore);
  private readonly router = inject(Router);

  // Query params: /login?returnUrl=/emails&reason=expired
  readonly returnUrl = input<string>();
  readonly reason = input<string>();

  protected readonly model = signal({ username: '', password: '' });
  protected readonly loginForm = form(this.model, (p) => {
    required(p.username, { message: 'Escribe tu usuario' });
    required(p.password, { message: 'Escribe tu contraseña' });
  });

  protected readonly submitting = signal(false);
  protected readonly serverError = signal<string | null>(null);
  protected readonly showPassword = signal(false);

  protected togglePassword(): void {
    this.showPassword.update((visible) => !visible);
  }

  protected async submit(event: Event): Promise<void> {
    event.preventDefault();
    this.loginForm().markAsTouched();
    if (this.loginForm().invalid() || this.submitting()) return;

    this.submitting.set(true);
    this.serverError.set(null);
    try {
      const username = this.model().username.trim();
      const response = await firstValueFrom(this.authApi.login({ username, password: this.model().password }));
      this.auth.start(response.token, username, response.expiresAtUtc);
      await this.router.navigateByUrl(safeReturnUrl(this.returnUrl()));
    } catch (error) {
      this.serverError.set(getErrorMessage(error, 'No se pudo iniciar sesión.'));
    } finally {
      this.submitting.set(false);
    }
  }
}