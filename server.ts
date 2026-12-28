import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = __dirname;
const DATA_DIR = path.resolve(ROOT_DIR, 'data');
const UPLOAD_DIR = path.resolve(DATA_DIR, 'uploads');
const DB_PATH = path.resolve(DATA_DIR, 'elqavere-db.json');

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours
const RATE_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_LOGIN_ATTEMPTS = 10;

const ALLOWED_COLLECTIONS = [
  'leads',
  'clients',
  'projects',
  'project_updates',
  'transactions',
  'portfolio_projects',
  'services',
  'pricing_packages',
  'testimonials',
  'faqs',
  'activity_logs',
] as const;

type CollectionName = (typeof ALLOWED_COLLECTIONS)[number];

interface AuthState {
  password_hash: string | null;
  password_salt: string | null;
  updated_at: string | null;
  updated_by: string | null;
}

interface GenericRecord {
  id: string;
  created_at?: string;
  updated_at?: string;
  [key: string]: unknown;
}

interface DatabaseSchema {
  version: number;
  auth: AuthState;
  settings: GenericRecord | null;
  leads: GenericRecord[];
  clients: GenericRecord[];
  projects: GenericRecord[];
  project_updates: GenericRecord[];
  transactions: GenericRecord[];
  portfolio_projects: GenericRecord[];
  services: GenericRecord[];
  pricing_packages: GenericRecord[];
  testimonials: GenericRecord[];
  faqs: GenericRecord[];
  activity_logs: GenericRecord[];
}

interface SessionInfo {
  tokenHash: string;
  createdAt: number;
  expiresAt: number;
  label: string;
}

interface RateEntry {
  count: number;
  resetAt: number;
}

function createEmptyDb(): DatabaseSchema {
  return {
    version: 1,
    auth: {
      password_hash: null,
      password_salt: null,
      updated_at: null,
      updated_by: null,
    },
    settings: null,
    leads: [],
    clients: [],
    projects: [],
    project_updates: [],
    transactions: [],
    portfolio_projects: [],
    services: [],
    pricing_packages: [],
    testimonials: [],
    faqs: [],
    activity_logs: [],
  };
}

function ensureDirs(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
  }
  if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true, mode: 0o700 });
  }
}

function loadDb(): DatabaseSchema {
  ensureDirs();
  if (!fs.existsSync(DB_PATH)) {
    const initial = createEmptyDb();
    saveDb(initial);
    return initial;
  }
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<DatabaseSchema>;
    const base = createEmptyDb();
    return {
      version: typeof parsed.version === 'number' ? parsed.version : 1,
      auth: {
        password_hash: typeof parsed.auth?.password_hash === 'string' ? parsed.auth.password_hash : null,
        password_salt: typeof parsed.auth?.password_salt === 'string' ? parsed.auth.password_salt : null,
        updated_at: typeof parsed.auth?.updated_at === 'string' ? parsed.auth.updated_at : null,
        updated_by: typeof parsed.auth?.updated_by === 'string' ? parsed.auth.updated_by : null,
      },
      settings: parsed.settings && typeof parsed.settings === 'object' ? (parsed.settings as GenericRecord) : null,
      leads: Array.isArray(parsed.leads) ? (parsed.leads as GenericRecord[]) : base.leads,
      clients: Array.isArray(parsed.clients) ? (parsed.clients as GenericRecord[]) : base.clients,
      projects: Array.isArray(parsed.projects) ? (parsed.projects as GenericRecord[]) : base.projects,
      project_updates: Array.isArray(parsed.project_updates)
        ? (parsed.project_updates as GenericRecord[])
        : base.project_updates,
      transactions: Array.isArray(parsed.transactions)
        ? (parsed.transactions as GenericRecord[])
        : base.transactions,
      portfolio_projects: Array.isArray(parsed.portfolio_projects)
        ? (parsed.portfolio_projects as GenericRecord[])
        : base.portfolio_projects,
      services: Array.isArray(parsed.services) ? (parsed.services as GenericRecord[]) : base.services,
      pricing_packages: Array.isArray(parsed.pricing_packages)
        ? (parsed.pricing_packages as GenericRecord[])
        : base.pricing_packages,
      testimonials: Array.isArray(parsed.testimonials)
        ? (parsed.testimonials as GenericRecord[])
        : base.testimonials,
      faqs: Array.isArray(parsed.faqs) ? (parsed.faqs as GenericRecord[]) : base.faqs,
      activity_logs: Array.isArray(parsed.activity_logs)
        ? (parsed.activity_logs as GenericRecord[])
        : base.activity_logs,
    };
  } catch {
    const initial = createEmptyDb();
    saveDb(initial);
    return initial;
  }
}

function saveDb(data: DatabaseSchema): void {
  ensureDirs();
  const tmpPath = `${DB_PATH}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), { encoding: 'utf8', mode: 0o600 });
  fs.renameSync(tmpPath, DB_PATH);
}

let db: DatabaseSchema = loadDb();

const sessions = new Map<string, SessionInfo>();
const loginAttempts = new Map<string, RateEntry>();

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function hashPassword(password: string, saltHex?: string): { hash: string; salt: string } {
  const salt = saltHex || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { hash: derived, salt };
}

function timingSafeCompareHex(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'hex');
  const bufB = Buffer.from(b, 'hex');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function timingSafeCompareText(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function getEnvPassword(): string {
  const raw = process.env.ADMIN_PASSWORD;
  return typeof raw === 'string' && raw.trim().length > 0 ? raw : '';
}

function getPasswordSource(): 'env' | 'db' | 'unclaimed' {
  if (db.auth.password_hash && db.auth.password_salt) return 'db';
  if (getEnvPassword()) return 'env';
  return 'unclaimed';
}

function verifyPassword(candidate: string): boolean {
  if (db.auth.password_hash && db.auth.password_salt) {
    const { hash } = hashPassword(candidate, db.auth.password_salt);
    return timingSafeCompareHex(hash, db.auth.password_hash);
  }
  const envPass = getEnvPassword();
  if (envPass) {
    return timingSafeCompareText(candidate, envPass);
  }
  return false;
}

function cleanupExpiredSessions(): void {
  const now = Date.now();
  for (const [key, info] of sessions.entries()) {
    if (info.expiresAt <= now) {
      sessions.delete(key);
    }
  }
  for (const [ip, entry] of loginAttempts.entries()) {
    if (entry.resetAt <= now) {
      loginAttempts.delete(ip);
    }
  }
}

setInterval(cleanupExpiredSessions, 5 * 60 * 1000).unref();

function issueSession(label: string): { token: string; expiresAt: string } {
  const token = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashToken(token);
  const now = Date.now();
  const expiresAt = now + SESSION_TTL_MS;
  sessions.set(tokenHash, {
    tokenHash,
    createdAt: now,
    expiresAt,
    label,
  });
  return {
    token,
    expiresAt: new Date(expiresAt).toISOString(),
  };
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || typeof header !== 'string') return null;
  if (!header.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  return token.length > 0 ? token : null;
}

function requireAdminAuth(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!token) {
    res.status(401).json({ error: 'Sesi admin diperlukan. Silakan masuk terlebih dahulu.' });
    return;
  }
  const tokenHash = hashToken(token);
  const info = sessions.get(tokenHash);
  if (!info || info.expiresAt <= Date.now()) {
    if (info) sessions.delete(tokenHash);
    res.status(401).json({ error: 'Sesi admin telah berakhir. Silakan masuk kembali.' });
    return;
  }
  res.locals.sessionTokenHash = tokenHash;
  next();
}

function getClientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket.remoteAddress || 'unknown';
}

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || entry.resetAt <= now) {
    return true;
  }
  return entry.count < MAX_LOGIN_ATTEMPTS;
}

function recordFailedAttempt(ip: string): void {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || entry.resetAt <= now) {
    loginAttempts.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
  } else {
    entry.count += 1;
  }
}

function clearRateLimit(ip: string): void {
  loginAttempts.delete(ip);
}

function safeString(value: unknown, maxLen = 500): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function safeOptionalHttpUrl(value: unknown): string | null {
  const str = safeString(value, 500);
  if (!str) return null;
  const candidate = /^https?:\/\//i.test(str) ? str : `https://${str}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

function safeStringArray(value: unknown, maxItems = 30, maxLen = 200): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((v): v is string => typeof v === 'string')
    .map((v) => v.trim().slice(0, maxLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

function safeNumber(value: unknown, min = 0, max = 1_000_000_000_000): number {
  const num = Number(value);
  if (!Number.isFinite(num)) return min;
  return Math.min(max, Math.max(min, num));
}

function appendLog(action: string, entityType: string, entityId: string | null, details: string): void {
  const entry: GenericRecord = {
    id: crypto.randomUUID(),
    actor_id: 'admin-local',
    actor_email: 'admin@elqavere.studio',
    actor_role: 'super_admin',
    action: safeString(action, 60),
    entity_type: safeString(entityType, 60),
    entity_id: entityId ? safeString(entityId, 120) : null,
    details: safeString(details, 500),
    created_at: new Date().toISOString(),
  };
  db.activity_logs.unshift(entry);
  if (db.activity_logs.length > 500) {
    db.activity_logs = db.activity_logs.slice(0, 500);
  }
}

function isCollectionName(value: string): value is CollectionName {
  return (ALLOWED_COLLECTIONS as readonly string[]).includes(value);
}

function sanitizeSettings(body: Record<string, unknown>): GenericRecord {
  return {
    id: 'default',
    brand_name: safeString(body.brand_name, 80) || 'ELQAVERE',
    brand_descriptor: safeString(body.brand_descriptor, 80) || 'DIGITAL STUDIO',
    tagline: safeString(body.tagline, 240),
    brand_description: safeString(body.brand_description, 1500),
    whatsapp_display: safeString(body.whatsapp_display, 40),
    whatsapp_number: safeString(body.whatsapp_number, 32).replace(/\D/g, ''),
    instagram_handle: safeString(body.instagram_handle, 80),
    instagram_url: safeOptionalHttpUrl(body.instagram_url) || 'https://instagram.com/elqavere.studio',
    email: safeString(body.email, 160),
    location: safeString(body.location, 160),
    footer_note: safeString(body.footer_note, 300),
    seo_title: safeString(body.seo_title, 160),
    seo_description: safeString(body.seo_description, 400),
    updated_at: new Date().toISOString(),
  };
}

function safeRestoreCollection(
  collection: CollectionName,
  rawList: unknown,
  limit: number,
  fallback: GenericRecord[],
): GenericRecord[] {
  if (!Array.isArray(rawList)) return fallback;
  return rawList
    .filter((item): item is Record<string, unknown> => typeof item === 'object' && item !== null)
    .slice(0, limit)
    .map((item) => {
      const rawId = typeof item.id === 'string' ? item.id.trim() : '';
      const validId = /^[a-zA-Z0-9_-]{1,120}$/.test(rawId) ? rawId : crypto.randomUUID();
      const rawCreated = typeof item.created_at === 'string' ? item.created_at.trim() : '';
      const validCreated = !Number.isNaN(Date.parse(rawCreated)) ? rawCreated : new Date().toISOString();
      return sanitizeRecordForCollection(collection, item, { id: validId, created_at: validCreated });
    });
}

function sanitizeRecordForCollection(
  collection: CollectionName,
  input: Record<string, unknown>,
  existing?: GenericRecord,
): GenericRecord {
  const now = new Date().toISOString();
  const base: GenericRecord = {
    id: existing?.id || crypto.randomUUID(),
    created_at: existing?.created_at || now,
    updated_at: now,
  };

  switch (collection) {
    case 'leads':
      return {
        ...base,
        request_code: safeString(input.request_code ?? existing?.request_code, 40) || `ELQ-${Date.now()}`,
        full_name: safeString(input.full_name ?? existing?.full_name, 140),
        business_name: safeString(input.business_name ?? existing?.business_name, 160),
        whatsapp_number: safeString(input.whatsapp_number ?? existing?.whatsapp_number, 32),
        email: safeString(input.email ?? existing?.email, 160).toLowerCase(),
        location: safeString(input.location ?? existing?.location, 160),
        instagram_url:
          input.instagram_url !== undefined
            ? safeOptionalHttpUrl(input.instagram_url)
            : (existing?.instagram_url ?? null),
        website_type: safeString(input.website_type ?? existing?.website_type, 100) || 'Company Profile',
        objectives:
          input.objectives !== undefined
            ? safeStringArray(input.objectives)
            : ((existing?.objectives as string[]) || []),
        budget_range: safeString(input.budget_range ?? existing?.budget_range, 100),
        target_completion:
          input.target_completion !== undefined
            ? safeString(input.target_completion, 40) || null
            : (existing?.target_completion ?? null),
        required_features:
          input.required_features !== undefined
            ? safeStringArray(input.required_features)
            : ((existing?.required_features as string[]) || []),
        reference_url:
          input.reference_url !== undefined
            ? safeOptionalHttpUrl(input.reference_url)
            : (existing?.reference_url ?? null),
        description: safeString(input.description ?? existing?.description, 4000),
        attachment_url: existing?.attachment_url ?? null,
        attachment_name:
          input.attachment_name !== undefined
            ? safeString(input.attachment_name, 200) || null
            : (existing?.attachment_name ?? null),
        status: safeString(input.status ?? existing?.status, 40) || 'New Lead',
        assigned_pic:
          input.assigned_pic !== undefined
            ? safeString(input.assigned_pic, 120) || null
            : (existing?.assigned_pic ?? null),
        internal_notes:
          input.internal_notes !== undefined
            ? safeString(input.internal_notes, 2000) || null
            : (existing?.internal_notes ?? null),
      };
    case 'clients':
      return {
        ...base,
        full_name: safeString(input.full_name ?? existing?.full_name, 140),
        business_name: safeString(input.business_name ?? existing?.business_name, 160),
        email: safeString(input.email ?? existing?.email, 160).toLowerCase(),
        whatsapp_number: safeString(input.whatsapp_number ?? existing?.whatsapp_number, 32),
        location: safeString(input.location ?? existing?.location, 160) || null,
        instagram_url:
          input.instagram_url !== undefined
            ? safeOptionalHttpUrl(input.instagram_url)
            : (existing?.instagram_url ?? null),
        consultation_history: safeString(input.consultation_history ?? existing?.consultation_history, 3000) || null,
        internal_notes: safeString(input.internal_notes ?? existing?.internal_notes, 2000) || null,
        source_lead_id: safeString(input.source_lead_id ?? existing?.source_lead_id, 100) || null,
      };
    case 'projects':
      return {
        ...base,
        project_code: safeString(input.project_code ?? existing?.project_code, 40) || `PRJ-${Date.now().toString().slice(-6)}`,
        title: safeString(input.title ?? existing?.title, 180),
        client_id: safeString(input.client_id ?? existing?.client_id, 100) || null,
        client_name: safeString(input.client_name ?? existing?.client_name, 160) || null,
        service_type: safeString(input.service_type ?? existing?.service_type, 100) || 'Company Profile',
        status: safeString(input.status ?? existing?.status, 40) || 'Discovery',
        progress: safeNumber(input.progress ?? existing?.progress ?? 0, 0, 100),
        contract_value: safeNumber(input.contract_value ?? existing?.contract_value ?? 0, 0, 100_000_000_000),
        deadline: safeString(input.deadline ?? existing?.deadline, 40) || null,
        assigned_developer: safeString(input.assigned_developer ?? existing?.assigned_developer, 120) || null,
        assigned_marketing: safeString(input.assigned_marketing ?? existing?.assigned_marketing, 120) || null,
        notes: safeString(input.notes ?? existing?.notes, 3000) || null,
        live_url:
          input.live_url !== undefined
            ? safeOptionalHttpUrl(input.live_url)
            : (existing?.live_url ?? null),
      };
    case 'project_updates':
      return {
        ...base,
        project_id: safeString(input.project_id ?? existing?.project_id, 100),
        author_name: safeString(input.author_name ?? existing?.author_name, 120) || 'Admin',
        summary: safeString(input.summary ?? existing?.summary, 1500),
        progress_snapshot: safeNumber(input.progress_snapshot ?? existing?.progress_snapshot ?? 0, 0, 100),
      };
    case 'transactions': {
      const rawDate = safeString(input.transaction_date ?? existing?.transaction_date, 20);
      const validDate = /^\d{4}-\d{2}-\d{2}$/.test(rawDate) ? rawDate : now.slice(0, 10);
      const txType = input.type === 'expense' ? 'expense' : input.type === 'income' ? 'income' : (existing?.type === 'expense' ? 'expense' : 'income');
      return {
        ...base,
        transaction_date: validDate,
        month_key: validDate.slice(0, 7),
        type: txType,
        category: safeString(input.category ?? existing?.category, 80) || (txType === 'income' ? 'Pembayaran Proyek' : 'Operasional'),
        description: safeString(input.description ?? existing?.description, 400),
        amount: safeNumber(input.amount ?? existing?.amount ?? 0, 0, 100_000_000_000),
        client_name: safeString(input.client_name ?? existing?.client_name, 160) || null,
        project_id: safeString(input.project_id ?? existing?.project_id, 100) || null,
        payment_status: input.payment_status === 'pending' ? 'pending' : 'paid',
      };
    }
    case 'portfolio_projects': {
      const rawUrl = safeString(input.cover_image_url ?? existing?.cover_image_url, 600);
      const safeCoverUrl = rawUrl.startsWith('/api/uploads/') ? rawUrl : safeOptionalHttpUrl(rawUrl);
      return {
        ...base,
        slug: safeString(input.slug ?? existing?.slug, 140),
        title: safeString(input.title ?? existing?.title, 160),
        category: safeString(input.category ?? existing?.category, 60) || 'Company Profile',
        project_label: safeString(input.project_label ?? existing?.project_label, 40) || 'Concept Project',
        summary: safeString(input.summary ?? existing?.summary, 500),
        description: safeString(input.description ?? existing?.description, 4000),
        challenge: safeString(input.challenge ?? existing?.challenge, 2000) || null,
        solution: safeString(input.solution ?? existing?.solution, 2000) || null,
        features:
          input.features !== undefined
            ? safeStringArray(input.features)
            : ((existing?.features as string[]) || []),
        tech_notes:
          input.tech_notes !== undefined
            ? safeStringArray(input.tech_notes)
            : ((existing?.tech_notes as string[]) || []),
        cover_image_key: safeString(input.cover_image_key ?? existing?.cover_image_key, 80) || null,
        cover_image_url: safeCoverUrl,
        gallery_urls:
          input.gallery_urls !== undefined
            ? safeStringArray(input.gallery_urls, 12, 500)
            : ((existing?.gallery_urls as string[]) || []),
        live_demo_url:
          input.live_demo_url !== undefined
            ? safeOptionalHttpUrl(input.live_demo_url)
            : (existing?.live_demo_url ?? null),
        is_featured: Boolean(input.is_featured ?? existing?.is_featured ?? false),
        is_published: input.is_published !== undefined ? Boolean(input.is_published) : (existing?.is_published ?? true),
        display_order: safeNumber(input.display_order ?? existing?.display_order ?? 1, 1, 999),
      };
    }
    case 'services':
      return {
        ...base,
        slug: safeString(input.slug ?? existing?.slug, 140),
        title: safeString(input.title ?? existing?.title, 160),
        short_description: safeString(input.short_description ?? existing?.short_description, 400),
        description: safeString(input.description ?? existing?.description, 3000),
        benefits:
          input.benefits !== undefined
            ? safeStringArray(input.benefits)
            : ((existing?.benefits as string[]) || []),
        features:
          input.features !== undefined
            ? safeStringArray(input.features)
            : ((existing?.features as string[]) || []),
        complexity: safeString(input.complexity ?? existing?.complexity, 40) || 'Standard',
        starting_price_note: safeString(input.starting_price_note ?? existing?.starting_price_note, 180),
        image_key: safeString(input.image_key ?? existing?.image_key, 80) || null,
        image_url:
          input.image_url !== undefined ? safeOptionalHttpUrl(input.image_url) : (existing?.image_url ?? null),
        is_active: input.is_active !== undefined ? Boolean(input.is_active) : (existing?.is_active ?? true),
        display_order: safeNumber(input.display_order ?? existing?.display_order ?? 1, 1, 999),
      };
    case 'pricing_packages':
      return {
        ...base,
        code: safeString(input.code ?? existing?.code, 40),
        name: safeString(input.name ?? existing?.name, 120),
        audience: safeString(input.audience ?? existing?.audience, 300),
        description: safeString(input.description ?? existing?.description, 1000),
        price_label: safeString(input.price_label ?? existing?.price_label, 120),
        price_note: safeString(input.price_note ?? existing?.price_note, 300),
        pages_included: safeString(input.pages_included ?? existing?.pages_included, 180),
        admin_dashboard: safeString(input.admin_dashboard ?? existing?.admin_dashboard, 180),
        revisions: safeString(input.revisions ?? existing?.revisions, 120),
        timeline: safeString(input.timeline ?? existing?.timeline, 120),
        domain_info: safeString(input.domain_info ?? existing?.domain_info, 180),
        hosting_info: safeString(input.hosting_info ?? existing?.hosting_info, 180),
        maintenance_info: safeString(input.maintenance_info ?? existing?.maintenance_info, 180),
        additional_costs: safeString(input.additional_costs ?? existing?.additional_costs, 240),
        features:
          input.features !== undefined
            ? safeStringArray(input.features)
            : ((existing?.features as string[]) || []),
        is_popular: Boolean(input.is_popular ?? existing?.is_popular ?? false),
        is_active: input.is_active !== undefined ? Boolean(input.is_active) : (existing?.is_active ?? true),
        display_order: safeNumber(input.display_order ?? existing?.display_order ?? 1, 1, 999),
      };
    case 'testimonials':
      return {
        ...base,
        client_name: safeString(input.client_name ?? existing?.client_name, 140),
        client_role: safeString(input.client_role ?? existing?.client_role, 140),
        company_name: safeString(input.company_name ?? existing?.company_name, 160),
        quote: safeString(input.quote ?? existing?.quote, 1500),
        outcome: safeString(input.outcome ?? existing?.outcome, 300) || null,
        is_published: input.is_published !== undefined ? Boolean(input.is_published) : (existing?.is_published ?? true),
      };
    case 'faqs':
      return {
        ...base,
        question: safeString(input.question ?? existing?.question, 400),
        answer: safeString(input.answer ?? existing?.answer, 2000),
        category: safeString(input.category ?? existing?.category, 80) || 'Umum',
        display_order: safeNumber(input.display_order ?? existing?.display_order ?? 1, 1, 999),
        is_published: input.is_published !== undefined ? Boolean(input.is_published) : (existing?.is_published ?? true),
      };
    case 'activity_logs':
      return {
        ...base,
        actor_id: safeString(input.actor_id, 80) || 'admin-local',
        actor_email: safeString(input.actor_email, 160) || 'admin@elqavere.studio',
        actor_role: safeString(input.actor_role, 40) || 'super_admin',
        action: safeString(input.action, 60),
        entity_type: safeString(input.entity_type, 60),
        entity_id: safeString(input.entity_id, 120) || null,
        details: safeString(input.details, 500) || null,
      };
  }
}

function getMonthKeyFromDate(dateStr: unknown): string | null {
  if (typeof dateStr !== 'string' || dateStr.length < 7) return null;
  const candidate = dateStr.slice(0, 7);
  return /^\d{4}-\d{2}$/.test(candidate) ? candidate : null;
}

function getCurrentMonthKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

function computeAvailableMonths(): string[] {
  const set = new Set<string>([getCurrentMonthKey()]);
  // Always offer the last 6 months in the dropdown so reports are easy to browse
  const now = new Date();
  for (let i = 0; i < 6; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    set.add(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
  }
  for (const l of db.leads) {
    const mk = getMonthKeyFromDate(l.created_at);
    if (mk) set.add(mk);
  }
  for (const c of db.clients) {
    const mk = getMonthKeyFromDate(c.created_at);
    if (mk) set.add(mk);
  }
  for (const p of db.projects) {
    const mk = getMonthKeyFromDate(p.created_at);
    if (mk) set.add(mk);
  }
  for (const t of db.transactions) {
    const mk = getMonthKeyFromDate(t.transaction_date || t.created_at);
    if (mk) set.add(mk);
  }
  return Array.from(set).sort((a, b) => b.localeCompare(a));
}

function computeMonthlySummary(monthKey: string) {
  const leads = db.leads.filter((l) => getMonthKeyFromDate(l.created_at) === monthKey);
  const clients = db.clients.filter((c) => getMonthKeyFromDate(c.created_at) === monthKey);
  const projectsCreated = db.projects.filter((p) => getMonthKeyFromDate(p.created_at) === monthKey);
  const projectsCompleted = db.projects.filter(
    (p) => p.status === 'Completed' && getMonthKeyFromDate(p.updated_at || p.created_at) === monthKey,
  );
  const transactions = db.transactions.filter(
    (t) => getMonthKeyFromDate(t.transaction_date || t.created_at) === monthKey,
  );

  const totalIncome = transactions
    .filter((t) => t.type === 'income' && t.payment_status !== 'pending')
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);
  const pendingIncome = transactions
    .filter((t) => t.type === 'income' && t.payment_status === 'pending')
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);
  const totalExpense = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);
  const projectContractValue = projectsCreated.reduce((sum, p) => sum + Number(p.contract_value || 0), 0);

  const approvedLeads = leads.filter(
    (l) => l.status === 'Approved' || l.status === 'In Progress' || l.status === 'Completed',
  ).length;
  const conversionRate = leads.length > 0 ? Math.round((approvedLeads / leads.length) * 100) : 0;

  const leadsByStatus: Record<string, number> = {};
  const leadsByService: Record<string, number> = {};
  for (const l of leads) {
    const st = String(l.status || 'New Lead');
    const wt = String(l.website_type || 'Lainnya');
    leadsByStatus[st] = (leadsByStatus[st] || 0) + 1;
    leadsByService[wt] = (leadsByService[wt] || 0) + 1;
  }

  const incomeByCategory: Record<string, number> = {};
  const expenseByCategory: Record<string, number> = {};
  for (const t of transactions) {
    const cat = String(t.category || 'Lainnya');
    if (t.type === 'income') {
      incomeByCategory[cat] = (incomeByCategory[cat] || 0) + Number(t.amount || 0);
    } else {
      expenseByCategory[cat] = (expenseByCategory[cat] || 0) + Number(t.amount || 0);
    }
  }

  return {
    month: monthKey,
    generated_at: new Date().toISOString(),
    metrics: {
      total_leads: leads.length,
      approved_leads: approvedLeads,
      conversion_rate: conversionRate,
      new_clients: clients.length,
      projects_started: projectsCreated.length,
      projects_completed: projectsCompleted.length,
      active_projects_total: db.projects.filter((p) => p.status !== 'Completed' && p.status !== 'On Hold').length,
      project_contract_value: projectContractValue,
      total_income: totalIncome,
      pending_income: pendingIncome,
      total_expense: totalExpense,
      net_profit: totalIncome - totalExpense,
    },
    breakdowns: {
      leads_by_status: Object.entries(leadsByStatus).map(([label, count]) => ({ label, count })),
      leads_by_service: Object.entries(leadsByService).map(([label, count]) => ({ label, count })),
      income_by_category: Object.entries(incomeByCategory).map(([label, amount]) => ({ label, amount })),
      expense_by_category: Object.entries(expenseByCategory).map(([label, amount]) => ({ label, amount })),
    },
    records: {
      leads,
      clients,
      projects_started: projectsCreated,
      projects_completed: projectsCompleted,
      transactions,
    },
  };
}

async function startServer(): Promise<void> {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  app.use(express.json({ limit: '8mb' }));

  // Basic security headers for API responses
  app.use('/api', (_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'no-store');
    next();
  });

  // --- Public API ---
  app.get('/api/public/site-data', (_req, res) => {
    res.json({
      settings: db.settings,
      services: db.services
        .filter((s) => s.is_active !== false)
        .sort((a, b) => Number(a.display_order || 1) - Number(b.display_order || 1)),
      portfolio_projects: db.portfolio_projects
        .filter((p) => p.is_published !== false)
        .sort((a, b) => Number(a.display_order || 1) - Number(b.display_order || 1)),
      pricing_packages: db.pricing_packages
        .filter((p) => p.is_active !== false)
        .sort((a, b) => Number(a.display_order || 1) - Number(b.display_order || 1)),
      faqs: db.faqs
        .filter((f) => f.is_published !== false)
        .sort((a, b) => Number(a.display_order || 1) - Number(b.display_order || 1)),
      testimonials: db.testimonials
        .filter((t) => t.is_published !== false)
        .sort((a, b) => String(b.created_at || '').localeCompare(String(a.created_at || ''))),
    });
  });

  app.post('/api/public/leads', (req, res) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const fullName = safeString(body.full_name, 140);
    const businessName = safeString(body.business_name, 160);
    const email = safeString(body.email, 160).toLowerCase();
    const whatsapp = safeString(body.whatsapp_number, 32);

    if (!fullName || !businessName || !email || !whatsapp) {
      res.status(400).json({ error: 'Nama, bisnis, email, dan WhatsApp wajib diisi.' });
      return;
    }

    const record = sanitizeRecordForCollection('leads', {
      ...body,
      status: 'New Lead',
      assigned_pic: null,
      internal_notes: null,
    });
    db.leads.unshift(record);
    appendLog('NEW_LEAD', 'leads', record.id, `Permintaan proyek baru ${record.request_code} dari ${businessName}`);
    saveDb(db);

    res.status(201).json({ id: record.id, request_code: record.request_code });
  });

  // Safe uploaded image serving with strict path confinement
  app.get('/api/uploads/:filename', (req, res) => {
    const filename = path.basename(String(req.params.filename || ''));
    if (!/^[a-zA-Z0-9._-]+$/.test(filename)) {
      res.status(400).json({ error: 'Nama file tidak valid.' });
      return;
    }
    const resolved = path.resolve(UPLOAD_DIR, filename);
    if (!resolved.startsWith(UPLOAD_DIR + path.sep) || !fs.existsSync(resolved)) {
      res.status(404).json({ error: 'File tidak ditemukan.' });
      return;
    }
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.sendFile(resolved);
  });

  // --- Admin Auth API ---
  app.get('/api/admin/status', (_req, res) => {
    const source = getPasswordSource();
    res.json({
      configured: source !== 'unclaimed',
      passwordSource: source,
      passwordUpdatedAt: source === 'db' ? db.auth.updated_at : null,
    });
  });

  app.post('/api/admin/setup', (req, res) => {
    const source = getPasswordSource();
    if (source !== 'unclaimed') {
      res.status(409).json({
        error: 'Sandi admin sudah dikonfigurasi. Silakan masuk dengan sandi yang terdaftar.',
      });
      return;
    }
    const body = (req.body || {}) as { password?: unknown };
    const password = typeof body.password === 'string' ? body.password : '';
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({ error: 'Sandi admin harus antara 8 hingga 128 karakter.' });
      return;
    }

    const { hash, salt } = hashPassword(password);
    db.auth = {
      password_hash: hash,
      password_salt: salt,
      updated_at: new Date().toISOString(),
      updated_by: 'Pengaturan Awal Admin',
    };
    appendLog('SETUP_PASSWORD', 'auth', 'admin-password', 'Sandi admin pertama berhasil dibuat.');
    saveDb(db);

    const session = issueSession('admin-setup');
    res.status(201).json({
      token: session.token,
      expiresAt: session.expiresAt,
      passwordSource: 'db',
      passwordUpdatedAt: db.auth.updated_at,
    });
  });

  app.post('/api/admin/login', (req, res) => {
    const ip = getClientIp(req);
    if (!checkRateLimit(ip)) {
      res.status(429).json({
        error: 'Terlalu banyak percobaan masuk yang gagal. Mohon tunggu 15 menit lalu coba lagi.',
      });
      return;
    }
    const source = getPasswordSource();
    if (source === 'unclaimed') {
      res.status(409).json({
        error: 'Sandi admin belum diatur. Silakan buat sandi admin pertama terlebih dahulu.',
      });
      return;
    }
    const body = (req.body || {}) as { password?: unknown };
    const password = typeof body.password === 'string' ? body.password : '';
    if (!password || !verifyPassword(password)) {
      recordFailedAttempt(ip);
      res.status(401).json({ error: 'Sandi admin tidak sesuai.' });
      return;
    }

    clearRateLimit(ip);
    const session = issueSession('admin-login');
    appendLog('LOGIN', 'auth', 'admin', 'Berhasil masuk ke dashboard admin.');
    saveDb(db);

    res.json({
      token: session.token,
      expiresAt: session.expiresAt,
      passwordSource: source,
      passwordUpdatedAt: source === 'db' ? db.auth.updated_at : null,
    });
  });

  // Protected Admin Routes
  app.use('/api/admin', (req, res, next) => {
    if (req.path === '/status' || req.path === '/setup' || req.path === '/login') {
      next();
      return;
    }
    requireAdminAuth(req, res, next);
  });

  app.get('/api/admin/me', (_req, res) => {
    const source = getPasswordSource();
    res.json({
      profile: {
        id: 'admin-local',
        email: 'admin@elqavere.studio',
        full_name: 'Admin ELQAVERE',
        role: 'super_admin',
        is_active: true,
        created_at: db.auth.updated_at || new Date().toISOString(),
        updated_at: db.auth.updated_at || new Date().toISOString(),
      },
      passwordSource: source,
      passwordUpdatedAt: source === 'db' ? db.auth.updated_at : null,
      activeSessions: sessions.size,
    });
  });

  app.post('/api/admin/logout', (_req, res) => {
    const tokenHash = String(res.locals.sessionTokenHash || '');
    if (tokenHash) sessions.delete(tokenHash);
    appendLog('LOGOUT', 'auth', 'admin', 'Keluar dari dashboard admin.');
    saveDb(db);
    res.json({ ok: true });
  });

  app.post('/api/admin/logout-all', (_req, res) => {
    const currentHash = String(res.locals.sessionTokenHash || '');
    for (const key of sessions.keys()) {
      if (key !== currentHash) sessions.delete(key);
    }
    appendLog('LOGOUT_ALL', 'auth', 'admin', 'Menutup seluruh sesi perangkat lain.');
    saveDb(db);
    res.json({ ok: true, activeSessions: sessions.size });
  });

  app.post('/api/admin/change-password', (req, res) => {
    const body = (req.body || {}) as { currentPassword?: unknown; newPassword?: unknown };
    const currentPassword = typeof body.currentPassword === 'string' ? body.currentPassword : '';
    const newPassword = typeof body.newPassword === 'string' ? body.newPassword : '';

    if (!currentPassword || !verifyPassword(currentPassword)) {
      res.status(401).json({ error: 'Sandi saat ini tidak sesuai.' });
      return;
    }
    if (newPassword.length < 8 || newPassword.length > 128) {
      res.status(400).json({ error: 'Sandi baru harus terdiri dari 8 hingga 128 karakter.' });
      return;
    }
    if (newPassword === currentPassword) {
      res.status(400).json({ error: 'Sandi baru harus berbeda dari sandi saat ini.' });
      return;
    }

    const { hash, salt } = hashPassword(newPassword);
    db.auth = {
      password_hash: hash,
      password_salt: salt,
      updated_at: new Date().toISOString(),
      updated_by: 'Admin ELQAVERE',
    };

    // Revoke all other sessions when password changes
    const currentHash = String(res.locals.sessionTokenHash || '');
    for (const key of sessions.keys()) {
      if (key !== currentHash) sessions.delete(key);
    }

    appendLog('CHANGE_PASSWORD', 'auth', 'admin-password', 'Sandi admin berhasil diperbarui dari dashboard.');
    saveDb(db);

    res.json({
      ok: true,
      passwordSource: 'db',
      passwordUpdatedAt: db.auth.updated_at,
      activeSessions: sessions.size,
    });
  });

  // Upload image endpoint (admin only)
  app.post('/api/admin/upload', (req, res) => {
    const body = (req.body || {}) as { dataUrl?: unknown; fileName?: unknown };
    const dataUrl = typeof body.dataUrl === 'string' ? body.dataUrl : '';
    const match = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
    if (!match) {
      res.status(400).json({ error: 'Format gambar harus JPG, PNG, atau WebP.' });
      return;
    }
    const mime = match[1];
    const buf = Buffer.from(match[2], 'base64');
    if (buf.length > 5 * 1024 * 1024) {
      res.status(400).json({ error: 'Ukuran gambar maksimal 5 MB.' });
      return;
    }
    const ext = mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg';
    const safeName = `img-${Date.now()}-${crypto.randomBytes(6).toString('hex')}.${ext}`;
    const target = path.resolve(UPLOAD_DIR, safeName);
    if (!target.startsWith(UPLOAD_DIR + path.sep)) {
      res.status(400).json({ error: 'Tujuan file tidak valid.' });
      return;
    }
    ensureDirs();
    fs.writeFileSync(target, buf, { mode: 0o600 });
    appendLog('UPLOAD_IMAGE', 'media', safeName, `Mengunggah gambar ${safeString(body.fileName, 120) || safeName}`);
    saveDb(db);
    res.status(201).json({ url: `/api/uploads/${safeName}` });
  });

  // Overview & Monthly Business Summary
  app.get('/api/admin/overview', (_req, res) => {
    const months = computeAvailableMonths();
    const currentMonth = getCurrentMonthKey();
    const currentSummary = computeMonthlySummary(currentMonth);

    // 6-month trend series
    const trend = months
      .slice(0, 6)
      .reverse()
      .map((mk) => {
        const s = computeMonthlySummary(mk);
        return {
          month: mk,
          leads: s.metrics.total_leads,
          income: s.metrics.total_income,
          expense: s.metrics.total_expense,
          profit: s.metrics.net_profit,
        };
      });

    res.json({
      totals: {
        leads: db.leads.length,
        new_leads: db.leads.filter((l) => l.status === 'New Lead').length,
        pending_proposals: db.leads.filter((l) => l.status === 'Proposal Sent' || l.status === 'Negotiation').length,
        clients: db.clients.length,
        active_projects: db.projects.filter((p) => p.status !== 'Completed' && p.status !== 'On Hold').length,
        completed_projects: db.projects.filter((p) => p.status === 'Completed').length,
        total_income_all_time: db.transactions
          .filter((t) => t.type === 'income' && t.payment_status !== 'pending')
          .reduce((sum, t) => sum + Number(t.amount || 0), 0),
        total_expense_all_time: db.transactions
          .filter((t) => t.type === 'expense')
          .reduce((sum, t) => sum + Number(t.amount || 0), 0),
      },
      trend,
      project_statuses: Object.entries(
        db.projects.reduce<Record<string, number>>((acc, p) => {
          const st = String(p.status || 'Discovery');
          acc[st] = (acc[st] || 0) + 1;
          return acc;
        }, {}),
      ).map(([status, count]) => ({ status, count })),
      recent_activities: db.activity_logs.slice(0, 8),
      available_months: months,
      current_month_summary: currentSummary,
    });
  });

  app.get('/api/admin/monthly-summary/months', (_req, res) => {
    res.json({ months: computeAvailableMonths(), current: getCurrentMonthKey() });
  });

  app.get('/api/admin/monthly-summary', (req, res) => {
    const rawMonth = String(req.query.month || getCurrentMonthKey());
    const monthKey = /^\d{4}-\d{2}$/.test(rawMonth) ? rawMonth : getCurrentMonthKey();
    res.json(computeMonthlySummary(monthKey));
  });

  // Settings
  app.get('/api/admin/settings', (_req, res) => {
    res.json({ settings: db.settings });
  });

  app.put('/api/admin/settings', (req, res) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const next = sanitizeSettings(body);
    db.settings = next;
    appendLog('UPDATE_SETTINGS', 'site_settings', 'default', 'Memperbarui pengaturan website.');
    saveDb(db);
    res.json({ settings: next });
  });

  // Generic CRUD for allowed collections
  app.get('/api/admin/records/:collection', (req, res) => {
    const col = String(req.params.collection || '');
    if (!isCollectionName(col)) {
      res.status(400).json({ error: 'Koleksi database tidak dikenal.' });
      return;
    }
    const items = [...db[col]];
    if (col === 'project_updates' && typeof req.query.project_id === 'string') {
      res.json({
        items: items.filter((item) => item.project_id === req.query.project_id),
      });
      return;
    }
    res.json({ items });
  });

  app.post('/api/admin/records/:collection', (req, res) => {
    const col = String(req.params.collection || '');
    if (!isCollectionName(col) || col === 'activity_logs') {
      res.status(400).json({ error: 'Koleksi tidak dapat dimodifikasi langsung.' });
      return;
    }
    const body = (req.body || {}) as Record<string, unknown>;
    const record = sanitizeRecordForCollection(col, body);
    db[col].unshift(record);
    const label = safeString(record.title || record.business_name || record.name || record.client_name || record.question || record.description || record.id, 100);
    appendLog(`CREATE_${col.toUpperCase()}`, col, record.id, label);
    saveDb(db);
    res.status(201).json({ item: record });
  });

  app.put('/api/admin/records/:collection/:id', (req, res) => {
    const col = String(req.params.collection || '');
    const id = String(req.params.id || '');
    if (!isCollectionName(col) || col === 'activity_logs') {
      res.status(400).json({ error: 'Koleksi tidak dapat dimodifikasi langsung.' });
      return;
    }
    const index = db[col].findIndex((item) => item.id === id);
    if (index === -1) {
      res.status(404).json({ error: 'Data tidak ditemukan.' });
      return;
    }
    const body = (req.body || {}) as Record<string, unknown>;
    const updated = sanitizeRecordForCollection(col, body, db[col][index]);
    db[col][index] = updated;
    const label = safeString(updated.title || updated.business_name || updated.name || updated.client_name || updated.question || updated.description || updated.id, 100);
    appendLog(`UPDATE_${col.toUpperCase()}`, col, updated.id, label);
    saveDb(db);
    res.json({ item: updated });
  });

  app.delete('/api/admin/records/:collection/:id', (req, res) => {
    const col = String(req.params.collection || '');
    const id = String(req.params.id || '');
    if (!isCollectionName(col) || col === 'activity_logs') {
      res.status(400).json({ error: 'Koleksi tidak dapat dihapus langsung.' });
      return;
    }
    const index = db[col].findIndex((item) => item.id === id);
    if (index === -1) {
      res.status(404).json({ error: 'Data tidak ditemukan.' });
      return;
    }
    const removed = db[col][index];
    db[col].splice(index, 1);
    const label = safeString(removed.title || removed.business_name || removed.name || removed.client_name || removed.question || removed.description || removed.id, 100);
    appendLog(`DELETE_${col.toUpperCase()}`, col, removed.id, label);
    saveDb(db);
    res.json({ ok: true });
  });

  // Database Management (Stats, Backup, Restore — never exposes or overwrites password hash!)
  app.get('/api/admin/database/stats', (_req, res) => {
    let fileSizeBytes = 0;
    try {
      if (fs.existsSync(DB_PATH)) {
        fileSizeBytes = fs.statSync(DB_PATH).size;
      }
    } catch {
      fileSizeBytes = 0;
    }
    res.json({
      storage_file: 'data/elqavere-db.json',
      file_size_bytes: fileSizeBytes,
      last_updated: db.activity_logs[0]?.created_at || db.auth.updated_at || new Date().toISOString(),
      tables: ALLOWED_COLLECTIONS.map((name) => ({
        name,
        count: db[name].length,
      })),
      has_custom_settings: Boolean(db.settings),
    });
  });

  app.get('/api/admin/database/backup', (_req, res) => {
    const safeBackup = {
      exported_at: new Date().toISOString(),
      version: db.version,
      settings: db.settings,
      leads: db.leads,
      clients: db.clients,
      projects: db.projects,
      project_updates: db.project_updates,
      transactions: db.transactions,
      portfolio_projects: db.portfolio_projects,
      services: db.services,
      pricing_packages: db.pricing_packages,
      testimonials: db.testimonials,
      faqs: db.faqs,
      activity_logs: db.activity_logs,
    };
    appendLog('EXPORT_BACKUP', 'database', 'full-backup', 'Mengunduh cadangan penuh database (JSON).');
    saveDb(db);
    res.setHeader('Content-Disposition', `attachment; filename="elqavere-backup-${new Date().toISOString().slice(0, 10)}.json"`);
    res.json(safeBackup);
  });

  app.post('/api/admin/database/restore', (req, res) => {
    const body = (req.body || {}) as Partial<DatabaseSchema>;
    if (typeof body !== 'object' || body === null) {
      res.status(400).json({ error: 'Format file backup tidak valid.' });
      return;
    }

    // Preserve auth credentials unconditionally!
    const preservedAuth = { ...db.auth };
    const nextDb: DatabaseSchema = {
      version: 1,
      auth: preservedAuth,
      settings:
        body.settings && typeof body.settings === 'object'
          ? sanitizeSettings(body.settings as Record<string, unknown>)
          : db.settings,
      leads: safeRestoreCollection('leads', body.leads, 5000, db.leads),
      clients: safeRestoreCollection('clients', body.clients, 5000, db.clients),
      projects: safeRestoreCollection('projects', body.projects, 5000, db.projects),
      project_updates: safeRestoreCollection('project_updates', body.project_updates, 10000, db.project_updates),
      transactions: safeRestoreCollection('transactions', body.transactions, 10000, db.transactions),
      portfolio_projects: safeRestoreCollection('portfolio_projects', body.portfolio_projects, 500, db.portfolio_projects),
      services: safeRestoreCollection('services', body.services, 200, db.services),
      pricing_packages: safeRestoreCollection('pricing_packages', body.pricing_packages, 50, db.pricing_packages),
      testimonials: safeRestoreCollection('testimonials', body.testimonials, 500, db.testimonials),
      faqs: safeRestoreCollection('faqs', body.faqs, 500, db.faqs),
      activity_logs: db.activity_logs,
    };

    db = nextDb;
    appendLog('RESTORE_BACKUP', 'database', 'full-backup', 'Memulihkan data database dari file cadangan JSON.');
    saveDb(db);
    res.json({ ok: true });
  });

  // Frontend Hosting
  if (IS_PROD) {
    const distDir = path.resolve(ROOT_DIR, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
        watch: null,
      },
      appType: 'spa',
    });
    // Vite 8 middleware injects /@vite/client and unconditionally opens a
    // WebSocket to port 24678 even when hmr/ws are false. Strip only the
    // socket connect call while preserving CSS helpers (updateStyle, etc.).
    app.get('/@vite/client', async (_req, res, next) => {
      try {
        const result = await vite.transformRequest('/@vite/client');
        if (!result?.code) {
          next();
          return;
        }
        const code = result.code
          .replace('console.debug("[vite] connecting...");', '')
          .replace('transport.connect(createHMRHandler(handleMessage));', '/* HMR WebSocket disabled */');
        res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
        res.setHeader('Cache-Control', 'no-store');
        res.send(code);
      } catch (err) {
        next(err);
      }
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ELQAVERE Digital Studio server running on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
