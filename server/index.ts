/**
 * Gandha-Siri REST API — SQLite persistence (same logical schema as Android Room).
 */
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { DatabaseSync } from 'node:sqlite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'data');
const DB_PATH = process.env.DATABASE_PATH || path.join(DATA_DIR, 'gandhasiri.db');
const PORT = Number(process.env.PORT || 8787);

const HEALTH = ['Excellent', 'Good', 'Fair', 'Poor'] as const;
const ALERT_TYPES = ['Suspicious Activity', 'Theft Attempt', 'Health Crisis'] as const;
const ALERT_STATUS = ['Pending', 'Investigating', 'Resolved'] as const;

type HealthStatus = (typeof HEALTH)[number];
type AlertType = (typeof ALERT_TYPES)[number];
type AlertStatus = (typeof ALERT_STATUS)[number];

export interface SandalwoodTreeRow {
  id: string;
  farmerName: string;
  treeAge: number;
  girth: number;
  height: number;
  location: { lat: number; lng: number };
  photoPath?: string | null;
  healthStatus: HealthStatus;
  notes: string;
  createdAt: string;
  lastUpdated: string;
}

export interface SecurityAlertRow {
  id: string;
  treeId?: string | null;
  type: AlertType;
  status: AlertStatus;
  timestamp: string;
  description: string;
}

function openDb(): DatabaseSync {
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  const db = new DatabaseSync(DB_PATH);
  db.exec(`
    CREATE TABLE IF NOT EXISTS trees (
      id TEXT PRIMARY KEY,
      farmer_name TEXT NOT NULL,
      tree_age INTEGER NOT NULL,
      girth REAL NOT NULL,
      height REAL NOT NULL,
      lat REAL NOT NULL,
      lng REAL NOT NULL,
      photo_path TEXT,
      health_status TEXT NOT NULL,
      notes TEXT NOT NULL,
      created_at TEXT NOT NULL,
      last_updated TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS alerts (
      id TEXT PRIMARY KEY,
      tree_id TEXT,
      type TEXT NOT NULL,
      status TEXT NOT NULL,
      timestamp TEXT NOT NULL,
      description TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_alerts_ts ON alerts(timestamp DESC);
  `);
  return db;
}

function seedIfEmpty(db: DatabaseSync) {
  const n = (db.prepare('SELECT COUNT(*) AS c FROM trees').get() as { c: number }).c;
  if (n > 0) return;

  const now = new Date().toISOString();
  const insertTree = db.prepare(`
    INSERT INTO trees (id, farmer_name, tree_age, girth, height, lat, lng, photo_path, health_status, notes, created_at, last_updated)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertTree.run(
    'TR-001',
    'Ramesh Hegde',
    12,
    45,
    8.5,
    12.9716,
    77.5946,
    null,
    'Excellent',
    'Well maintained, no signs of pests.',
    now,
    now,
  );
  insertTree.run(
    'TR-002',
    'Ramesh Hegde',
    8,
    32,
    6.2,
    12.9816,
    77.6046,
    null,
    'Good',
    'Needs regular pruning.',
    now,
    now,
  );

  const insertAlert = db.prepare(`
    INSERT INTO alerts (id, tree_id, type, status, timestamp, description)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  insertAlert.run(
    'AL-001',
    null,
    'Suspicious Activity',
    'Resolved',
    new Date(Date.now() - 2 * 3600_000).toISOString(),
    'Movement detected near Boundary Sector 4. Manual check confirmed stray herbivore.',
  );
  insertAlert.run(
    'AL-002',
    'TR-001',
    'Theft Attempt',
    'Investigating',
    new Date(Date.now() - 3 * 86400_000).toISOString(),
    'Sensor at TR-001 detected metallic frequency. Forest range officer notified.',
  );
  insertAlert.run(
    'AL-003',
    null,
    'Health Crisis',
    'Resolved',
    new Date(Date.now() - 30 * 86400_000).toISOString(),
    'Moisture level dropped below 5% for Block 2. Automated drip system activated.',
  );
}

function rowToTree(r: Record<string, unknown>): SandalwoodTreeRow {
  return {
    id: String(r.id),
    farmerName: String(r.farmer_name),
    treeAge: Number(r.tree_age),
    girth: Number(r.girth),
    height: Number(r.height),
    location: { lat: Number(r.lat), lng: Number(r.lng) },
    photoPath: r.photo_path == null ? undefined : String(r.photo_path),
    healthStatus: r.health_status as HealthStatus,
    notes: String(r.notes),
    createdAt: String(r.created_at),
    lastUpdated: String(r.last_updated),
  };
}

function rowToAlert(r: Record<string, unknown>): SecurityAlertRow {
  return {
    id: String(r.id),
    treeId: r.tree_id == null ? undefined : String(r.tree_id),
    type: r.type as AlertType,
    status: r.status as AlertStatus,
    timestamp: String(r.timestamp),
    description: String(r.description),
  };
}

function nextTreeId(db: DatabaseSync): string {
  const rows = db.prepare(`SELECT id FROM trees WHERE id LIKE 'TR-%'`).all() as { id: string }[];
  let max = 0;
  for (const row of rows) {
    const m = /^TR-(\d+)$/i.exec(row.id);
    if (m) max = Math.max(max, parseInt(m[1], 10));
  }
  return `TR-${String(max + 1).padStart(3, '0')}`;
}

function nextAlertId(db: DatabaseSync): string {
  const rows = db.prepare(`SELECT id FROM alerts WHERE id LIKE 'AL-%'`).all() as { id: string }[];
  let max = 0;
  for (const row of rows) {
    const m = /^AL-(\d+)$/i.exec(row.id);
    if (m) max = Math.max(max, parseInt(m[1], 10));
  }
  return `AL-${String(max + 1).padStart(3, '0')}`;
}

const db = openDb();
seedIfEmpty(db);

const app = express();
app.use(cors({ origin: true }));
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'gandhasiri-api', db: path.basename(DB_PATH) });
});

app.get('/api/stats', (_req, res) => {
  const treeCount = (db.prepare('SELECT COUNT(*) AS c FROM trees').get() as { c: number }).c;
  const avgAge =
    treeCount === 0
      ? 0
      : (db.prepare('SELECT AVG(tree_age) AS a FROM trees').get() as { a: number | null }).a ?? 0;
  const maturityPct = Math.min(100, Math.round((avgAge / 25) * 100));
  res.json({ treeCount, avgTreeAge: Math.round(avgAge * 10) / 10, estimatedMaturityPercent: maturityPct });
});

app.get('/api/trees', (_req, res) => {
  const rows = db.prepare('SELECT * FROM trees ORDER BY created_at DESC').all() as Record<
    string,
    unknown
  >[];
  res.json(rows.map(rowToTree));
});

app.get('/api/trees/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM trees WHERE id = ?').get(req.params.id) as
    | Record<string, unknown>
    | undefined;
  if (!row) return res.status(404).json({ error: 'Tree not found' });
  res.json(rowToTree(row));
});

app.post('/api/trees', (req, res) => {
  const b = req.body ?? {};
  const farmerName = String(b.farmerName ?? '').trim();
  const treeAge = Number(b.treeAge);
  const girth = Number(b.girth);
  const height = Number(b.height ?? 0);
  const lat = Number(b.location?.lat ?? b.lat);
  const lng = Number(b.location?.lng ?? b.lng);
  const healthStatus = String(b.healthStatus ?? 'Good') as HealthStatus;
  const notes = String(b.notes ?? '').trim();
  const photoPath = b.photoPath != null ? String(b.photoPath) : null;

  if (!farmerName || !Number.isFinite(treeAge) || treeAge < 0)
    return res.status(400).json({ error: 'Invalid farmerName or treeAge' });
  if (!Number.isFinite(girth) || girth <= 0)
    return res.status(400).json({ error: 'Invalid girth' });
  if (!Number.isFinite(lat) || !Number.isFinite(lng))
    return res.status(400).json({ error: 'Invalid coordinates' });
  if (!HEALTH.includes(healthStatus))
    return res.status(400).json({ error: 'Invalid healthStatus' });

  const now = new Date().toISOString();
  const id =
    typeof b.id === 'string' && /^TR-/i.test(b.id) ? String(b.id).trim() : nextTreeId(db);

  const existing = db.prepare('SELECT id FROM trees WHERE id = ?').get(id);
  if (existing) return res.status(409).json({ error: 'Tree id already exists' });

  db.prepare(
    `
    INSERT INTO trees (id, farmer_name, tree_age, girth, height, lat, lng, photo_path, health_status, notes, created_at, last_updated)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `,
  ).run(
    id,
    farmerName,
    Math.round(treeAge),
    girth,
    Number.isFinite(height) && height > 0 ? height : Math.max(1, treeAge * 0.5),
    lat,
    lng,
    photoPath,
    healthStatus,
    notes || '—',
    now,
    now,
  );

  const row = db.prepare('SELECT * FROM trees WHERE id = ?').get(id) as Record<string, unknown>;
  res.status(201).json(rowToTree(row));
});

app.patch('/api/trees/:id', (req, res) => {
  const id = req.params.id;
  const cur = db.prepare('SELECT * FROM trees WHERE id = ?').get(id) as Record<
    string,
    unknown
  > | null;
  if (!cur) return res.status(404).json({ error: 'Tree not found' });

  const b = req.body ?? {};
  const farmerName =
    b.farmerName !== undefined ? String(b.farmerName).trim() : String(cur.farmer_name);
  const treeAge = b.treeAge !== undefined ? Number(b.treeAge) : Number(cur.tree_age);
  const girth = b.girth !== undefined ? Number(b.girth) : Number(cur.girth);
  const height = b.height !== undefined ? Number(b.height) : Number(cur.height);
  let lat = Number(cur.lat);
  let lng = Number(cur.lng);
  if (b.location && typeof b.location === 'object') {
    lat = Number((b.location as { lat?: number }).lat);
    lng = Number((b.location as { lng?: number }).lng);
  }
  const healthStatus = (
    b.healthStatus !== undefined ? String(b.healthStatus) : String(cur.health_status)
  ) as HealthStatus;
  const notes = b.notes !== undefined ? String(b.notes) : String(cur.notes);
  const photoPath =
    b.photoPath !== undefined
      ? b.photoPath == null
        ? null
        : String(b.photoPath)
      : (cur.photo_path as string | null);

  if (!farmerName || !Number.isFinite(treeAge)) return res.status(400).json({ error: 'Invalid fields' });
  if (!HEALTH.includes(healthStatus))
    return res.status(400).json({ error: 'Invalid healthStatus' });

  const now = new Date().toISOString();
  db.prepare(
    `
    UPDATE trees SET farmer_name=?, tree_age=?, girth=?, height=?, lat=?, lng=?, photo_path=?,
      health_status=?, notes=?, last_updated=?
    WHERE id=?
  `,
  ).run(
    farmerName,
    Math.round(treeAge),
    girth,
    height,
    lat,
    lng,
    photoPath,
    healthStatus,
    notes,
    now,
    id,
  );
  const row = db.prepare('SELECT * FROM trees WHERE id = ?').get(id) as Record<string, unknown>;
  res.json(rowToTree(row));
});

app.delete('/api/trees/:id', (req, res) => {
  const result = db.prepare('DELETE FROM trees WHERE id = ?').run(req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: 'Tree not found' });
  res.status(204).send();
});

app.get('/api/alerts', (_req, res) => {
  const rows = db.prepare('SELECT * FROM alerts ORDER BY timestamp DESC').all() as Record<
    string,
    unknown
  >[];
  res.json(rows.map(rowToAlert));
});

app.post('/api/alerts', (req, res) => {
  const b = req.body ?? {};
  const type = String(b.type ?? 'Suspicious Activity') as AlertType;
  const status = String(b.status ?? 'Pending') as AlertStatus;
  const description = String(b.description ?? '').trim();
  const treeId = b.treeId != null ? String(b.treeId) : null;
  if (!description) return res.status(400).json({ error: 'description required' });
  if (!ALERT_TYPES.includes(type)) return res.status(400).json({ error: 'Invalid type' });
  if (!ALERT_STATUS.includes(status)) return res.status(400).json({ error: 'Invalid status' });

  const id = typeof b.id === 'string' && /^AL-/i.test(b.id) ? String(b.id).trim() : nextAlertId(db);
  const ts = typeof b.timestamp === 'string' ? b.timestamp : new Date().toISOString();

  db.prepare(
    `INSERT INTO alerts (id, tree_id, type, status, timestamp, description) VALUES (?, ?, ?, ?, ?, ?)`,
  ).run(id, treeId, type, status, ts, description);

  const row = db.prepare('SELECT * FROM alerts WHERE id = ?').get(id) as Record<string, unknown>;
  res.status(201).json(rowToAlert(row));
});

app.patch('/api/alerts/:id', (req, res) => {
  const id = req.params.id;
  const cur = db.prepare('SELECT * FROM alerts WHERE id = ?').get(id) as Record<
    string,
    unknown
  > | null;
  if (!cur) return res.status(404).json({ error: 'Alert not found' });

  const b = req.body ?? {};
  const status = (b.status !== undefined ? String(b.status) : String(cur.status)) as AlertStatus;
  const description =
    b.description !== undefined ? String(b.description) : String(cur.description);
  const type = (b.type !== undefined ? String(b.type) : String(cur.type)) as AlertType;
  const treeId =
    b.treeId !== undefined ? (b.treeId == null ? null : String(b.treeId)) : (cur.tree_id as string | null);

  if (!ALERT_STATUS.includes(status)) return res.status(400).json({ error: 'Invalid status' });
  if (!ALERT_TYPES.includes(type)) return res.status(400).json({ error: 'Invalid type' });

  db.prepare(`UPDATE alerts SET tree_id=?, type=?, status=?, description=? WHERE id=?`).run(
    treeId,
    type,
    status,
    description,
    id,
  );
  const row = db.prepare('SELECT * FROM alerts WHERE id = ?').get(id) as Record<string, unknown>;
  res.json(rowToAlert(row));
});

app.post('/api/panic', (req, res) => {
  const b = req.body ?? {};
  const lat = b.lat != null ? Number(b.lat) : null;
  const lng = b.lng != null ? Number(b.lng) : null;
  const loc =
    lat != null && lng != null && Number.isFinite(lat) && Number.isFinite(lng)
      ? `${lat.toFixed(4)}, ${lng.toFixed(4)}`
      : 'unknown';
  const description = String(b.message ?? '').trim()
    ? String(b.message)
    : `Intrusion / panic reported by farmer. Last known coordinates: ${loc}. Authorities should verify GPS trace.`;

  const id = nextAlertId(db);
  const ts = new Date().toISOString();
  db.prepare(
    `INSERT INTO alerts (id, tree_id, type, status, timestamp, description) VALUES (?, ?, ?, ?, ?, ?)`,
  ).run(id, null, 'Theft Attempt', 'Investigating', ts, description);

  const row = db.prepare('SELECT * FROM alerts WHERE id = ?').get(id) as Record<string, unknown>;
  res.status(201).json(rowToAlert(row));
});

app.listen(PORT, () => {
  console.log(`Gandha-Siri API listening on http://localhost:${PORT}`);
});
