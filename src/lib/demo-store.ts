import 'server-only';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { seedCategories, seedPackages } from './seed';
import type {
  BlockedDate,
  Booking,
  Category,
  Inquiry,
  Package,
  ReferenceImage,
} from './types';

export interface DemoDb {
  categories: Category[];
  packages: Package[];
  bookings: Booking[];
  references: ReferenceImage[];
  blocked_dates: BlockedDate[];
  inquiries: Inquiry[];
  secret: string;
}

const DATA_DIR = path.join(process.cwd(), '.data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

let cache: DemoDb | null = null;
let writeQueue: Promise<void> = Promise.resolve();

function freshDb(): DemoDb {
  return {
    categories: structuredClone(seedCategories),
    packages: structuredClone(seedPackages),
    bookings: [],
    references: [],
    blocked_dates: [],
    inquiries: [],
    secret: crypto.randomBytes(32).toString('hex'),
  };
}

export function getDb(): DemoDb {
  if (cache) return cache;
  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (fs.existsSync(DB_FILE)) {
    try {
      cache = JSON.parse(fs.readFileSync(DB_FILE, 'utf8')) as DemoDb;
      return cache;
    } catch {
      // corrupted file: reseed rather than crash the storefront
    }
  }
  cache = freshDb();
  fs.writeFileSync(DB_FILE, JSON.stringify(cache, null, 2));
  return cache;
}

export function persist(): Promise<void> {
  const snapshot = JSON.stringify(getDb(), null, 2);
  writeQueue = writeQueue.then(() => {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    const tmp = DB_FILE + '.tmp';
    fs.writeFileSync(tmp, snapshot);
    fs.renameSync(tmp, DB_FILE);
  });
  return writeQueue;
}

export function uid(prefix: string): string {
  return `${prefix}-${crypto.randomBytes(8).toString('hex')}`;
}

export function uploadsDir(kind: 'uploads' | 'references'): string {
  const dir = path.join(DATA_DIR, kind);
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}