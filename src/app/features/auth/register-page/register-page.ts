import { Component, inject, signal } from '@angular/core';
import { FormField, form, minLength, pattern, required, validate } from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { AuthApi } from '../../../core/auth/auth-api';
import { AuthStore } from '../../../core/auth/auth-store';
import { getErrorMessage } from '../../../core/http/http-error';
import { Notifier } from '../../../core/notifications/notifier';
import { ThemeToggle } from '../../../shared/ui/theme-toggle/theme-toggle';

interface RegisterModel {
  username: string;
  password: string;
  confirmPassword: string;
}

@Component({
  selector: 'app-register-page',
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
  templateUrl: './register-page.html',
  styleUrl: '../auth-layout.scss',
})
export class RegisterPage {
  private readonly authApi = inject(AuthApi);
  private readonly auth = inject(AuthStore);
  private readonly router = inject(Router);
  private readonly notifier = inject(Notifier);

  protected readonly model = signal<RegisterModel>({ username: '', password: '', confirmPassword: '' });
  protected readonly registerForm = form(this.model, (p) => {
    required(p.username, { message: 'Elige un nombre de usuario' });
    minLength(p.username, 3, { message: 'Mínimo 3 caracteres' });
    pattern(p.username, /^[a-zA-Z0-9._-]+$/, { message: 'Solo letras, números, punto, guion y guion bajo' });

    required(p.password, { message: 'Elige una contraseña' });
    minLength(p.password, 6, { message: 'Mínimo 6 caracteres' });
    pattern(p.password, /^(?=.*[A-Za-z])(?=.*\d).+$/, { message: 'Incluye al menos una letra y un número' });

    required(p.confirmPassword, { message: 'Repite la contraseña' });
    validate(p.confirmPassword, ({ value, valueOf }) =>
      value() === valueOf(p.password) ? null : { kind: 'passwordMismatch', message: 'Las contraseñas no coinciden' },
    );
  });

  protected readonly submitting = signal(false);
  protected readonly serverError = signal<string | null>(null);
  protected readonly showPassword = signal(false);

  protected togglePassword(): void {
    this.showPassword.update((visible) => !visible);
  }

  protected async submit(event: Event): Promise<void> {
    event.preventDefault();
    this.registerForm().markAsTouched();
    if (this.registerForm().invalid() || this.submitting()) return;

    this.submitting.set(true);
    this.serverError.set(null);
    try {
      const credentials = { username: this.model().username.trim(), password: this.model().password };
      await firstValueFrom(this.authApi.register(credentials));
      const response = await firstValueFrom(this.authApi.login(credentials));
      this.auth.start(response.token, credentials.username, response.expiresAtUtc);
      this.notifier.success(`¡Bienvenido, ${credentials.username}! Ahora conecta tu Gmail.`);
      await this.router.navigateByUrl('/gmail');
    } catch (error) {
      this.serverError.set(getErrorMessage(error, 'No se pudo crear la cuenta.'));
    } finally {
      this.submitting.set(false);
    }
  }
}