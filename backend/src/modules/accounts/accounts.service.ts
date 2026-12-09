import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { DataSource, In, type EntityManager } from 'typeorm';

import { AuditService } from '../../shared/audit/audit.service.js';
import { requireSameOperation } from '../../platform/common/domain/operation-replay.js';
import { toPage, type PageQueryDto } from '../../platform/common/http/page-query.dto.js';
import type { SessionIdentity } from '../identity/application/ports/session-identity-reader.js';
import {
  AccountEntity,
  AccountKind,
  AccountState,
} from './entities/account.entity.js';
import {
  AccountInstallmentEntity,
  InstallmentState,
} from './entities/account-installment.entity.js';
import { AccountPaymentAllocationEntity } from './entities/account-payment-allocation.entity.js';
import { AccountPaymentEntity } from './entities/account-payment.entity.js';
import {
  CashDirection,
  CashMovementEntity,
} from './entities/cash-movement.entity.js';
import type {
  AccountListQueryDto,
  AccountSourceQueryDto,
  RegisterPaymentDto,
  ReversePaymentDto,
} from './http/account.dto.js';

const counterpartyJoins = `LEFT JOIN providers p ON a.counterparty_type = 'provider' AND p.id = a.counterparty_id AND p.business_id = a.business_id
  LEFT JOIN buyers b ON a.counterparty_type = 'buyer' AND b.id = a.counterparty_id AND b.business_id = a.business_id`;
// Both cases of each accented letter: lower() leaves them capital when the
// database has no locale.
const accountSearchText = `translate(lower(COALESCE(p.name, b.name, '') || ' ' || a.id::text || ' ' || COALESCE(a.counterparty_id::text, '')), 'áàäâãéèëêíìïîóòöôõúùüûñçÁÀÄÂÃÉÈËÊÍÌÏÎÓÒÖÔÕÚÙÜÛÑÇ', 'aaaaaeeeeiiiiooooouuuuncaaaaaeeeeiiiiooooouuuunc')`;
/** The same folding the app used when it searched its own copy. */
export const foldAccents = (text: string) =>
  text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('es-PE');

@Injectable()
export class AccountsService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly audit: AuditService,
  ) {}

  /**
   * Spec 037 (RQ-37-03): every statement of one read sees the same instant, so a
   * payment confirmed halfway can neither mix balances nor fail the request.
   */
  private snapshot<T>(read: (manager: EntityManager) => Promise<T>) {
    return this.dataSource.transaction('REPEATABLE READ', read);
  }

  list(businessId: string, query: AccountListQueryDto) {
    return this.snapshot((manager) => this.listIn(manager, businessId, query));
  }

  private async listIn(manager: EntityManager, businessId: string, query: AccountListQueryDto) {
    const accounts = manager.getRepository(AccountEntity);
    const where = ['a.business_id = $1'];
    const values: unknown[] = [businessId];
    const add = (condition: (position: string) => string, value: unknown) => {
      values.push(value);
      where.push(condition(`$${values.length}`));
    };
    if (query.kind) add((p) => `a.kind = ${p}::account_kind`, query.kind);
    if (query.state) add((p) => `a.state = ${p}::account_state`, query.state);
    const search = query.search ? foldAccents(query.search) : '';
    if (search) add((p) => `strpos(${accountSearchText}, ${p}) > 0`, search);
    if (!query.kind && !query.state && !search) {
      const [items, total] = await accounts.findAndCount({
        where: { businessId },
        order: { createdAt: 'DESC', id: 'DESC' },
        skip: query.offset,
        take: query.limit,
      });
      return toPage(await this.presentAccounts(manager, businessId, items), total, query);
    }
    const from = `FROM accounts a ${counterpartyJoins} WHERE ${where.join(' AND ')}`;
    const [{ total }] = await manager.query<[{ total: number }]>(`SELECT COUNT(*)::int AS total ${from}`, values);
    const ids = await manager.query<{ id: string }[]>(
      `SELECT a.id ${from} ORDER BY a.created_at DESC, a.id DESC LIMIT $${values.length + 1} OFFSET $${values.length + 2}`,
      [...values, query.limit, query.offset],
    );
    const found = ids.length
      ? await accounts.find({ where: { businessId, id: In(ids.map((row) => row.id)) } })
      : [];
    const byId = new Map(found.map((account) => [account.id, account]));
    const ordered = ids.map((row) => byId.get(row.id)).filter((account) => account !== undefined);
    return toPage(await this.presentAccounts(manager, businessId, ordered), total, query);
  }

  /**
   * Spec 036 (RQ-36-03): the counts and the three totals of Deudas or Cobranzas
   * (spec 011, RQ-ST06), added up in PostgreSQL over every account of the
   * business instead of over a copy of all of them on the tablet.
   */
  async overview(businessId: string, kind: 'payable' | 'receivable') {
    // A payment to a provider leaves the cash box and a collection enters it;
    // the reversal of each moves the other way and is subtracted.
    const paid = kind === 'payable' ? 'out' : 'in';
    const [row] = await this.dataSource.query<Record<string, string>[]>(
      `WITH today AS (SELECT (now() AT TIME ZONE 'America/Lima')::date AS day),
       listed AS (
         SELECT a.state, a.balance_cents,
           (SELECT MIN(i.due_on) FROM account_installments i
             WHERE i.account_id = a.id AND i.state = 'open' AND i.balance_cents > 0) AS next_due
         FROM accounts a WHERE a.business_id = $1 AND a.kind = $2::account_kind
       )
       SELECT COUNT(*)::text AS "all",
         COUNT(*) FILTER (WHERE state = 'open')::text AS open,
         COUNT(*) FILTER (WHERE state = 'paid')::text AS paid,
         COUNT(*) FILTER (WHERE state = 'voided')::text AS voided,
         COALESCE(SUM(balance_cents) FILTER (WHERE state = 'open'), 0)::text AS pending,
         COALESCE(SUM(balance_cents) FILTER (WHERE state = 'open' AND next_due < (SELECT day FROM today)), 0)::text AS overdue,
         (SELECT COALESCE(SUM(CASE WHEN m.category = 'account-payment' THEN m.amount_cents ELSE -m.amount_cents END), 0)::text
            FROM cash_movements m, today
           WHERE m.business_id = $1
             AND ((m.category = 'account-payment' AND m.direction::text = $3)
               OR (m.category = 'account-payment-reversal' AND m.direction::text <> $3))
             AND m.created_at >= (date_trunc('month', today.day)::timestamp AT TIME ZONE 'America/Lima')
             AND m.created_at < ((today.day + 1)::timestamp AT TIME ZONE 'America/Lima')) AS month
       FROM listed`,
      [businessId, kind, paid],
    );
    return {
      counts: { all: Number(row!.all), open: Number(row!.open), paid: Number(row!.paid), voided: Number(row!.voided) },
      totals: { pendingCents: row!.pending, monthCents: row!.month, overdueCents: row!.overdue },
    };
  }

  async cashSummary(businessId: string) {
    const [row] = await this.dataSource.query<Record<string, string>[]>(
      `SELECT COUNT(*)::text AS count,
         COALESCE(SUM(amount_cents) FILTER (WHERE direction = 'in'), 0)::text AS incoming,
         COALESCE(SUM(amount_cents) FILTER (WHERE direction = 'out'), 0)::text AS outgoing
       FROM cash_movements WHERE business_id = $1`,
      [businessId],
    );
    return { count: Number(row!.count), incomingCents: row!.incoming, outgoingCents: row!.outgoing };
  }

  findBySource(businessId: string, source: AccountSourceQueryDto) {
    return this.snapshot(async (manager) => {
      const account = await manager.getRepository(AccountEntity).findOne({
        where: { businessId, sourceType: source.sourceType, sourceId: source.sourceId },
      });
      const [presented] = await this.presentAccounts(manager, businessId, account ? [account] : []);
      return { account: presented ?? null };
    });
  }

  async listCashMovements(businessId: string, page: PageQueryDto) {
    const [items, total] = await this.dataSource
      .getRepository(CashMovementEntity)
      .findAndCount({
        where: { businessId },
        order: { createdAt: 'DESC', id: 'DESC' },
        skip: page.offset,
        take: page.limit,
      });
    return toPage(items, total, page);
  }

  get(businessId: string, id: string) {
    return this.snapshot(async (manager) => {
      const account = await manager.getRepository(AccountEntity).findOne({ where: { businessId, id } });
      if (!account) throw new NotFoundException('Cuenta no encontrada.');
      // One connection per transaction: the statements run one after another.
      const installments = await manager.getRepository(AccountInstallmentEntity).find({
        where: { accountId: id },
        order: { dueOn: 'ASC' },
      });
      const payments = await manager.getRepository(AccountPaymentEntity).find({
        where: { accountId: id, businessId },
        order: { createdAt: 'DESC' },
      });
      const [presented] = await this.presentAccounts(manager, businessId, [account]);
      return { account: presented!, installments, payments };
    });
  }

  private async presentAccounts(manager: EntityManager, businessId: string, accounts: AccountEntity[]) {
    if (!accounts.length) return [];
    const names = await manager.query<
      { id: string; counterpartyName: string | null; nextDueOn: string | null }[]
    >(
      `SELECT a.id, COALESCE(p.name, b.name) AS "counterpartyName",
         (SELECT MIN(i.due_on)::text FROM account_installments i
          WHERE i.account_id = a.id AND i.state = 'open' AND i.balance_cents > 0
            AND a.state = 'open') AS "nextDueOn"
       FROM accounts a
       LEFT JOIN providers p ON a.counterparty_type = 'provider' AND p.id = a.counterparty_id AND p.business_id = a.business_id
       LEFT JOIN buyers b ON a.counterparty_type = 'buyer' AND b.id = a.counterparty_id AND b.business_id = a.business_id
       WHERE a.business_id = $1 AND a.id = ANY($2::uuid[])`,
      [businessId, accounts.map((account) => account.id)],
    );
    const byId = new Map(names.map((row) => [row.id, row]));
    return accounts.map((account) => ({
      id: account.id,
      businessId: account.businessId,
      kind: account.kind,
      state: account.state,
      sourceType: account.sourceType,
      sourceId: account.sourceId,
      counterpartyType: account.counterpartyType,
      counterpartyId: account.counterpartyId,
      initialAmountCents: account.initialAmountCents,
      balanceCents: account.balanceCents,
      version: account.version,
      createdAt: account.createdAt,
      updatedAt: account.updatedAt,
      counterpartyName: byId.get(account.id)?.counterpartyName ?? null,
      nextDueOn: byId.get(account.id)?.nextDueOn ?? null,
      lastMovementAt: account.version > 0 ? account.updatedAt : null,
    }));
  }

  async registerPayment(
    identity: SessionIdentity,
    accountId: string,
    input: RegisterPaymentDto,
  ) {
    return this.dataSource.transaction(async (manager) => {
      await manager.query(
        'SELECT pg_advisory_xact_lock(hashtext($1), hashtext($2))',
        [identity.businessId, input.clientOperationId],
      );
      const paymentRepository = manager.getRepository(AccountPaymentEntity);
      const existing = await paymentRepository.findOne({
        where: {
          businessId: identity.businessId,
          clientOperationId: input.clientOperationId,
        },
      });
      if (existing) {
        requireSameOperation(
          existing.accountId === accountId &&
            !existing.isReversal &&
            existing.amountCents === String(input.amountCents),
        );
        return existing;
      }
      const accountRepository = manager.getRepository(AccountEntity);
      const account = await accountRepository.findOne({
        lock: { mode: 'pessimistic_write' },
        where: { businessId: identity.businessId, id: accountId },
      });
      if (!account) throw new NotFoundException('Cuenta no encontrada.');
      requireAccountVersion(account, input.expectedAccountVersion);
      if (account.state !== AccountState.Open)
        throw new ConflictException('La cuenta no admite pagos.');
      const amount = BigInt(input.amountCents);
      const balance = BigInt(account.balanceCents);
      if (amount > balance)
        throw new UnprocessableEntityException(
          'El pago supera el saldo pendiente.',
        );

      const payment = await paymentRepository.save(
        paymentRepository.create({
          accountId,
          amountCents: amount.toString(),
          businessId: identity.businessId,
          clientOperationId: input.clientOperationId,
          createdByUserId: identity.userId,
          isReversal: false,
          reason: null,
          reversedPaymentId: null,
        }),
      );
      let remaining = amount;
      const installmentRepository = manager.getRepository(
        AccountInstallmentEntity,
      );
      const openInstallments = await installmentRepository.find({
        where: { accountId, state: InstallmentState.Open },
        order: { dueOn: 'ASC' },
      });
      const allocationRepository = manager.getRepository(
        AccountPaymentAllocationEntity,
      );
      for (const installment of openInstallments) {
        if (remaining === 0n) break;
        const installmentBalance = BigInt(installment.balanceCents);
        const applied =
          remaining < installmentBalance ? remaining : installmentBalance;
        installment.balanceCents = (installmentBalance - applied).toString();
        if (installment.balanceCents === '0')
          installment.state = InstallmentState.Paid;
        await installmentRepository.save(installment);
        await allocationRepository.save(
          allocationRepository.create({
            amountCents: applied.toString(),
            installmentId: installment.id,
            paymentId: payment.id,
          }),
        );
        remaining -= applied;
      }
      if (remaining !== 0n)
        throw new ConflictException(
          'Los vencimientos no cubren el saldo de la cuenta.',
        );

      account.balanceCents = (balance - amount).toString();
      account.state =
        account.balanceCents === '0' ? AccountState.Paid : AccountState.Open;
      account.version += 1;
      await accountRepository.save(account);
      await createCashMovement(
        manager,
        identity,
        payment,
        account,
        input.clientOperationId,
        false,
      );
      await this.audit.record(manager, {
        action:
          account.kind === AccountKind.Payable
            ? 'account.payment-recorded'
            : 'account.collection-recorded',
        actorUserId: identity.userId,
        businessId: identity.businessId,
        details: { amountCents: amount.toString() },
        resourceId: payment.id,
        resourceType: 'account-payment',
      });
      return payment;
    });
  }

  async reversePayment(
    identity: SessionIdentity,
    accountId: string,
    paymentId: string,
    input: ReversePaymentDto,
  ) {
    return this.dataSource.transaction(async (manager) => {
      await manager.query(
        'SELECT pg_advisory_xact_lock(hashtext($1), hashtext($2))',
        [identity.businessId, input.clientOperationId],
      );
      const paymentRepository = manager.getRepository(AccountPaymentEntity);
      const existing = await paymentRepository.findOne({
        where: {
          businessId: identity.businessId,
          clientOperationId: input.clientOperationId,
        },
      });
      if (existing) {
        requireSameOperation(
          existing.accountId === accountId &&
            existing.isReversal &&
            existing.reversedPaymentId === paymentId &&
            existing.reason === input.reason,
        );
        return existing;
      }
      const original = await paymentRepository.findOne({
        where: {
          accountId,
          businessId: identity.businessId,
          id: paymentId,
          isReversal: false,
        },
      });
      if (!original) throw new NotFoundException('Pago no encontrado.');
      const alreadyReversed = await paymentRepository.exists({
        where: { reversedPaymentId: original.id },
      });
      if (alreadyReversed)
        throw new ConflictException('El pago ya fue revertido.');
      const accountRepository = manager.getRepository(AccountEntity);
      const account = await accountRepository.findOne({
        lock: { mode: 'pessimistic_write' },
        where: { businessId: identity.businessId, id: accountId },
      });
      if (!account || account.state === AccountState.Voided)
        throw new ConflictException('La cuenta no admite el reverso.');
      requireAccountVersion(account, input.expectedAccountVersion);

      const allocationRepository = manager.getRepository(
        AccountPaymentAllocationEntity,
      );
      const allocations = await allocationRepository.find({
        where: { paymentId: original.id },
      });
      const allocatedAmount = allocations.reduce(
        (total, allocation) => total + BigInt(allocation.amountCents),
        0n,
      );
      if (
        allocatedAmount !== BigInt(original.amountCents) ||
        allocations.some((allocation) => BigInt(allocation.amountCents) <= 0n)
      )
        throw new ConflictException(
          'La distribución del pago no coincide con su importe original.',
        );

      const reversal = await paymentRepository.save(
        paymentRepository.create({
          accountId,
          amountCents: original.amountCents,
          businessId: identity.businessId,
          clientOperationId: input.clientOperationId,
          createdByUserId: identity.userId,
          isReversal: true,
          reason: input.reason,
          reversedPaymentId: original.id,
        }),
      );
      const installmentRepository = manager.getRepository(
        AccountInstallmentEntity,
      );
      for (const allocation of allocations) {
        const installment = await installmentRepository.findOneByOrFail({
          id: allocation.installmentId,
          accountId,
        });
        const restored =
          BigInt(installment.balanceCents) + BigInt(allocation.amountCents);
        if (restored > BigInt(installment.initialAmountCents))
          throw new ConflictException(
            'El reverso excede el vencimiento original.',
          );
        installment.balanceCents = restored.toString();
        installment.state = InstallmentState.Open;
        await installmentRepository.save(installment);
        await allocationRepository.save(
          allocationRepository.create({
            amountCents: allocation.amountCents,
            installmentId: installment.id,
            paymentId: reversal.id,
          }),
        );
      }
      account.balanceCents = (
        BigInt(account.balanceCents) + BigInt(original.amountCents)
      ).toString();
      account.state = AccountState.Open;
      account.version += 1;
      await accountRepository.save(account);
      await createCashMovement(
        manager,
        identity,
        reversal,
        account,
        input.clientOperationId,
        true,
      );
      await this.audit.record(manager, {
        action: 'account.payment-reversed',
        actorUserId: identity.userId,
        businessId: identity.businessId,
        details: { originalPaymentId: original.id, reason: input.reason },
        resourceId: reversal.id,
        resourceType: 'account-payment',
      });
      return reversal;
    });
  }
}

function requireAccountVersion(
  account: AccountEntity,
  expectedVersion: number,
) {
  if (account.version !== expectedVersion) {
    throw new ConflictException({
      code: 'account-version-conflict',
      currentVersion: account.version,
      message: 'La cuenta cambió; revise el saldo.',
    });
  }
}

async function createCashMovement(
  manager: EntityManager,
  identity: SessionIdentity,
  payment: AccountPaymentEntity,
  account: AccountEntity,
  clientOperationId: string,
  reverse: boolean,
) {
  const normalDirection =
    account.kind === AccountKind.Payable ? CashDirection.Out : CashDirection.In;
  const direction = reverse
    ? normalDirection === CashDirection.Out
      ? CashDirection.In
      : CashDirection.Out
    : normalDirection;
  const repository = manager.getRepository(CashMovementEntity);
  await repository.save(
    repository.create({
      amountCents: payment.amountCents,
      businessId: identity.businessId,
      category: reverse ? 'account-payment-reversal' : 'account-payment',
      clientOperationId,
      createdByUserId: identity.userId,
      direction,
      sourceId: payment.id,
      sourceType: 'account-payment',
    }),
  );
}
