import { HttpErrorResponse } from '@angular/common/http';

interface ApiErrorBody {
  message?: string;
  title?: string;
  errors?: Record<string, string[]>;
}

export function getErrorMessage(error: unknown, fallback = 'Ocurrió un error inesperado.'): string {
  if (!(error instanceof HttpErrorResponse)) return fallback;
  if (error.status === 0) return 'No se pudo conectar con la API. Verifica que esté en ejecución.';

  const body = (typeof error.error === 'object' ? error.error : null) as ApiErrorBody | null;
  if (body?.message) return body.message;

  const firstValidationError = body?.errors ? Object.values(body.errors).flat()[0] : undefined;
  if (firstValidationError) return firstValidationError;

  if (error.status >= 500) return 'Error del servidor. Intenta de nuevo en unos minutos.';
  return body?.title ?? fallback;
}