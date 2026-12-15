import { ConfigService } from '@nestjs/config';
import type { TypeOrmModuleOptions } from '@nestjs/typeorm';

export function databaseConfig(config: ConfigService) {
  const ssl =
    config.get<string>('DB_SSL') ??
    (config.get<string>('NODE_ENV') === 'production' ? 'true' : 'false');

  return {
    type: 'postgres',
    host: config.getOrThrow<string>('DB_HOST'),
    port: Number(config.get<string>('DB_PORT', '5432')),
    username: config.getOrThrow<string>('DB_USERNAME'),
    password: config.getOrThrow<string>('DB_PASSWORD'),
    database: config.getOrThrow<string>('DB_DATABASE'),
    autoLoadEntities: true,
    synchronize: false,
    migrationsRun: false,
    installExtensions: false,
    ssl: ssl === 'true' ? { rejectUnauthorized: true } : false,
    poolSize: 10,
    connectTimeoutMS: 5000,
  } satisfies TypeOrmModuleOptions;
}
