CREATE TYPE admin_role AS ENUM ('SUPER', 'MANAGER', 'OFFICER', 'VIEWER');
CREATE TYPE loan_type AS ENUM ('D108', 'B30');
CREATE TYPE loan_status AS ENUM ('ACTIVE', 'COMPLETED', 'CANCELED', 'DEFAULTED');
CREATE TYPE notification_type AS ENUM ('SMS', 'TELEGRAM');
CREATE TYPE event_type AS ENUM ('LOAN_CREATED', 'REPAYMENT_CREATED');

CREATE TABLE admins (
  id serial PRIMARY KEY,
  full_name varchar(200) NOT NULL,
  username varchar(100) NOT NULL UNIQUE,
  password_hash text NOT NULL,
  role admin_role NOT NULL DEFAULT 'OFFICER',
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE borrowers (
  id serial PRIMARY KEY,
  full_name varchar(200) NOT NULL,
  mobile varchar(30) NOT NULL,
  national_id varchar(100) NOT NULL,
  address text,
  created_by_admin_id int NOT NULL REFERENCES admins(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE loans (
  id serial PRIMARY KEY,
  borrower_id int NOT NULL REFERENCES borrowers(id),
  loan_type loan_type NOT NULL,
  principal numeric(14,2) NOT NULL,
  fee_rate numeric(6,4) NOT NULL,
  fee_amount numeric(14,2) NOT NULL,
  net_disbursed numeric(14,2) NOT NULL,
  total_due numeric(14,2) NOT NULL,
  paid_total numeric(14,2) NOT NULL DEFAULT 0,
  outstanding_total numeric(14,2) NOT NULL,
  expected_duration_days int NOT NULL,
  expected_collection_model varchar(50) NOT NULL DEFAULT 'manual',
  status loan_status NOT NULL DEFAULT 'ACTIVE',
  start_date timestamptz NOT NULL,
  end_date timestamptz,
  created_by_admin_id int NOT NULL REFERENCES admins(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE repayments (
  id serial PRIMARY KEY,
  loan_id int NOT NULL REFERENCES loans(id),
  amount numeric(14,2) NOT NULL,
  description text NOT NULL,
  repayment_date timestamptz NOT NULL,
  transaction_image text,
  created_by_admin_id int NOT NULL REFERENCES admins(id),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE notification_logs (
  id serial PRIMARY KEY,
  type notification_type NOT NULL,
  target varchar(255) NOT NULL,
  event_type event_type NOT NULL,
  related_loan_id int REFERENCES loans(id),
  related_repayment_id int REFERENCES repayments(id),
  success boolean NOT NULL,
  response_message text,
  created_at timestamptz NOT NULL DEFAULT now()
);
