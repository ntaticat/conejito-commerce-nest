import { RealtimeGateway } from './realtime.gateway';
import { companyRoom, userRoom } from './rooms';

function fakeSocket(overrides: Record<string, unknown> = {}) {
  const joined: string[] = [];
  return {
    id: 'socket-1',
    handshake: { auth: {}, headers: {} },
    data: {},
    join: jest.fn(async (room: string) => {
      joined.push(room);
    }),
    disconnect: jest.fn(),
    __joined: joined,
    ...overrides,
  } as any;
}

describe('RealtimeGateway', () => {
  it('joins the user room and one company room per membership on a valid token', async () => {
    const jwtService = { verifyAsync: jest.fn().mockResolvedValue({
      sub: 'u1',
      username: 'maria',
      memberships: [{ companyId: 'co1', role: ['owner'] }, { companyId: 'co2', role: ['seller'] }],
    }) };
    const gateway = new RealtimeGateway(jwtService as any);
    const client = fakeSocket({ handshake: { auth: { token: 'valid-jwt' }, headers: {} } });

    await gateway.handleConnection(client);

    expect(client.disconnect).not.toHaveBeenCalled();
    expect(client.__joined).toEqual([userRoom('u1'), companyRoom('co1'), companyRoom('co2')]);
  });

  it('disconnects a socket with no token', async () => {
    const jwtService = { verifyAsync: jest.fn() };
    const gateway = new RealtimeGateway(jwtService as any);
    const client = fakeSocket();

    await gateway.handleConnection(client);

    expect(client.disconnect).toHaveBeenCalledWith(true);
    expect(jwtService.verifyAsync).not.toHaveBeenCalled();
  });

  it('disconnects a socket with an invalid/expired token', async () => {
    const jwtService = { verifyAsync: jest.fn().mockRejectedValue(new Error('invalid')) };
    const gateway = new RealtimeGateway(jwtService as any);
    const client = fakeSocket({ handshake: { auth: { token: 'bad-jwt' }, headers: {} } });

    await gateway.handleConnection(client);

    expect(client.disconnect).toHaveBeenCalledWith(true);
  });

  it('falls back to the Authorization header when handshake.auth.token is absent', async () => {
    const jwtService = { verifyAsync: jest.fn().mockResolvedValue({ sub: 'u1', username: 'maria', memberships: [] }) };
    const gateway = new RealtimeGateway(jwtService as any);
    const client = fakeSocket({ handshake: { auth: {}, headers: { authorization: 'Bearer header-jwt' } } });

    await gateway.handleConnection(client);

    expect(jwtService.verifyAsync).toHaveBeenCalledWith('header-jwt');
  });

  describe('handleEntityChanged', () => {
    it('broadcasts to the company room when the event has a companyId', () => {
      const gateway = new RealtimeGateway({} as any);
      const emit = jest.fn();
      gateway.server = { to: jest.fn().mockReturnValue({ emit }) } as any;

      const event = { entityType: 'Product', companyId: 'co1', id: 'p1', updatedAt: 1, doc: {} };
      gateway.handleEntityChanged(event);

      expect(gateway.server.to).toHaveBeenCalledWith(companyRoom('co1'));
      expect(emit).toHaveBeenCalledWith('entity.changed', event);
    });

    it('broadcasts to the user room (by entity id) when the event has no companyId', () => {
      const gateway = new RealtimeGateway({} as any);
      const emit = jest.fn();
      gateway.server = { to: jest.fn().mockReturnValue({ emit }) } as any;

      const event = { entityType: 'User', id: 'u1', updatedAt: 1, doc: {} };
      gateway.handleEntityChanged(event);

      expect(gateway.server.to).toHaveBeenCalledWith(userRoom('u1'));
      expect(emit).toHaveBeenCalledWith('entity.changed', event);
    });
  });
});
