import { Component, computed, inject, input, signal } from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { RouterLink } from '@angular/router';
import { EmailsApi } from '../../../core/api/emails-api';
import { getErrorMessage } from '../../../core/http/http-error';
import { CATEGORY_META, EMAIL_CATEGORIES, isEmailCategory } from '../../../core/models/category';
import { EmailCard } from '../../../shared/ui/email-card/email-card';
import { EmptyState } from '../../../shared/ui/empty-state/empty-state';
import { PageHeader } from '../../../shared/ui/page-header/page-header';

@Component({
  selector: 'app-emails-page',
  imports: [
    FormField,
    RouterLink,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatButtonModule,
    MatProgressBarModule,
    PageHeader,
    EmptyState,
    EmailCard,
  ],
  templateUrl: './emails-page.html',
  styleUrl: './emails-page.scss',
})
export class EmailsPage {
  private readonly emailsApi = inject(EmailsApi);

  /** Query param ?category=  (llega por withComponentInputBinding) */
  readonly category = input<string>();

  protected readonly categories = EMAIL_CATEGORIES;
  protected readonly meta = CATEGORY_META;

  protected readonly selected = computed(() => {
    const value = this.category();
    return isEmailCategory(value) ? value : null;
  });

  protected readonly emails = this.emailsApi.list(this.selected);

  protected readonly searchModel = signal({ term: '' });
  protected readonly searchForm = form(this.searchModel);

  protected readonly filtered = computed(() => {
    const list = this.emails.hasValue() ? this.emails.value() : [];
    const term = this.searchModel().term.trim().toLowerCase();
    if (!term) return list;
    return list.filter((e) => `${e.subject} ${e.from} ${e.snippet}`.toLowerCase().includes(term));
  });

  protected readonly subheading = computed(() => {
    const c = this.selected();
    return c ? `${c} · ${this.meta[c].description}` : 'Todas las categorías';
  });

  protected readonly errorMessage = computed(() => getErrorMessage(this.emails.error()));
}