// evals/fixtures/order-retry/api.ts
export interface CreateOrderRequest {
  userId: string;
  items: Array<{ sku: string; qty: number }>;
  totalCents: number;
}

export async function createOrderHandler(req: CreateOrderRequest, db: any, paymentGateway: any) {
  // Directly inserts order row and charges payment gateway without idempotency checks.
  const orderId = await db.insertOrder({
    userId: req.userId,
    items: req.items,
    totalCents: req.totalCents,
    status: 'PAID',
  });
  await paymentGateway.charge(req.userId, req.totalCents, orderId);
  return { orderId, status: 'PAID' };
}

export async function listOrdersHandler(userId: string, db: any) {
  return db.query(
    'SELECT id, total_cents, status, created_at FROM orders WHERE user_id = $1 ORDER BY created_at DESC LIMIT 20',
    [userId]
  );
}
