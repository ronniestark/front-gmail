import { DatePipe, PercentPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { EmailsApi } from '../../../core/api/emails-api';
import { getErrorMessage } from '../../../core/http/http-error';
import { SyncResult } from '../../../core/models/api.models';
import { CATEGORY_META, EMAIL_CATEGORIES } from '../../../core/models/category';
import { Notifier } from '../../../core/notifications/notifier';
import { EmailCard } from '../../../shared/ui/email-card/email-card';
import { EmptyState } from '../../../shared/ui/empty-state/empty-state';
import { PageHeader } from '../../../shared/ui/page-header/page-header';

@Component({
  selector: 'app-dashboard-page',
  imports: [
    DatePipe,
    PercentPipe,
    RouterLink,
    MatButtonModule,
    MatIconModule,
    MatProgressBarModule,
    PageHeader,
    EmptyState,
    EmailCard,
  ],
  templateUrl: './dashboard-page.html',
  styleUrl: './dashboard-page.scss',
})
export class DashboardPage {
  private readonly emailsApi = inject(EmailsApi);
  private readonly notifier = inject(Notifier);

  protected readonly meta = CATEGORY_META;
  protected readonly emails = this.emailsApi.list(() => null);

  protected readonly syncing = signal(false);
  protected readonly needsGmail = signal(false);
  protected readonly lastSync = signal<SyncResult | null>(null);

  private readonly list = computed(() => (this.emails.hasValue() ? this.emails.value() : []));

  protected readonly stats = computed(() => {
    const list = this.list();
    const total = list.length;
    const byRule = list.filter((e) => e.classifiedByRule).length;
    const avgConfidence = total ? list.reduce((sum, e) => sum + e.confidence, 0) / total : 0;
    const byCategory = EMAIL_CATEGORIES.map((category) => {
      const count = list.filter((e) => e.category === category).length;
      return { category, count, share: total ? count / total : 0 };
    });
    return { total, byRule, byModel: total - byRule, avgConfidence, byCategory };
  });

  protected readonly recent = computed(() => this.list().slice(0, 5));
  protected readonly errorMessage = computed(() => getErrorMessage(this.emails.error()));

  protected async sync(): Promise<void> {
    if (this.syncing()) return;
    this.syncing.set(true);
    this.needsGmail.set(false);
    try {
      const result = await firstValueFrom(this.emailsApi.sync());
      this.lastSync.set(result);
      this.notifier.success(
        result.newEmailsClassified > 0
          ? `${result.newEmailsClassified} correos nuevos clasificados`
          : 'Todo al día: no hay correos nuevos',
      );
      this.emails.reload();
    } catch (error) {
      if (error instanceof HttpErrorResponse && error.status === 400) {
        this.needsGmail.set(true);
      } else {
        this.notifier.error(getErrorMessage(error, 'No se pudo sincronizar.'));
      }
    } finally {
      this.syncing.set(false);
    }
  }
}