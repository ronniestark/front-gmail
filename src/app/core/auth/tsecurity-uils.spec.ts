import { describe, expect, it } from 'vitest';
import { toEmailCategory } from '../models/category';
import { decodeJwt, readUsername } from './jwt';
import { safeReturnUrl } from './safe-url';

function fakeJwt(payload: object): string {
  const encode = (value: object) =>
    btoa(JSON.stringify(value)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode(payload)}.firma`;
}

describe('safeReturnUrl', () => {
  it('acepta rutas internas', () => {
    expect(safeReturnUrl('/emails?category=Spam')).toBe('/emails?category=Spam');
  });

  it.each(['https://evil.com', '//evil.com', '/\\evil.com', '', undefined])('rechaza %s', (url) => {
    expect(safeReturnUrl(url)).toBe('/dashboard');
  });
});

describe('decodeJwt', () => {
  it('lee sub, exp y el nombre de usuario', () => {
    const payload = decodeJwt(fakeJwt({ sub: '7', exp: 2_000_000_000, unique_name: 'ronnie' }));
    expect(payload?.sub).toBe('7');
    expect(payload?.exp).toBe(2_000_000_000);
    expect(readUsername(payload)).toBe('ronnie');
  });

  it('devuelve null si el token no es válido', () => {
    expect(decodeJwt('no-es-un-jwt')).toBeNull();
  });
});

describe('toEmailCategory', () => {
  it('convierte el número del enum de C#', () => expect(toEmailCategory(1)).toBe('Finanzas'));
  it('acepta el texto', () => expect(toEmailCategory('Spam')).toBe('Spam'));
  it('usa Otros si no la reconoce', () => expect(toEmailCategory('Desconocida')).toBe('Otros'));
});