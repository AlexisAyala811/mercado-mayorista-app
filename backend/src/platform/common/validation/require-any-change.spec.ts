import { BadRequestException } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';

import { requireAnyChange } from './require-any-change.js';

// A class like the update DTOs: the compiled output declares its optional
// fields, which is what a plain object literal in a test does not reproduce.
class Update {
  name?: string;
  phone?: string;
  creditLimitCents?: number | null;
}
const fromBody = (body: object) => plainToInstance(Update, body);

describe('requireAnyChange', () => {
  it('refuses an empty body once it is turned into the DTO class', () => {
    const empty = fromBody({});
    expect(Object.keys(empty).length).toBeGreaterThan(0);
    expect(() => requireAnyChange(empty)).toThrow(BadRequestException);
  });

  it('refuses a plain empty object too', () => {
    expect(() => requireAnyChange({})).toThrow(BadRequestException);
  });

  it.each([{ name: 'Nuevo' }, { phone: '' }, { creditLimitCents: null }, { creditLimitCents: 0 }])(
    'accepts the change %p',
    (body) => {
      expect(() => requireAnyChange(fromBody(body))).not.toThrow();
    },
  );
});
