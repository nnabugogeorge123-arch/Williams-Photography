import 'server-only';
import fs from 'fs';
import os from 'os';
import path from 'path';
import crypto from 'crypto';
import { seedCategories, seedPackages, seedSiteContent } from './seed';
import type {
  BlockedDate,
  Booking,
  Category,
  Inquiry,
  Package,
  ReferenceImage,
  SiteContent,
} from './types';

export interface DemoDb {
  categories: Category[];
  packages: Package[];
  bookings: Booking[];
  references: ReferenceImage[];
  blocked_dates: BlockedDate[];
  inquiries: Inquiry[];
  site?: SiteContent;
}

// Vercel's deployment bundle (/var/task) is read-only; only /tmp is writable.
const DATA_DIR = process.env.VERCEL
  ? path.join(os.tmpdir(), 'williams-photography-data')
  : path.join(process.cwd(), '.data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

let cache: DemoDb | null = null;
let writeQueue: Promise<void> = Promise.resolve();
let diskOk = true;
const memoryFiles = new Map<string, Buffer>();

function ensureDir(dir: string): boolean {
  try {
    fs.mkdirSync(dir, { recursive: true });
    return true;
  } catch {
    return false;
  }
}

function freshDb(): DemoDb {
  return {
    categories: structuredClone(seedCategories),
    packages: structuredClone(seedPackages),
    bookings: [],
    references: [],
    blocked_dates: [],
    inquiries: [],
    site: structuredClone(seedSiteContent),
  };
}

export function getDb(): DemoDb {
  if (cache) return cache;
  if (diskOk && ensureDir(DATA_DIR)) {
    try {
      if (fs.existsSync(DB_FILE)) {
        cache = JSON.parse(fs.readFileSync(DB_FILE, 'utf8')) as DemoDb;
        if (!cache.site) cache.site = structuredClone(seedSiteContent);
        return cache;
      }
    } catch {
      // corrupted or unreadable file: reseed rather than crash the storefront
    }
  } else {
    diskOk = false;
  }
  cache = freshDb();
  if (diskOk) {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(cache, null, 2));
    } catch {
      diskOk = false;
    }
  }
  return cache;
}

export function persist(): Promise<void> {
  if (!diskOk) return Promise.resolve();
  const snapshot = JSON.stringify(getDb(), null, 2);
  writeQueue = writeQueue.then(() => {
    try {
      fs.mkdirSync(DATA_DIR, { recursive: true });
      const tmp = DB_FILE + '.tmp';
      fs.writeFileSync(tmp, snapshot);
      fs.renameSync(tmp, DB_FILE);
    } catch {
      diskOk = false;
    }
  });
  return writeQueue;
}

export function uid(prefix: string): string {
  return `${prefix}-${crypto.randomBytes(8).toString('hex')}`;
}

function uploadKey(kind: 'uploads' | 'references', relPath: string): string {
  return `${kind}/${relPath}`;
}

/** Writes an uploaded file to disk when possible, otherwise keeps it in memory. */
export function writeUpload(kind: 'uploads' | 'references', relPath: string, buffer: Buffer): void {
  const key = uploadKey(kind, relPath);
  if (diskOk) {
    const full = path.join(DATA_DIR, kind, relPath);
    if (ensureDir(path.dirname(full))) {
      try {
        fs.writeFileSync(full, buffer);
        return;
      } catch {
        diskOk = false;
      }
    } else {
      diskOk = false;
    }
  }
  memoryFiles.set(key, buffer);
}

export function readUpload(kind: 'uploads' | 'references', relPath: string): Buffer | null {
  const key = uploadKey(kind, relPath);
  const inMemory = memoryFiles.get(key);
  if (inMemory) return inMemory;
  try {
    const full = path.join(DATA_DIR, kind, relPath);
    if (fs.existsSync(full)) return fs.readFileSync(full);
  } catch {
    // unreadable disk: treat as missing
  }
  return null;
}