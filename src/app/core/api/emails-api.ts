import { HttpClient, HttpResourceRef, httpResource } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ClassifyRequest, ClassifyResponse, EmailItem, SyncResult } from '../models/api.models';
import { EmailCategory, toEmailCategory } from '../models/category';

@Service()
export class EmailsApi {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/emails`;

  /**
   * Lista reactiva de correos: se vuelve a pedir cuando cambia `category`.
   * Debe llamarse en un contexto de inyección (por ejemplo, un campo de un componente).
   */
  list(category: () => EmailCategory | null): HttpResourceRef<EmailItem[]> {
    return httpResource(
      () => {
        const selected = category();
        const params: Record<string, string> = selected ? { category: selected } : {};
        return { url: this.baseUrl, params };
      },
      { parse: parseEmails, defaultValue: [] },
    );
  }

  sync(): Observable<SyncResult> {
    return this.http.post<SyncResult>(`${this.baseUrl}/sync`, null);
  }

  classify(request: ClassifyRequest): Observable<ClassifyResponse> {
    return this.http.post<ClassifyResponse>(`${this.baseUrl}/classify-test`, request);
  }
}

/** Normaliza la respuesta por si la API cambia el formato de la categoría. */
function parseEmails(raw: unknown): EmailItem[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((email: EmailItem) => ({ ...email, category: toEmailCategory(email.category) }));
}