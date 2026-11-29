import { DatePipe } from '@angular/common';
import { Component, computed, inject, input, signal } from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RouterLink } from '@angular/router';
import { EmailsApi } from '../../../core/api/emails-api';
import { getErrorMessage } from '../../../core/http/http-error';
import { EmailItem } from '../../../core/models/api.models';
import { CATEGORY_META, EMAIL_CATEGORIES, isEmailCategory } from '../../../core/models/category';
import { EmailCard } from '../../../shared/ui/email-card/email-card';
import { EmptyState } from '../../../shared/ui/empty-state/empty-state';
import { PageHeader } from '../../../shared/ui/page-header/page-header';

interface DayGroup {
  readonly key: string;
  readonly date: Date;
  readonly label: string;
  readonly items: EmailItem[];
}

@Component({
  selector: 'app-emails-page',
  imports: [
    DatePipe,
    FormField,
    RouterLink,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatButtonModule,
    MatProgressBarModule,
    MatTooltipModule,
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

  /** Vista compacta: oculta el extracto de cada correo para ver más en pantalla. */
  protected readonly compact = signal(false);

  /** Correos agrupados por día (Hoy, Ayer, o la fecha), del más reciente al más antiguo. */
  protected readonly groups = computed<DayGroup[]>(() => {
    const sorted = [...this.filtered()].sort((a, b) => Date.parse(b.receivedAtUtc) - Date.parse(a.receivedAtUtc));
    const result: DayGroup[] = [];
    for (const email of sorted) {
      const date = new Date(email.receivedAtUtc);
      const key = dayKey(date);
      const last = result[result.length - 1];
      if (last?.key === key) {
        last.items.push(email);
      } else {
        result.push({ key, date, label: dayLabel(date), items: [email] });
      }
    }
    return result;
  });

  protected readonly subheading = computed(() => {
    const c = this.selected();
    return c ? `${c} · ${this.meta[c].description}` : 'Todas las categorías';
  });

  protected readonly errorMessage = computed(() => getErrorMessage(this.emails.error()));
}

function dayKey(date: Date): string {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

/** "Hoy", "Ayer" o vacío (en ese caso la plantilla muestra la fecha completa). */
function dayLabel(date: Date): string {
  const today = new Date();
  if (dayKey(date) === dayKey(today)) return 'Hoy';
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  return dayKey(date) === dayKey(yesterday) ? 'Ayer' : '';
}
