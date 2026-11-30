export type ServiceHealth = {
  serviceName: string;
  provider: string;
  status: 'healthy' | 'unhealthy' | 'unknown';
  details: string;
};

export interface ObservabilityAdapter {
  healthCheck(serviceName: string): Promise<ServiceHealth>;
}
