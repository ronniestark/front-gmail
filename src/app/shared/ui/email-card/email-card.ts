import { DatePipe } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { MatTooltip } from '@angular/material/tooltip';
import { EmailItem } from '../../../core/models/api.models';
import { CATEGORY_META } from '../../../core/models/category';
import { CategoryChip } from '../category-chip/category-chip';
import { ConfidenceMeter } from '../confidence-meter/confidence-meter';

interface Sender {
  readonly name: string;
  readonly address: string;
}

@Component({
  selector: 'app-email-card',
  imports: [DatePipe, MatIcon, MatTooltip, CategoryChip, ConfidenceMeter],
  templateUrl: './email-card.html',
  styleUrl: './email-card.scss',
})
export class EmailCard {
  readonly email = input.required<EmailItem>();
  /** Versión compacta: oculta el extracto del mensaje. */
  readonly compact = input(false);
  /** Muestra solo la hora (cuando la lista ya agrupa los correos por día). */
  readonly timeOnly = input(false);

  protected readonly category = computed(() => CATEGORY_META[this.email().category]);
  protected readonly sender = computed(() => parseSender(this.email().from));
  protected readonly initials = computed(() =>
    this.sender()
      .name.split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0]?.toUpperCase() ?? '')
      .join('') || '?',
  );
}

/** "Juan Pérez <juan@correo.com>" → { name: "Juan Pérez", address: "juan@correo.com" } */
function parseSender(from: string): Sender {
  const match = /^\s*"?([^"<]*?)"?\s*<([^>]+)>\s*$/.exec(from);
  if (!match) return { name: from, address: from };
  const address = match[2] ?? from;
  return { name: match[1] || address, address };
}
