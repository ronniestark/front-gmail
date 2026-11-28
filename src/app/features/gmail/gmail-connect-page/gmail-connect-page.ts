import { Component, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { firstValueFrom } from 'rxjs';
import { GmailApi } from '../../../core/api/gmail-api';
import { getErrorMessage } from '../../../core/http/http-error';
import { Notifier } from '../../../core/notifications/notifier';
import { PageHeader } from '../../../shared/ui/page-header/page-header';

const GOOGLE_AUTH_HOST = 'accounts.google.com';

@Component({
  selector: 'app-gmail-connect-page',
  imports: [MatButtonModule, MatIconModule, MatProgressSpinnerModule, PageHeader],
  templateUrl: './gmail-connect-page.html',
  styleUrl: './gmail-connect-page.scss',
})
export class GmailConnectPage {
  private readonly gmailApi = inject(GmailApi);
  private readonly notifier = inject(Notifier);

  protected readonly connecting = signal(false);

  protected async connect(): Promise<void> {
    if (this.connecting()) return;
    this.connecting.set(true);
    try {
      const { authorizationUrl } = await firstValueFrom(this.gmailApi.getAuthorizationUrl());
      const url = new URL(authorizationUrl);

      // Defensa en profundidad: solo redirigimos a Google, nunca a otro dominio
      if (url.protocol !== 'https:' || url.hostname !== GOOGLE_AUTH_HOST) {
        this.notifier.error('La API devolvió una URL de autorización no válida.');
        this.connecting.set(false);
        return;
      }

      window.location.assign(url.toString());
    } catch (error) {
      this.notifier.error(getErrorMessage(error, 'No se pudo iniciar la conexión con Google.'));
      this.connecting.set(false);
    }
  }
}