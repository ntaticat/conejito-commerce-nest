import { Schema } from 'mongoose';
import { emitChangeEventsPlugin } from './change-events.plugin';
import { setChangeEventsEmitter } from './change-events';
import { runWithRequestContext } from './request-context';

describe('emitChangeEventsPlugin', () => {
  let emit: jest.Mock;
  let handler: (doc: any) => void;

  beforeEach(() => {
    emit = jest.fn();
    setChangeEventsEmitter({ emit });

    // Captura el handler que el plugin registra en post('findOneAndUpdate')
    // sin necesitar un modelo Mongoose real conectado a una base.
    const schema = { post: jest.fn() } as unknown as Schema;
    emitChangeEventsPlugin(schema);
    handler = (schema.post as jest.Mock).mock.calls[0][1];
  });

  afterEach(() => {
    setChangeEventsEmitter(undefined);
  });

  function fakeThis(modelName: string) {
    return { model: { modelName } };
  }

  it('emits the shape { entityType, companyId, id, updatedAt, doc }', () => {
    const doc = {
      toJSON: () => ({ id: 'p1', companyId: 'co1', updatedAt: 123, name: 'Zanahoria' }),
    };

    handler.call(fakeThis('Product'), doc);

    expect(emit).toHaveBeenCalledWith('entity.changed', {
      entityType: 'Product',
      companyId: 'co1',
      id: 'p1',
      updatedAt: 123,
      doc: { id: 'p1', companyId: 'co1', updatedAt: 123, name: 'Zanahoria' },
    });
  });

  it('does not emit when there was no match (doc is null/undefined)', () => {
    handler.call(fakeThis('Product'), null);
    handler.call(fakeThis('Product'), undefined);

    expect(emit).not.toHaveBeenCalled();
  });

  it('uses the document id as companyId for Company (it has no companyId field of its own)', () => {
    const doc = { toJSON: () => ({ id: 'co1', updatedAt: 5, name: 'Panadería Maria' }) };

    handler.call(fakeThis('Company'), doc);

    expect(emit).toHaveBeenCalledWith('entity.changed', expect.objectContaining({
      entityType: 'Company',
      companyId: 'co1',
    }));
  });

  it('includes actingUserId/originClientId from the request context, when present', () => {
    const doc = { toJSON: () => ({ id: 'p1', companyId: 'co1', updatedAt: 1 }) };

    runWithRequestContext({ actingUserId: 'u1', originClientId: 'tab-1' }, () => {
      handler.call(fakeThis('Product'), doc);
    });

    expect(emit).toHaveBeenCalledWith('entity.changed', expect.objectContaining({
      actingUserId: 'u1',
      originClientId: 'tab-1',
    }));
  });

  it('leaves actingUserId/originClientId undefined outside a request context', () => {
    const doc = { toJSON: () => ({ id: 'p1', companyId: 'co1', updatedAt: 1 }) };

    handler.call(fakeThis('Product'), doc);

    expect(emit).toHaveBeenCalledWith('entity.changed', expect.objectContaining({
      actingUserId: undefined,
      originClientId: undefined,
    }));
  });

  it('leaves companyId undefined for User (no single company scope)', () => {
    const doc = { toJSON: () => ({ id: 'u1', updatedAt: 5, name: 'Maria' }) };

    handler.call(fakeThis('User'), doc);

    expect(emit).toHaveBeenCalledWith('entity.changed', expect.objectContaining({
      entityType: 'User',
      companyId: undefined,
    }));
  });
});
