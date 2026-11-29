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

/** Colores neón: en el tema claro los componentes los oscurecen para mantener el contraste. */
export const CATEGORY_META: Readonly<Record<EmailCategory, CategoryMeta>> = {
  Trabajo: { icon: 'work', color: '#3d8bff', description: 'Reuniones, proyectos y equipo' },
  Finanzas: { icon: 'account_balance', color: '#39ff88', description: 'Bancos, facturas y pagos' },
  Promociones: { icon: 'local_offer', color: '#ffb020', description: 'Ofertas y marketing' },
  Personal: { icon: 'favorite', color: '#ff4fd8', description: 'Familia y amigos' },
  Notificaciones: { icon: 'notifications', color: '#b388ff', description: 'Alertas de apps y servicios' },
  Spam: { icon: 'report', color: '#ff3860', description: 'Correo no deseado' },
  Otros: { icon: 'label', color: '#8fa0c8', description: 'Sin categoría clara' },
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