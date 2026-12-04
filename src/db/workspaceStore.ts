import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'careernova.db');

let dbInstance: DatabaseSync | null = null;

export function getWorkspaceDb(customPath?: string): DatabaseSync {
  if (customPath) {
    const dir = path.dirname(customPath);
    if (customPath !== ':memory:' && !fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    const db = new DatabaseSync(customPath);
    initSchema(db);
    return db;
  }

  if (!dbInstance) {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    dbInstance = new DatabaseSync(DB_PATH);
    dbInstance.exec('PRAGMA journal_mode = WAL;');
    initSchema(dbInstance);
  }
  return dbInstance;
}

function initSchema(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS workspaces (
      client_id TEXT PRIMARY KEY,
      state_json TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);
}

export function isValidClientId(clientId: string): boolean {
  return typeof clientId === 'string' && /^[a-zA-Z0-9_-]{4,80}$/.test(clientId);
}

export function validateWorkspacePayload(payload: unknown): { valid: boolean; error?: string } {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return { valid: false, error: 'Workspace payload must be a JSON object.' };
  }
  const obj = payload as Record<string, unknown>;
  if (!obj.profile || typeof obj.profile !== 'object') {
    return { valid: false, error: 'Workspace payload must include a valid student profile.' };
  }
  const profile = obj.profile as Record<string, unknown>;
  if (typeof profile.name !== 'string' || profile.name.trim().length === 0 || profile.name.length > 120) {
    return { valid: false, error: 'Student name is required and must be under 120 characters.' };
  }
  if (!Array.isArray(obj.roadmap) || !Array.isArray(obj.projects)) {
    return { valid: false, error: 'Workspace payload must include roadmap and projects arrays.' };
  }
  return { valid: true };
}

export function getSavedWorkspace(clientId: string, db: DatabaseSync = getWorkspaceDb()): { state: unknown; updatedAt: string } | null {
  if (!isValidClientId(clientId)) {
    throw new Error('INVALID_CLIENT_ID');
  }
  const stmt = db.prepare('SELECT state_json, updated_at FROM workspaces WHERE client_id = ?');
  const row = stmt.get(clientId) as { state_json: string; updated_at: string } | undefined;
  if (!row) return null;
  return {
    state: JSON.parse(row.state_json),
    updatedAt: row.updated_at,
  };
}

export function upsertSavedWorkspace(clientId: string, state: unknown, db: DatabaseSync = getWorkspaceDb()): string {
  if (!isValidClientId(clientId)) {
    throw new Error('INVALID_CLIENT_ID');
  }
  const validation = validateWorkspacePayload(state);
  if (!validation.valid) {
    throw new Error(validation.error || 'INVALID_WORKSPACE_PAYLOAD');
  }
  const now = new Date().toISOString();
  const stmt = db.prepare(`
    INSERT INTO workspaces (client_id, state_json, updated_at)
    VALUES (?, ?, ?)
    ON CONFLICT(client_id) DO UPDATE SET
      state_json = excluded.state_json,
      updated_at = excluded.updated_at
  `);
  stmt.run(clientId, JSON.stringify(state), now);
  return now;
}

export function deleteSavedWorkspace(clientId: string, db: DatabaseSync = getWorkspaceDb()): boolean {
  if (!isValidClientId(clientId)) {
    throw new Error('INVALID_CLIENT_ID');
  }
  const stmt = db.prepare('DELETE FROM workspaces WHERE client_id = ?');
  const result = stmt.run(clientId);
  return result.changes > 0;
}
