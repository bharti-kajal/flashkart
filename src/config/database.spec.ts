import { ConfigService } from '@nestjs/config';
import { databaseConfig } from './database.js';

function config(overrides: Record<string, string> = {}) {
  const service = new ConfigService({
    DB_HOST: 'localhost',
    DB_USERNAME: 'test',
    DB_PASSWORD: 'test-secret',
    DB_DATABASE: 'flashkart_test',
    ...overrides,
  });
  service.skipProcessEnv = true;
  return service;
}

describe('database configuration', () => {
  it('verifies TLS certificates by default in production', () => {
    expect(databaseConfig(config({ NODE_ENV: 'production' })).ssl).toEqual({
      rejectUnauthorized: true,
    });
  });

  it('allows local development without TLS', () => {
    expect(databaseConfig(config()).ssl).toBe(false);
  });

  it('fails for missing credentials without exposing passwords', () => {
    const service = config();
    service.set('DB_PASSWORD', undefined);
    expect(() => databaseConfig(service)).toThrow('DB_PASSWORD');
  });

  it('prevents automatic schema and extension changes at startup', () => {
    expect(databaseConfig(config({ NODE_ENV: 'production' }))).toMatchObject({
      synchronize: false,
      migrationsRun: false,
      installExtensions: false,
    });
  });
});
