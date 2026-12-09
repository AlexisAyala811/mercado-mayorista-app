import { ConflictException } from '@nestjs/common';

// A retried client operation must describe the same command that was first
// recorded; otherwise the stored result belongs to a different operation.
export function requireSameOperation(matches: boolean) {
  if (!matches)
    throw new ConflictException({
      code: 'operation-id-conflict',
      message:
        'El identificador de operación ya pertenece a otra operación. Genera uno nuevo.',
    });
}

// The schedule of a credit sale or purchase, whatever order it was typed in.
// initialAmountCents keeps what was agreed even after payments or a void.
export function sameSchedule(
  stored: readonly { dueOn: string; initialAmountCents: string }[],
  requested: readonly { dueOn: string; amountCents: number }[],
) {
  const key = (dueOn: string, amount: string) => `${dueOn}|${amount}`;
  const left = stored.map((item) => key(item.dueOn, item.initialAmountCents));
  const right = requested.map((item) => key(item.dueOn, String(item.amountCents)));
  return left.sort().join() === right.sort().join();
}

export function sameMembers(left: readonly string[], right: readonly string[]) {
  const expected = new Set(left);
  return (
    expected.size === left.length &&
    new Set(right).size === right.length &&
    left.length === right.length &&
    right.every((value) => expected.has(value))
  );
}
