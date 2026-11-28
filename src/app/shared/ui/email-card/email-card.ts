import { DatePipe } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { MatTooltip } from '@angular/material/tooltip';
import { EmailItem } from '../../../core/models/api.models';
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