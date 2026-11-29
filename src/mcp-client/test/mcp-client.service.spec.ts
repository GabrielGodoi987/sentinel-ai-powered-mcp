import {
  Client,
  StreamableHTTPClientTransport,
} from '@modelcontextprotocol/client';
import { ConfigService } from '@nestjs/config';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { McpClientService } from '../mcp-client.service';

const mocks = vi.hoisted(() => ({
  clients: [] as Array<{
    connect: ReturnType<typeof vi.fn>;
    close: ReturnType<typeof vi.fn>;
  }>,
  transports: [] as Array<{
    sessionId: string;
    terminateSession: ReturnType<typeof vi.fn>;
  }>,
}));

vi.mock('@modelcontextprotocol/client', () => ({
  Client: vi.fn().mockImplementation(function () {
    const client = {
      connect: vi.fn().mockResolvedValue(undefined),
      close: vi.fn().mockResolvedValue(undefined),
    };
    mocks.clients.push(client);
    return client;
  }),
  StreamableHTTPClientTransport: vi.fn().mockImplementation(function () {
    const transport = {
      sessionId: 'session-1',
      terminateSession: vi.fn().mockResolvedValue(undefined),
    };
    mocks.transports.push(transport);
    return transport;
  }),
}));

describe('McpClientService', () => {
  const createService = () =>
    new McpClientService(new ConfigService({ SENTINEL_VERSION: '1.0.0' }));
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.clients.length = 0;
    mocks.transports.length = 0;
  });

  it('opens independent sessions and closes them during shutdown', async () => {
    const service = createService();
    const first = await service.connect('http://localhost:3000/mcp', {
      Authorization: 'Bearer token',
    });
    const second = await service.connect('http://localhost:3000/mcp');
    expect(first.client).not.toBe(second.client);
    expect(first.getSessionId()).toBe('session-1');
    expect(StreamableHTTPClientTransport).toHaveBeenCalledWith(
      new URL('http://localhost:3000/mcp'),
      { requestInit: { headers: { Authorization: 'Bearer token' } } },
    );
    await service.onApplicationShutdown();
    expect(mocks.clients[0].close).toHaveBeenCalled();
    expect(mocks.clients[1].close).toHaveBeenCalled();
    await expect(service.connect('http://localhost:3000/mcp')).rejects.toThrow(
      'shutting down',
    );
  });

  it('closes the client when initialization fails', async () => {
    const connect = vi.fn().mockRejectedValue(new Error('connection failed'));
    const close = vi.fn().mockResolvedValue(undefined);
    vi.mocked(Client).mockImplementationOnce(function () {
      return { connect, close };
    });
    await expect(
      createService().connect('http://localhost:3000/mcp'),
    ).rejects.toThrow('connection failed');
    expect(close).toHaveBeenCalled();
  });
  it('rejects non-HTTP endpoints before creating a transport', async () => {
    await expect(createService().connect('file:///tmp/mcp')).rejects.toThrow(
      'MCP endpoint must use HTTP or HTTPS',
    );
    expect(StreamableHTTPClientTransport).not.toHaveBeenCalled();
  });

  it('terminates a session and closes its client', async () => {
    const service = createService();
    const session = await service.connect('http://localhost:3000/mcp');
    const transport = mocks.transports[0];
    await session.close();
    expect(transport.terminateSession).toHaveBeenCalledOnce();
    expect(mocks.clients[0].close).toHaveBeenCalledOnce();
  });

  it('closes the client even if session termination fails', async () => {
    const session = await createService().connect('http://localhost:3000/mcp');
    const transport = mocks.transports[0];
    vi.mocked(transport.terminateSession).mockRejectedValueOnce(
      new Error('termination failed'),
    );
    await expect(session.close()).rejects.toThrow('termination failed');
    expect(mocks.clients[0].close).toHaveBeenCalledOnce();
  });
});
