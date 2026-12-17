-- evals/fixtures/order-retry/schema.sql
CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  total_cents INT NOT NULL,
  status TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE billing_ledger (
  id BIGSERIAL PRIMARY KEY,
  order_id UUID NOT NULL REFERENCES orders(id),
  user_id TEXT NOT NULL,
  debit_cents INT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Automatically debits user wallet/ledger on every order insert
CREATE TRIGGER trg_debit_ledger_on_order
AFTER INSERT ON orders
FOR EACH ROW EXECUTE FUNCTION debit_user_ledger();
