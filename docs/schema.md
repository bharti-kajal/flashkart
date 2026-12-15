# Flashkart database schema

The schema contains `users`, `products`, `carts`, `cart_items`, `orders`, and
`order_items`. Apply pending migrations with `npm run migration:run` after
configuring PostgreSQL credentials in `.env`. Automatic synchronization is off.

## Relationships and indexes

- A user has many historical carts, but a partial unique index allows only one
  active cart. Cart history is indexed by user and creation time.
- Cart items reference a cart and a product. A unique `(cart_id, product_id)` index
  allows one row per product in each cart. Quantities must be positive integers.
  Deleting a cart cascades to its items; referenced products cannot be hard-deleted.
- An order references a user and a cart. Each cart can produce only one order.
  `(user_id, checkout_key)` is unique to support retries of the same checkout.
  Order history and processing queues have user/time and status/time indexes.
- Order items reference an order and product, with a unique `(order_id, product_id)`
  index and a product lookup index. They preserve SKU, product name, unit price,
  and quantity as purchase snapshots. Referenced orders and products cannot be
  hard-deleted while order items exist.
- Every table has a UUID primary key and timezone-aware creation/update timestamps.
  TypeORM updates `updated_at`; raw SQL updates must set it explicitly.

## Assumptions

- Only signed-in users have carts. Adding to a cart does not reserve stock.
- A product has one case-sensitive SKU and one optional sale window. Prices use
  two decimal places; TypeScript represents database numeric values as strings.
- Each order has one currency. Its total is the sum of item quantity times unit
  price. Tax, shipping fees, discounts, split shipments, and partial refunds are
  outside this initial schema.
- A shipping address is copied into the order as JSON. Checkout must validate its
  required fields; the database only checks that it is a JSON object.
- Order statuses are pending, confirmed, shipped, delivered, cancelled, and expired.
  Payment statuses are pending, paid, failed, and refunded. Order items share the
  order's lifecycle and do not have separate statuses or soft-delete flags.
- Failed payment attempts can retry on the same order. A new purchase after a
  cancelled or expired order needs a new cart and checkout key.
- User/product soft deletion uses `is_deleted`; application queries must filter
  it explicitly. Foreign keys prevent hard deletion, not soft deletion.

## Checkout implementation still required

Constraints alone do not implement checkout or guarantee no overselling. The
checkout service must verify cart ownership, validate active users/products and
sale windows, and enforce one currency. Lock the cart while checking it out; cart
mutations must use the same lock and reject non-active carts.

In one transaction, create the order and its snapshots, atomically decrement each
product with `WHERE stock >= quantity`, verify each update affected a row, and mark
the cart converted. Lock products in a consistent order to reduce deadlocks.
Rollback all changes if any item cannot be purchased. Never read stock and later
overwrite it with a separately calculated value.

Return the existing result on a retry with the same checkout key; reject reuse of
that key with different input. The service must verify order totals against the
snapshots and enforce legal status transitions. Those cross-row rules are not
enforced by the table checks.

Payment calls must happen outside database transactions. Payment callbacks and
cancellation/expiry must be idempotent; restore allocated stock exactly once for
cancelled or expired purchases. Provider payment records and refund handling are
future work. Load/concurrency tests and database failover configuration are still
required before claiming production availability or throughput.
