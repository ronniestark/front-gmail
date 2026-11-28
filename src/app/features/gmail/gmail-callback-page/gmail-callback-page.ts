import { Component, OnInit, inject, input, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { GmailApi } from '../../../core/api/gmail-api';
import { getErrorMessage } from '../../../core/http/http-error';

type CallbackStatus = 'working' | 'success' | 'failed';

@Component({
  selector: 'app-gmail-callback-page',
  imports: [RouterLink, MatButtonModule, MatIconModule, MatProgressSpinnerModule],
  templateUrl: './gmail-callback-page.html',
  styleUrl: './gmail-callback-page.scss',
})
export class GmailCallbackPage implements OnInit {
  private readonly gmailApi = inject(GmailApi);
  private readonly router = inject(Router);

  // Query params que manda Google
  readonly code = input<string>();
  readonly state = input<string>();
  readonly error = input<string>();

  protected readonly status = signal<CallbackStatus>('working');
  protected readonly message = signal('Conectando tu cuenta de Gmail…');
  protected readonly email = signal<string | null>(null);

  async ngOnInit(): Promise<void> {
    const code = this.code();
    const state = this.state();
    const googleError = this.error();

    // El código es de un solo uso, pero igual lo sacamos de la URL y del historial
    void this.router.navigate(['/gmail/callback'], { replaceUrl: true });

    if (googleError) {
      this.fail(googleError === 'access_denied' ? 'Cancelaste la autorización en Google.' : `Google devolvió un error: ${googleError}`);
      return;
    }
    if (!code || !state) {
      this.fail('Faltan datos de Google. Vuelve a intentar la conexión.');
      return;
    }

    try {
      const response = await firstValueFrom(this.gmailApi.exchange({ code, state }));
      this.email.set(response.email);
      this.message.set(response.message);
      this.status.set('success');
    } catch (err) {
      this.fail(getErrorMessage(err, 'No se pudo conectar la cuenta de Gmail.'));
    }
  }

  private fail(message: string): void {
    this.message.set(message);
    this.status.set('failed');
  }
}