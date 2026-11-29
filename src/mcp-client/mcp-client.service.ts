import {
  Client,
  StreamableHTTPClientTransport,
} from '@modelcontextprotocol/client';
import { Injectable, OnApplicationShutdown } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export class McpClientSession {
  constructor(
    readonly client: Client,
    private readonly transport: StreamableHTTPClientTransport,
  ) {}

  getSessionId(): string | undefined {
    return this.transport.sessionId;
  }

  async close(): Promise<void> {
    try {
      if (this.transport.sessionId) await this.transport.terminateSession();
    } finally {
      await this.client.close();
    }
  }
}

@Injectable()
export class McpClientService implements OnApplicationShutdown {
  private readonly sessions = new Set<McpClientSession>();
  private shuttingDown = false;
  private readonly pending = new Set<Promise<McpClientSession>>();

  constructor(private readonly configService: ConfigService) {}

  connect(
    url: string | URL,
    headers?: Record<string, string>,
  ): Promise<McpClientSession> {
    if (this.shuttingDown)
      return Promise.reject(new Error('MCP client is shutting down'));
    const operation = this.open(url, headers);
    this.pending.add(operation);
    void operation
      .finally(() => this.pending.delete(operation))
      .catch(() => undefined);
    return operation;
  }

  private async open(
    url: string | URL,
    headers?: Record<string, string>,
  ): Promise<McpClientSession> {
    const endpoint = new URL(url);
    if (endpoint.protocol !== 'http:' && endpoint.protocol !== 'https:') {
      throw new Error('MCP endpoint must use HTTP or HTTPS');
    }
    const transport = new StreamableHTTPClientTransport(endpoint, {
      requestInit: { headers },
    });

    const client = new Client({
      name: 'sentinel-mcp-client',
      version: this.configService.getOrThrow('SENTINEL_VERSION', '0.0.0'),
    });

    const session = new McpClientSession(client, transport);

    client.onclose = () => this.sessions.delete(session);

    try {
      await client.connect(transport);
      if (this.shuttingDown) {
        await session.close();
        throw new Error('MCP client is shutting down');
      }
      this.sessions.add(session);
      return session;
    } catch (error) {
      await client.close().catch(() => undefined);
      throw error;
    }
  }

  async onApplicationShutdown(): Promise<void> {
    this.shuttingDown = true;
    await Promise.allSettled(this.pending);
    await Promise.allSettled(
      [...this.sessions].map((session) => session.close()),
    );
    this.sessions.clear();
  }
}
