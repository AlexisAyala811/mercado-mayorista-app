import { BadRequestException } from '@nestjs/common';

// A partial update must change something. It looks at the values, not at the
// keys: the validation pipe turns the body into the DTO class, and the compiled
// class declares every optional field, so an empty body still has all its keys,
// each one undefined. null is a change: it clears a field.
export function requireAnyChange(input: object) {
  if (Object.values(input).every((value) => value === undefined))
    throw new BadRequestException('Debe indicar al menos un campo para actualizar.');
}
