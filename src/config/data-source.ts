import 'reflect-metadata';
import { ConfigService } from '@nestjs/config';
import { DataSource } from 'typeorm';
import { databaseConfig } from './database.js';
import { User } from '../user/entities/user.entity.js';
import { CreateUsers1797292800000 } from '../migrations/1797292800000-CreateUsers.js';

// The migration command loads .env; deployment environment variables take priority.
export default new DataSource({
  ...databaseConfig(new ConfigService()),
  type: 'postgres',
  entities: [User],
  migrations: [CreateUsers1797292800000],
});
