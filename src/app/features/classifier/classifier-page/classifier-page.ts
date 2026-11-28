import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormField, form, maxLength, required } from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { firstValueFrom } from 'rxjs';
import { EmailsApi } from '../../../core/api/emails-api';
import { getErrorMessage } from '../../../core/http/http-error';
import { ClassifyRequest } from '../../../core/models/api.models';
import { CATEGORY_META, EmailCategory, toEmailCategory } from '../../../core/models/category';
import { CategoryChip } from '../../../shared/ui/category-chip/category-chip';
import { ConfidenceMeter } from '../../../shared/ui/confidence-meter/confidence-meter';
import { PageHeader } from '../../../shared/ui/page-header/page-header';

interface ClassifyResult {
  readonly id: number;
  readonly subject: string;
  readonly category: EmailCategory;
  readonly confidence: number;
  readonly at: Date;
}

interface Example extends ClassifyRequest {
  readonly label: string;
}

@Component({
  selector: 'app-classifier-page',
  imports: [
    DatePipe,
    FormField,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressBarModule,
    PageHeader,
    CategoryChip,
    ConfidenceMeter,
  ],
  templateUrl: './classifier-page.html',
  styleUrl: './classifier-page.scss',
})
export class ClassifierPage {
  private readonly emailsApi = inject(EmailsApi);
  private nextId = 1;

  protected readonly meta = CATEGORY_META;
  protected readonly examples: readonly Example[] = [
    {
      label: 'Factura',
      subject: 'Tu estado de cuenta de noviembre',
      body: 'Adjuntamos tu estado de cuenta. El pago mínimo de tu tarjeta vence el 15 de diciembre.',
    },
    {
      label: 'Promoción',
      subject: '¡50% de descuento solo hoy!',
      body: 'Aprovecha nuestras ofertas de Black Friday en toda la tienda. Envío gratis por compras mayores a $50.',
    },
    {
      label: 'Trabajo',
      subject: 'Reunión de planificación del sprint',
      body: 'Hola equipo, nos vemos el lunes a las 9 para revisar el backlog y las tareas del proyecto.',
    },
  ];

  protected readonly model = signal<ClassifyRequest>({ subject: '', body: '' });
  protected readonly classifyForm = form(this.model, (p) => {
    maxLength(p.subject, 300, { message: 'Máximo 300 caracteres' });
    required(p.body, { message: 'Escribe el contenido del correo' });
    maxLength(p.body, 5000, { message: 'Máximo 5000 caracteres' });
  });

  protected readonly submitting = signal(false);
  protected readonly serverError = signal<string | null>(null);
  protected readonly history = signal<readonly ClassifyResult[]>([]);
  protected readonly latest = computed(() => this.history()[0] ?? null);

  protected useExample(example: Example): void {
    this.model.set({ subject: example.subject, body: example.body });
    this.serverError.set(null);
  }

  protected clear(): void {
    this.model.set({ subject: '', body: '' });
    this.classifyForm().reset();
  }

  protected async submit(event: Event): Promise<void> {
    event.preventDefault();
    this.classifyForm().markAsTouched();
    if (this.classifyForm().invalid() || this.submitting()) return;

    this.submitting.set(true);
    this.serverError.set(null);
    try {
      const request = this.model();
      const response = await firstValueFrom(this.emailsApi.classify(request));
      const result: ClassifyResult = {
        id: this.nextId++,
        subject: request.subject.trim() || '(Sin asunto)',
        category: toEmailCategory(response.predictedCategory),
        confidence: response.confidence,
        at: new Date(),
      };
      this.history.update((items) => [result, ...items].slice(0, 5));
    } catch (error) {
      this.serverError.set(getErrorMessage(error, 'No se pudo clasificar el texto.'));
    } finally {
      this.submitting.set(false);
    }
  }
}