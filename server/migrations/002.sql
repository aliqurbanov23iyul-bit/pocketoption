CREATE TABLE IF NOT EXISTS qt_tg_subscribers(chat_id bigint PRIMARY KEY, joined timestamptz DEFAULT now());
CREATE TABLE IF NOT EXISTS qt_tg_updates(id bigint PRIMARY KEY, received timestamptz DEFAULT now());
CREATE TABLE IF NOT EXISTS qt_tg_batches(id uuid PRIMARY KEY, creator text NOT NULL, body text NOT NULL, created timestamptz DEFAULT now());
CREATE TABLE IF NOT EXISTS qt_tg_delivery(batch uuid REFERENCES qt_tg_batches(id), chat_id bigint REFERENCES qt_tg_subscribers(chat_id) ON DELETE CASCADE, state text DEFAULT 'pending', PRIMARY KEY(batch,chat_id));
CREATE INDEX IF NOT EXISTS qt_tg_waiting ON qt_tg_delivery(batch,state);
