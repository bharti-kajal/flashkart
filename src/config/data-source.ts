import 'reflect-metadata';
import { ConfigService } from '@nestjs/config';
import { DataSource } from 'typeorm';
import { databaseConfig } from './database.js';
import { User } from '../user/entities/user.entity.js';
import { Product } from '../product/entities/product.entity.js';
import { Cart } from '../cart/entities/cart.entity.js';
import { CartItem } from '../cart/entities/cart-item.entity.js';
import { Order } from '../order/entities/order.entity.js';
import { OrderItem } from '../order/entities/order-item.entity.js';
import { CreateOrders1797292800004 } from '../migrations/1797292800004-CreateOrders.js';
import { CreateCartItems1797292800003 } from '../migrations/1797292800003-CreateCartItems.js';
import { CreateCarts1797292800002 } from '../migrations/1797292800002-CreateCarts.js';
import { CreateProducts1797292800001 } from '../migrations/1797292800001-CreateProducts.js';
import { CreateUsers1797292800000 } from '../migrations/1797292800000-CreateUsers.js';

// The migration command loads .env; deployment environment variables take priority.
export default new DataSource({
  ...databaseConfig(new ConfigService()),
  type: 'postgres',
  entities: [User, Product, Cart, CartItem, Order, OrderItem],
  migrations: [
    CreateUsers1797292800000,
    CreateProducts1797292800001,
    CreateCarts1797292800002,
    CreateCartItems1797292800003,
    CreateOrders1797292800004,
  ],
});
