import {
  ConflictException,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import type { DataSource, Repository } from 'typeorm';

import type { AuditService } from '../../../shared/audit/audit.service.js';
import { DelegationEntity } from '../entities/delegation.entity.js';
import { UserRole } from '../entities/user.entity.js';
import { DelegationService } from './delegation.service.js';

describe('DelegationService', () => {
  const identity = {
    businessId: 'business-1',
    businessName: 'Mercado',
    expiresAt: new Date('2026-09-26T00:00:00Z'),
    role: UserRole.Wholesaler,
    sessionId: 'session-1',
    userId: 'user-1',
    username: 'Mayorista',
  };

  it('rejects a replacement longer than 24 hours before opening a transaction', async () => {
    const transaction = jest.fn();
    const service = new DelegationService(
      { transaction } as unknown as DataSource,
      { record: jest.fn() } as unknown as AuditService,
      {} as Repository<DelegationEntity>,
    );

    await expect(
      service.create(identity, 'assistant-1', {
        expiresAt: '2026-09-26T12:00:00.000Z',
        startsAt: '2026-09-25T11:59:59.000Z',
      }),
    ).rejects.toThrow(UnprocessableEntityException);
    expect(transaction).not.toHaveBeenCalled();
  });

  it('rejects a replacement that ends before it starts, before opening a transaction', async () => {
    const transaction = jest.fn();
    const service = new DelegationService(
      { transaction } as unknown as DataSource,
      { record: jest.fn() } as unknown as AuditService,
      {} as Repository<DelegationEntity>,
    );

    await expect(
      service.create(identity, 'assistant-1', {
        expiresAt: '2026-09-25T09:00:00.000Z',
        startsAt: '2026-09-25T10:00:00.000Z',
      }),
    ).rejects.toThrow(UnprocessableEntityException);
    expect(transaction).not.toHaveBeenCalled();
  });

  // The transaction body runs against fake repositories: the rules are the
  // subject here, the real overlap query is covered by PostgreSQL e2e.
  function serviceWith(options: {
    assistantExists: boolean;
    overlap: DelegationEntity | null;
  }) {
    const save = jest.fn((value: object) =>
      Promise.resolve({ ...value, id: 'delegation-1' }),
    );
    const delegationsRepository = {
      create: (value: object) => value,
      findOne: jest.fn().mockResolvedValue(options.overlap),
      save,
    };
    const usersRepository = {
      findOne: jest
        .fn()
        .mockResolvedValue(options.assistantExists ? { id: 'assistant-1' } : null),
    };
    const manager = {
      getRepository: (entity: unknown) =>
        entity === DelegationEntity ? delegationsRepository : usersRepository,
      query: jest.fn().mockResolvedValue(undefined),
    };
    const record = jest.fn().mockResolvedValue(undefined);
    const service = new DelegationService(
      {
        transaction: (work: (manager: unknown) => Promise<unknown>) =>
          work(manager),
      } as unknown as DataSource,
      { record } as unknown as AuditService,
      {} as Repository<DelegationEntity>,
    );
    return { record, save, service };
  }
  const period = {
    expiresAt: '2026-09-25T18:00:00.000Z',
    startsAt: '2026-09-25T08:00:00.000Z',
  };

  it('rejects a replacement that overlaps another one of the same assistant', async () => {
    const { record, save, service } = serviceWith({
      assistantExists: true,
      overlap: { id: 'existing' } as DelegationEntity,
    });

    await expect(
      service.create(identity, 'assistant-1', period),
    ).rejects.toThrow(ConflictException);
    expect(save).not.toHaveBeenCalled();
    expect(record).not.toHaveBeenCalled();
  });

  it('answers 404 when the assistant does not belong to the business', async () => {
    const { record, save, service } = serviceWith({
      assistantExists: false,
      overlap: null,
    });

    await expect(
      service.create(identity, 'assistant-1', period),
    ).rejects.toThrow(NotFoundException);
    expect(save).not.toHaveBeenCalled();
    expect(record).not.toHaveBeenCalled();
  });

  it('creates and audits a replacement that overlaps nothing', async () => {
    const { record, save, service } = serviceWith({
      assistantExists: true,
      overlap: null,
    });

    const created = await service.create(identity, 'assistant-1', period);

    expect(created).toMatchObject({
      assistantUserId: 'assistant-1',
      authorizedByUserId: 'user-1',
      businessId: 'business-1',
      id: 'delegation-1',
      revokedAt: null,
    });
    expect(save).toHaveBeenCalledTimes(1);
    expect(record).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({
        action: 'delegation.created',
        businessId: 'business-1',
      }),
    );
  });
});
