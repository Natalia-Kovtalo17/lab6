CREATE TABLE links (
  id           INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  code         VARCHAR(32)   NOT NULL UNIQUE
               CHECK (code ~ '^[A-Za-z0-9_-]{3,32}$'),
  original_url VARCHAR(2048) NOT NULL,
  clicks       INTEGER       NOT NULL DEFAULT 0 CHECK (clicks >= 0),
  created_at   TIMESTAMPTZ   NOT NULL DEFAULT now()
);
