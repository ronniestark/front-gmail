/** Mismo orden que el enum EmailCategory de la API (Trabajo = 0 … Otros = 6). */
export const EMAIL_CATEGORIES = [
  'Trabajo',
  'Finanzas',
  'Promociones',
  'Personal',
  'Notificaciones',
  'Spam',
  'Otros',
] as const;

export type EmailCategory = (typeof EMAIL_CATEGORIES)[number];

export interface CategoryMeta {
  readonly icon: string;
  readonly color: string;
  readonly description: string;
}

export const CATEGORY_META: Readonly<Record<EmailCategory, CategoryMeta>> = {
  Trabajo: { icon: 'work', color: '#1565c0', description: 'Reuniones, proyectos y equipo' },
  Finanzas: { icon: 'account_balance', color: '#2e7d32', description: 'Bancos, facturas y pagos' },
  Promociones: { icon: 'local_offer', color: '#ef6c00', description: 'Ofertas y marketing' },
  Personal: { icon: 'favorite', color: '#ad1457', description: 'Familia y amigos' },
  Notificaciones: { icon: 'notifications', color: '#6a1b9a', description: 'Alertas de apps y servicios' },
  Spam: { icon: 'report', color: '#c62828', description: 'Correo no deseado' },
  Otros: { icon: 'label', color: '#546e7a', description: 'Sin categoría clara' },
};

export function isEmailCategory(value: unknown): value is EmailCategory {
  return typeof value === 'string' && (EMAIL_CATEGORIES as readonly string[]).includes(value);
}

/** La API puede devolver la categoría como texto ("Finanzas") o como número (1). */
export function toEmailCategory(value: unknown): EmailCategory {
  if (typeof value === 'number') {
    return EMAIL_CATEGORIES[value] ?? 'Otros';
  }
  return isEmailCategory(value) ? value : 'Otros';
}