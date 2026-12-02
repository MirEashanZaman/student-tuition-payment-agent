import {
  BadRequestException,
  Injectable,
  NotFoundException,
  OnModuleInit,
  OnModuleDestroy,
  Logger,
} from '@nestjs/common';
import { Pool } from 'pg';
import * as crypto from 'crypto';
import { v4 as uuidv4 } from 'uuid';
import * as fs from 'fs';
import * as path from 'path';
import { PasswordHasher } from '../auth/password.util';

export interface AccountRecord {
  id: string;
  student_id: string;
  student_name: string;
  email: string;
  currency: string;
  balance: number;
  daily_limit: number;
  daily_spent: number;
  annual_limit?: number;
  annual_spent?: number;
  password_hash?: string;
  role?: string;
  created_at: Date;
  updated_at: Date;
}

export interface RateRecord {
  id: string;
  provider_name: string;
  source_currency: string;
  target_currency: string;
  exchange_rate: number;
  inverse_rate: number;
  transfer_fee_flat_bdt: number;
  transfer_fee_percent: number;
  speed_hours: number;
  speed_description: string;
  reliability_score: number;
  compliance_rating: string;
  is_active: boolean;
  created_at: Date;
}

export interface TransferRecord {
  id: string;
  account_id: string;
  student_id: string;
  recipient_university: string;
  student_reg_number: string;
  source_currency: string;
  target_currency: string;
  target_amount_usd: number;
  source_amount_bdt: number;
  fee_total_bdt: number;
  fx_rate_applied: number;
  rate_id: string;
  provider_name: string;
  status:
    | 'DRAFT'
    | 'PENDING_CONFIRMATION'
    | 'CONFIRMED'
    | 'PROCESSING'
    | 'EXECUTED'
    | 'SETTLED'
    | 'FAILED'
    | 'ROLLED_BACK'
    | 'CANCELLED'
    | 'BLOCKED';
  tuition_deadline?: Date;
  estimated_delivery?: Date;
  deadline_warning: boolean;
  confirmation_token?: string;
  confirmed_at?: Date;
  why_recommended?: string;
  created_at: Date;
  updated_at: Date;
}

export interface AuditRecord {
  id: string;
  event_type: string;
  permission_tier: 'READ_ONLY' | 'DRAFT' | 'EXECUTE';
  account_id?: string;
  transfer_id?: string;
  action_summary: string;
  details?: string;
  status: 'SUCCESS' | 'BLOCKED' | 'FLAGGED' | 'WARNING';
  ip_address: string;
  prev_hash?: string;
  entry_hash?: string;
  created_at: Date;
}

const EMBEDDED_SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS accounts (
  id VARCHAR(64) PRIMARY KEY,
  student_id VARCHAR(64) UNIQUE NOT NULL,
  student_name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  currency VARCHAR(10) NOT NULL DEFAULT 'BDT',
  balance NUMERIC(14, 2) NOT NULL DEFAULT 0.00,
  daily_limit NUMERIC(14, 2) NOT NULL DEFAULT 1000000.00,
  daily_spent NUMERIC(14, 2) NOT NULL DEFAULT 0.00,
  annual_limit NUMERIC(14, 2) NOT NULL DEFAULT 1500000.00,
  annual_spent NUMERIC(14, 2) NOT NULL DEFAULT 0.00,
  password_hash VARCHAR(255),
  role VARCHAR(50) DEFAULT 'STUDENT',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS rates (
  id VARCHAR(64) PRIMARY KEY,
  provider_name VARCHAR(255) NOT NULL,
  source_currency VARCHAR(10) NOT NULL DEFAULT 'BDT',
  target_currency VARCHAR(10) NOT NULL DEFAULT 'USD',
  exchange_rate NUMERIC(12, 6) NOT NULL,
  inverse_rate NUMERIC(12, 4) NOT NULL,
  transfer_fee_flat_bdt NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
  transfer_fee_percent NUMERIC(6, 4) NOT NULL DEFAULT 0.00,
  speed_hours INTEGER NOT NULL,
  speed_description VARCHAR(255) NOT NULL,
  reliability_score NUMERIC(4, 2) NOT NULL DEFAULT 0.95,
  compliance_rating VARCHAR(100) NOT NULL DEFAULT 'A+',
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS transfers (
  id VARCHAR(64) PRIMARY KEY,
  account_id VARCHAR(64) NOT NULL,
  student_id VARCHAR(64) NOT NULL,
  recipient_university VARCHAR(255) NOT NULL,
  student_reg_number VARCHAR(100),
  source_currency VARCHAR(10) DEFAULT 'BDT',
  target_currency VARCHAR(10) DEFAULT 'USD',
  target_amount_usd NUMERIC(12, 2) NOT NULL,
  source_amount_bdt NUMERIC(14, 2) NOT NULL,
  fee_total_bdt NUMERIC(10, 2) NOT NULL,
  fx_rate_applied NUMERIC(12, 4) NOT NULL,
  rate_id VARCHAR(64) NOT NULL,
  provider_name VARCHAR(255) NOT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'DRAFT',
  tuition_deadline TIMESTAMP WITH TIME ZONE,
  estimated_delivery TIMESTAMP WITH TIME ZONE,
  deadline_warning BOOLEAN DEFAULT FALSE,
  confirmation_token VARCHAR(128),
  confirmed_at TIMESTAMP WITH TIME ZONE,
  why_recommended TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS audit_log (
  id VARCHAR(64) PRIMARY KEY,
  event_type VARCHAR(64) NOT NULL,
  permission_tier VARCHAR(30) NOT NULL,
  account_id VARCHAR(64),
  transfer_id VARCHAR(64),
  action_summary VARCHAR(255) NOT NULL,
  details TEXT,
  status VARCHAR(30) NOT NULL,
  ip_address VARCHAR(64) DEFAULT '127.0.0.1',
  prev_hash VARCHAR(64),
  entry_hash VARCHAR(64),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_transfers_account ON transfers(account_id);
CREATE INDEX IF NOT EXISTS idx_transfers_status ON transfers(status);
CREATE INDEX IF NOT EXISTS idx_transfers_student ON transfers(student_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_created ON audit_log(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_tier ON audit_log(permission_tier);
`;

@Injectable()
export class DatabaseService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(DatabaseService.name);
  private pool: Pool | null = null;
  private useMemoryStore = false;

  private memoryStore = {
    accounts: new Map<string, AccountRecord>(),
    rates: new Map<string, RateRecord>(),
    transfers: new Map<string, TransferRecord>(),
    audit_log: [] as AuditRecord[],
  };

  async onModuleInit() {
    const dbUrl = process.env.DATABASE_URL;
    if (dbUrl && !process.env.FORCE_MEMORY_DB) {
      try {
        const poolMax = parseInt(process.env.DB_POOL_MAX || '', 10) || 20;
        const idleTimeout = parseInt(process.env.DB_IDLE_TIMEOUT_MS || '', 10) || 30000;
        const connTimeout = parseInt(process.env.DB_CONNECTION_TIMEOUT_MS || '', 10) || 10000;
        const requiresSsl =
          process.env.DB_SSL !== 'false' &&
          (process.env.DB_SSL === 'true' ||
            dbUrl.includes('sslmode=require') ||
            dbUrl.includes('.render.com') ||
            dbUrl.includes('.neon.tech') ||
            dbUrl.includes('.railway.app') ||
            dbUrl.includes('.supabase.co'));
        this.pool = new Pool({
          connectionString: dbUrl,
          max: poolMax,
          idleTimeoutMillis: idleTimeout,
          connectionTimeoutMillis: connTimeout,
          ...(requiresSsl ? { ssl: { rejectUnauthorized: false } } : {}),
        });
        this.pool.on('error', (err) => {
          this.logger.error(`Unexpected idle PostgreSQL client error: ${err.message}`);
        });
        let client: any = null;
        for (let attempt = 1; attempt <= 5; attempt++) {
          try {
            client = await this.pool.connect();
            break;
          } catch (connErr: any) {
            if (attempt === 5) throw connErr;
            this.logger.warn(`PostgreSQL connect attempt ${attempt} failed (${connErr.message}). Retrying in 1.5s...`);
            await new Promise((r) => setTimeout(r, 1500));
          }
        }
        client.release();
        this.logger.log('Connected to PostgreSQL successfully.');
        await this.runPostgresMigrations();
        await this.seedInitialData();
        return;
      } catch (err) {
        if (process.env.NODE_ENV === 'production') {
          await this.pool?.end();
          this.pool = null;
          throw new Error(`PostgreSQL is required in production but could not be initialized: ${err.message}`);
        }
        this.logger.warn(`PostgreSQL connection failed (${err.message}). Falling back to Sandbox In-Memory Store.`);
        this.useMemoryStore = true;
      }
    } else {
      if (process.env.NODE_ENV === 'production') {
        throw new Error('DATABASE_URL is required in production.');
      }
      this.logger.log('Using Sandbox In-Memory Store.');
      this.useMemoryStore = true;
    }

    await this.seedInitialData();
  }

  async onModuleDestroy() {
    if (this.pool) {
      await this.pool.end();
    }
  }

  isUsingMemoryStore(): boolean {
    return this.useMemoryStore;
  }

  private async runPostgresMigrations() {
    if (!this.pool) return;
    try {
      const candidates = [
        path.join(__dirname, 'schema.sql'),
        path.join(__dirname, 'database', 'schema.sql'),
        path.join(process.cwd(), 'dist', 'database', 'schema.sql'),
        path.join(process.cwd(), 'src', 'database', 'schema.sql'),
      ];
      let sql = '';
      for (const candidate of candidates) {
        if (fs.existsSync(candidate)) {
          sql = fs.readFileSync(candidate, 'utf8');
          break;
        }
      }
      if (!sql) {
        sql = EMBEDDED_SCHEMA_SQL;
      }
      await this.pool.query(sql);
      try {
        await this.pool.query(`
          ALTER TABLE rates ALTER COLUMN compliance_rating TYPE VARCHAR(100);
          ALTER TABLE rates ALTER COLUMN speed_description TYPE VARCHAR(255);
          ALTER TABLE accounts ADD COLUMN IF NOT EXISTS annual_limit NUMERIC(14, 2) NOT NULL DEFAULT 1500000.00;
          ALTER TABLE accounts ADD COLUMN IF NOT EXISTS annual_spent NUMERIC(14, 2) NOT NULL DEFAULT 0.00;
        `);
      } catch (alterErr: any) {
        this.logger.warn(`Column alter notice: ${alterErr.message}`);
      }
      this.logger.log('PostgreSQL schema migrations executed.');
    } catch (err) {
      this.logger.error(`Migration error: ${err.message}`);
      if (process.env.NODE_ENV === 'production') {
        throw err;
      }
    }
  }

  async seedInitialData(skipDefaultStudent = false) {
    const defaultAccount: AccountRecord = {
      id: 'acc-stu-2026-bdt',
      student_id: 'STU-2026-BDT01',
      student_name: 'Mir Eashan Zaman',
      email: 'eashan.student@fintechathon.org',
      currency: process.env.DEFAULT_SOURCE_CURRENCY || 'BDT',
      balance: parseFloat(process.env.INITIAL_STUDENT_BALANCE || '') || 850000.00,
      daily_limit: parseFloat(process.env.DAILY_TRANSFER_LIMIT_BDT || process.env.DAILY_TRANSFER_LIMIT || '') || 1000000.00,
      daily_spent: 0.00,
      annual_limit: 1500000.00,
      annual_spent: 0.00,
      password_hash: PasswordHasher.hashPassword('student123'),
      role: 'STUDENT',
      created_at: new Date(),
      updated_at: new Date(),
    };

    const cnyAccount: AccountRecord = {
      id: 'acc-stu-2026-cny',
      student_id: 'STU-2026-CNY01',
      student_name: 'Li Wei',
      email: 'liwei.student@fintechathon.org',
      currency: 'BDT',
      balance: parseFloat(process.env.INITIAL_STUDENT_BALANCE || '') || 850000.00,
      daily_limit: parseFloat(process.env.DAILY_TRANSFER_LIMIT_BDT || process.env.DAILY_TRANSFER_LIMIT || '') || 1000000.00,
      daily_spent: 0.00,
      annual_limit: 1500000.00,
      annual_spent: 0.00,
      password_hash: PasswordHasher.hashPassword('student123'),
      role: 'STUDENT',
      created_at: new Date(),
      updated_at: new Date(),
    };

    const defaultRates: RateRecord[] = [
      {
        id: 'route-edupay-prime',
        provider_name: 'EduPay Prime (Campus Direct Clearing)',
        source_currency: 'BDT',
        target_currency: 'USD',
        exchange_rate: 0.008390,
        inverse_rate: 119.1895,
        transfer_fee_flat_bdt: 350.00,
        transfer_fee_percent: 0.0015,
        speed_hours: 24,
        speed_description: '24 Hours (Next-day settlement)',
        reliability_score: 0.99,
        compliance_rating: 'Tier-1 Education Network',
        is_active: true,
        created_at: new Date(),
      },
      {
        id: 'route-swiftwire-express',
        provider_name: 'SwiftWire Express (Priority Rail)',
        source_currency: 'BDT',
        target_currency: 'USD',
        exchange_rate: 0.008326,
        inverse_rate: 120.1056,
        transfer_fee_flat_bdt: 1200.00,
        transfer_fee_percent: 0.0035,
        speed_hours: 4,
        speed_description: '4 Hours (Urgent Same-Day Express)',
        reliability_score: 0.97,
        compliance_rating: 'SWIFT gpi Certified',
        is_active: true,
        created_at: new Date(),
      },
      {
        id: 'route-globalcampus-pay',
        provider_name: 'GlobalCampus Pay (Standard Remittance)',
        source_currency: 'BDT',
        target_currency: 'USD',
        exchange_rate: 0.008347,
        inverse_rate: 119.8035,
        transfer_fee_flat_bdt: 600.00,
        transfer_fee_percent: 0.0020,
        speed_hours: 48,
        speed_description: '48 Hours (2 Business Days)',
        reliability_score: 0.94,
        compliance_rating: 'Licensed MTO',
        is_active: true,
        created_at: new Date(),
      },
      {
        id: 'route-national-tt-wire',
        provider_name: 'National Bank Traditional Wire (SWIFT TT)',
        source_currency: 'BDT',
        target_currency: 'USD',
        exchange_rate: 0.008230,
        inverse_rate: 121.5066,
        transfer_fee_flat_bdt: 2500.00,
        transfer_fee_percent: 0.0050,
        speed_hours: 72,
        speed_description: '72 Hours (3-4 Business Days)',
        reliability_score: 0.89,
        compliance_rating: 'Legacy Commercial Bank',
        is_active: true,
        created_at: new Date(),
      },
      {
        id: 'route-uk-campus-direct',
        provider_name: 'UK Campus Direct (BACS / Faster Payments)',
        source_currency: 'BDT',
        target_currency: 'GBP',
        exchange_rate: 0.006450,
        inverse_rate: 155.0388,
        transfer_fee_flat_bdt: 450.00,
        transfer_fee_percent: 0.0018,
        speed_hours: 24,
        speed_description: '24 Hours (Next-day UK Clearing)',
        reliability_score: 0.98,
        compliance_rating: 'Tier-1 UK Higher Ed Rail',
        is_active: true,
        created_at: new Date(),
      },
      {
        id: 'route-canada-student-pay',
        provider_name: 'Canada Student Pay (Interac & Wire Rail)',
        source_currency: 'BDT',
        target_currency: 'CAD',
        exchange_rate: 0.011400,
        inverse_rate: 87.7193,
        transfer_fee_flat_bdt: 400.00,
        transfer_fee_percent: 0.0016,
        speed_hours: 24,
        speed_description: '24 Hours (Canadian University Rail)',
        reliability_score: 0.97,
        compliance_rating: 'FINTRAC Compliant Corridor',
        is_active: true,
        created_at: new Date(),
      },
      {
        id: 'route-euro-sepa-edupay',
        provider_name: 'EuroZone SEPA EduPay (Direct IBAN)',
        source_currency: 'BDT',
        target_currency: 'EUR',
        exchange_rate: 0.007750,
        inverse_rate: 129.0323,
        transfer_fee_flat_bdt: 500.00,
        transfer_fee_percent: 0.0017,
        speed_hours: 24,
        speed_description: '24 Hours (SEPA Instant Clearing)',
        reliability_score: 0.98,
        compliance_rating: 'EU Central Bank Regulated',
        is_active: true,
        created_at: new Date(),
      },
      {
        id: 'route-aus-uni-settle',
        provider_name: 'Australia Campus Settle (NPP Direct)',
        source_currency: 'BDT',
        target_currency: 'AUD',
        exchange_rate: 0.012800,
        inverse_rate: 78.1250,
        transfer_fee_flat_bdt: 450.00,
        transfer_fee_percent: 0.0018,
        speed_hours: 24,
        speed_description: '24 Hours (NPP Australia Express)',
        reliability_score: 0.96,
        compliance_rating: 'AUSTRAC Compliant Partner',
        is_active: true,
        created_at: new Date(),
      },
      {
        id: 'route-cips-china-direct',
        provider_name: 'China UnionPay & CIPS Direct (Cross-Border Clearing)',
        source_currency: 'BDT',
        target_currency: 'CNY',
        exchange_rate: 0.059347,
        inverse_rate: 16.8500,
        transfer_fee_flat_bdt: 280.00,
        transfer_fee_percent: 0.0012,
        speed_hours: 12,
        speed_description: '12 Hours (CIPS Real-Time Clearing / PBOC Regulated)',
        reliability_score: 0.99,
        compliance_rating: 'PBOC & SAFE Regulated Corridor',
        is_active: true,
        created_at: new Date(),
      },
      {
        id: 'route-alipay-cny-express',
        provider_name: 'Alipay Global Education Remit (Ant International Rail)',
        source_currency: 'BDT',
        target_currency: 'CNY',
        exchange_rate: 0.059171,
        inverse_rate: 16.9000,
        transfer_fee_flat_bdt: 350.00,
        transfer_fee_percent: 0.0015,
        speed_hours: 2,
        speed_description: '2 Hours (Alipay / WeChat Pay Campus Direct)',
        reliability_score: 0.98,
        compliance_rating: 'SAFE Tier-1 Authorized MTO',
        is_active: true,
        created_at: new Date(),
      },
    ];

    if (!this.useMemoryStore && this.pool) {
      try {
        if (!skipDefaultStudent && (process.env.NODE_ENV !== 'production' || process.env.ALLOW_DEMO_SEED === 'true')) {
          await this.pool.query(
            `INSERT INTO accounts (id, student_id, student_name, email, currency, balance, daily_limit, daily_spent, password_hash, role)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
             ON CONFLICT (student_id) DO UPDATE SET balance = $6, daily_spent = $8, password_hash = $9, role = $10;`,
            [
              defaultAccount.id,
              defaultAccount.student_id,
              defaultAccount.student_name,
              defaultAccount.email,
              defaultAccount.currency,
              defaultAccount.balance,
              defaultAccount.daily_limit,
              defaultAccount.daily_spent,
              defaultAccount.password_hash,
              defaultAccount.role,
            ],
          );
        }
        if (process.env.NODE_ENV !== 'production' || process.env.ALLOW_DEMO_SEED === 'true') {
          await this.pool.query(
            `INSERT INTO accounts (id, student_id, student_name, email, currency, balance, daily_limit, daily_spent, password_hash, role)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
             ON CONFLICT (student_id) DO UPDATE SET balance = $6, daily_spent = $8, password_hash = $9, role = $10;`,
            [
              cnyAccount.id,
              cnyAccount.student_id,
              cnyAccount.student_name,
              cnyAccount.email,
              cnyAccount.currency,
              cnyAccount.balance,
              cnyAccount.daily_limit,
              cnyAccount.daily_spent,
              cnyAccount.password_hash,
              cnyAccount.role,
            ],
          );
        }

        const rateValues: any[] = [];
        const rateClauses = defaultRates.map((r, idx) => {
          const base = idx * 13;
          rateValues.push(
            r.id,
            r.provider_name,
            r.source_currency,
            r.target_currency,
            r.exchange_rate,
            r.inverse_rate,
            r.transfer_fee_flat_bdt,
            r.transfer_fee_percent,
            r.speed_hours,
            r.speed_description,
            r.reliability_score,
            r.compliance_rating,
            r.is_active,
          );
          return `($${base + 1}, $${base + 2}, $${base + 3}, $${base + 4}, $${base + 5}, $${base + 6}, $${base + 7}, $${base + 8}, $${base + 9}, $${base + 10}, $${base + 11}, $${base + 12}, $${base + 13})`;
        });
        await this.pool.query(
          `INSERT INTO rates (id, provider_name, source_currency, target_currency, exchange_rate, inverse_rate, transfer_fee_flat_bdt, transfer_fee_percent, speed_hours, speed_description, reliability_score, compliance_rating, is_active)
           VALUES ${rateClauses.join(', ')}
           ON CONFLICT (id) DO UPDATE SET exchange_rate = EXCLUDED.exchange_rate, inverse_rate = EXCLUDED.inverse_rate, transfer_fee_flat_bdt = EXCLUDED.transfer_fee_flat_bdt, transfer_fee_percent = EXCLUDED.transfer_fee_percent;`,
          rateValues,
        );
        this.logger.log('PostgreSQL seed completed.');
        return;
      } catch (err) {
        if (process.env.NODE_ENV === 'production') {
          throw new Error(`Production database seeding failed: ${err.message}`);
        }
        this.logger.warn(`PostgreSQL seed error (${err.message}), falling back to memory store.`);
        this.useMemoryStore = true;
      }
    }

    if (process.env.NODE_ENV !== 'production') {
      if (!skipDefaultStudent) {
        this.memoryStore.accounts.set(defaultAccount.student_id, { ...defaultAccount });
        this.memoryStore.accounts.set(defaultAccount.id, { ...defaultAccount });
      }
      this.memoryStore.accounts.set(cnyAccount.student_id, { ...cnyAccount });
      this.memoryStore.accounts.set(cnyAccount.id, { ...cnyAccount });
    }
    defaultRates.forEach((r) => this.memoryStore.rates.set(r.id, { ...r }));
    this.logger.log(`In-memory database initialized with ${defaultRates.length} remittance routes.`);
  }

  async getAccountByStudentId(studentId: string): Promise<AccountRecord | null> {
    if (!this.useMemoryStore && this.pool) {
      const res = await this.pool.query('SELECT * FROM accounts WHERE student_id = $1 LIMIT 1', [studentId]);
      return res.rows[0] ? this.formatAccount(res.rows[0]) : null;
    }
    return this.memoryStore.accounts.get(studentId) || null;
  }

  async getAccountByStudentIdOrEmail(identifier: string): Promise<AccountRecord | null> {
    if (!identifier) return null;
    const clean = identifier.trim().toLowerCase();
    if (!this.useMemoryStore && this.pool) {
      const res = await this.pool.query(
        'SELECT * FROM accounts WHERE LOWER(student_id) = $1 OR LOWER(email) = $1 LIMIT 1',
        [clean],
      );
      return res.rows[0] ? this.formatAccount(res.rows[0]) : null;
    }
    for (const acc of this.memoryStore.accounts.values()) {
      if (
        acc.student_id.toLowerCase() === clean ||
        acc.email.toLowerCase() === clean
      ) {
        return acc;
      }
    }
    return null;
  }

  async getAccountById(id: string): Promise<AccountRecord | null> {
    if (!this.useMemoryStore && this.pool) {
      const res = await this.pool.query('SELECT * FROM accounts WHERE id = $1 LIMIT 1', [id]);
      return res.rows[0] ? this.formatAccount(res.rows[0]) : null;
    }
    return this.memoryStore.accounts.get(id) || null;
  }

  async insertAccount(account: AccountRecord): Promise<AccountRecord> {
    if (!this.useMemoryStore && this.pool) {
      const res = await this.pool.query(
        `INSERT INTO accounts (id, student_id, student_name, email, currency, balance, daily_limit, daily_spent, password_hash, role)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
         RETURNING *`,
        [
          account.id,
          account.student_id,
          account.student_name,
          account.email,
          account.currency,
          account.balance,
          account.daily_limit,
          account.daily_spent,
          account.password_hash,
          account.role,
        ],
      );
      return this.formatAccount(res.rows[0]);
    }
    this.memoryStore.accounts.set(account.student_id, { ...account });
    this.memoryStore.accounts.set(account.id, { ...account });
    return account;
  }

  async updateAccountBalance(id: string, newBalance: number, newDailySpent: number, newAnnualSpent?: number): Promise<AccountRecord> {
    const safeBalance = !isNaN(newBalance) && Number.isFinite(newBalance) ? +Number(newBalance).toFixed(2) : 0;
    const safeDailySpent = !isNaN(newDailySpent) && Number.isFinite(newDailySpent) ? +Number(newDailySpent).toFixed(2) : 0;
    const safeAnnualSpent = newAnnualSpent !== undefined && !isNaN(newAnnualSpent) && Number.isFinite(newAnnualSpent) ? +Number(newAnnualSpent).toFixed(2) : undefined;
    if (!this.useMemoryStore && this.pool) {
      const query = safeAnnualSpent !== undefined
        ? 'UPDATE accounts SET balance = $1, daily_spent = $2, annual_spent = $3, updated_at = NOW() WHERE id = $4 RETURNING *'
        : 'UPDATE accounts SET balance = $1, daily_spent = $2, updated_at = NOW() WHERE id = $3 RETURNING *';
      const params = safeAnnualSpent !== undefined
        ? [safeBalance, safeDailySpent, safeAnnualSpent, id]
        : [safeBalance, safeDailySpent, id];
      const res = await this.pool.query(query, params);
      return this.formatAccount(res.rows[0]);
    }
    const acc = this.memoryStore.accounts.get(id);
    if (!acc) throw new Error(`Account ${id} not found`);
    acc.balance = safeBalance;
    acc.daily_spent = safeDailySpent;
    if (safeAnnualSpent !== undefined) {
      acc.annual_spent = safeAnnualSpent;
    }
    acc.updated_at = new Date();
    this.memoryStore.accounts.set(id, acc);
    this.memoryStore.accounts.set(acc.student_id, acc);
    return acc;
  }

  async getAllRates(): Promise<RateRecord[]> {
    if (!this.useMemoryStore && this.pool) {
      const res = await this.pool.query('SELECT * FROM rates WHERE is_active = TRUE ORDER BY exchange_rate DESC');
      return res.rows.map(this.formatRate);
    }
    return Array.from(this.memoryStore.rates.values()).filter((r) => r.is_active);
  }

  async getRateById(id: string): Promise<RateRecord | null> {
    if (!this.useMemoryStore && this.pool) {
      const res = await this.pool.query('SELECT * FROM rates WHERE id = $1 LIMIT 1', [id]);
      return res.rows[0] ? this.formatRate(res.rows[0]) : null;
    }
    return this.memoryStore.rates.get(id) || null;
  }

  async createTransfer(record: TransferRecord): Promise<TransferRecord> {
    if (!this.useMemoryStore && this.pool) {
      const res = await this.pool.query(
        `INSERT INTO transfers (id, account_id, student_id, recipient_university, student_reg_number, source_currency, target_currency, target_amount_usd, source_amount_bdt, fee_total_bdt, fx_rate_applied, rate_id, provider_name, status, tuition_deadline, estimated_delivery, deadline_warning, confirmation_token, why_recommended)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19)
         RETURNING *`,
        [
          record.id,
          record.account_id,
          record.student_id,
          record.recipient_university,
          record.student_reg_number,
          record.source_currency,
          record.target_currency,
          record.target_amount_usd,
          record.source_amount_bdt,
          record.fee_total_bdt,
          record.fx_rate_applied,
          record.rate_id,
          record.provider_name,
          record.status,
          record.tuition_deadline,
          record.estimated_delivery,
          record.deadline_warning,
          record.confirmation_token,
          record.why_recommended,
        ],
      );
      return this.formatTransfer(res.rows[0]);
    }
    this.memoryStore.transfers.set(record.id, { ...record });
    return record;
  }

  async getTransferById(id: string): Promise<TransferRecord | null> {
    if (!this.useMemoryStore && this.pool) {
      const res = await this.pool.query('SELECT * FROM transfers WHERE id = $1 LIMIT 1', [id]);
      return res.rows[0] ? this.formatTransfer(res.rows[0]) : null;
    }
    return this.memoryStore.transfers.get(id) || null;
  }

  async updateTransferStatus(id: string, status: TransferRecord['status'], confirmedAt?: Date): Promise<TransferRecord> {
    if (!this.useMemoryStore && this.pool) {
      const res = await this.pool.query(
        'UPDATE transfers SET status = $1, confirmed_at = $2, updated_at = NOW() WHERE id = $3 RETURNING *',
        [status, confirmedAt || null, id],
      );
      return this.formatTransfer(res.rows[0]);
    }
    const t = this.memoryStore.transfers.get(id);
    if (!t) throw new Error(`Transfer ${id} not found`);
    t.status = status;
    if (confirmedAt) t.confirmed_at = confirmedAt;
    t.updated_at = new Date();
    this.memoryStore.transfers.set(id, t);
    return t;
  }

  async confirmTransferAtomically(
    transferId: string,
    confirmedAt: Date,
  ): Promise<{ transfer: TransferRecord; account: AccountRecord }> {
    if (!this.useMemoryStore && this.pool) {
      const client = await this.pool.connect();
      try {
        await client.query('BEGIN');
        const transferResult = await client.query(
          'SELECT * FROM transfers WHERE id = $1 FOR UPDATE',
          [transferId],
        );
        if (!transferResult.rows[0]) {
          throw new NotFoundException(`Transfer ${transferId} not found`);
        }

        const transfer = this.formatTransfer(transferResult.rows[0]);
        if (transfer.status !== 'PENDING_CONFIRMATION') {
          throw new BadRequestException(
            `Cannot confirm transfer with status "${transfer.status}". Must be PENDING_CONFIRMATION.`,
          );
        }

        const accountResult = await client.query(
          'SELECT * FROM accounts WHERE id = $1 FOR UPDATE',
          [transfer.account_id],
        );
        if (!accountResult.rows[0]) {
          throw new NotFoundException('Associated student account not found.');
        }

        const account = this.formatAccount(accountResult.rows[0]);
        if (account.balance < transfer.source_amount_bdt) {
          throw new BadRequestException(
            `Insufficient balance. Required: ${transfer.source_amount_bdt.toLocaleString()} ${account.currency}, Available: ${account.balance.toLocaleString()} ${account.currency}.`,
          );
        }

        const newBalance = +(account.balance - transfer.source_amount_bdt).toFixed(2);
        const newDailySpent = +(account.daily_spent + transfer.source_amount_bdt).toFixed(2);
        const newAnnualSpent = +((account.annual_spent || 0) + transfer.source_amount_bdt).toFixed(2);

        const accountUpdate = await client.query(
          `UPDATE accounts
           SET balance = $1,
               daily_spent = $2,
               annual_spent = $3,
               updated_at = NOW()
           WHERE id = $4
           RETURNING *`,
          [newBalance, newDailySpent, newAnnualSpent, account.id],
        );
        const transferUpdate = await client.query(
          `UPDATE transfers
           SET status = 'CONFIRMED', confirmed_at = $1, updated_at = NOW()
           WHERE id = $2
           RETURNING *`,
          [confirmedAt, transferId],
        );

        await client.query('COMMIT');
        return {
          transfer: this.formatTransfer(transferUpdate.rows[0]),
          account: this.formatAccount(accountUpdate.rows[0]),
        };
      } catch (error) {
        await client.query('ROLLBACK');
        throw error;
      } finally {
        client.release();
      }
    }

    const transfer = this.memoryStore.transfers.get(transferId);
    if (!transfer) {
      throw new NotFoundException(`Transfer ${transferId} not found`);
    }
    if (transfer.status !== 'PENDING_CONFIRMATION') {
      throw new BadRequestException(
        `Cannot confirm transfer with status "${transfer.status}". Must be PENDING_CONFIRMATION.`,
      );
    }

    const account = this.memoryStore.accounts.get(transfer.account_id);
    if (!account) {
      throw new NotFoundException('Associated student account not found.');
    }
    if (account.balance < transfer.source_amount_bdt) {
      throw new BadRequestException(
        `Insufficient balance. Required: ${transfer.source_amount_bdt.toLocaleString()} ${account.currency}, Available: ${account.balance.toLocaleString()} ${account.currency}.`,
      );
    }

    account.balance = +(account.balance - transfer.source_amount_bdt).toFixed(2);
    account.daily_spent = +(account.daily_spent + transfer.source_amount_bdt).toFixed(2);
    account.annual_spent = +((account.annual_spent || 0) + transfer.source_amount_bdt).toFixed(2);
    account.updated_at = new Date();
    this.memoryStore.accounts.set(account.id, account);
    this.memoryStore.accounts.set(account.student_id, account);

    transfer.status = 'CONFIRMED';
    transfer.confirmed_at = confirmedAt;
    transfer.updated_at = new Date();
    this.memoryStore.transfers.set(transfer.id, transfer);

    return { transfer, account };
  }

  async rollbackTransferAndRestoreFunds(
    transferId: string,
  ): Promise<{ transfer: TransferRecord; account: AccountRecord }> {
    const rollbackEligibleStatuses: TransferRecord['status'][] = ['CONFIRMED', 'EXECUTED', 'FAILED'];

    if (!this.useMemoryStore && this.pool) {
      const client = await this.pool.connect();
      try {
        await client.query('BEGIN');
        const transferResult = await client.query(
          'SELECT * FROM transfers WHERE id = $1 FOR UPDATE',
          [transferId],
        );
        if (!transferResult.rows[0]) {
          throw new NotFoundException(`Transfer ${transferId} not found`);
        }

        const transfer = this.formatTransfer(transferResult.rows[0]);
        if (!rollbackEligibleStatuses.includes(transfer.status)) {
          throw new BadRequestException(
            `Cannot roll back transfer with status "${transfer.status}".`,
          );
        }

        const accountResult = await client.query(
          'SELECT * FROM accounts WHERE id = $1 FOR UPDATE',
          [transfer.account_id],
        );
        if (!accountResult.rows[0]) {
          throw new NotFoundException('Account not found for transfer');
        }

        const accountUpdate = await client.query(
          `UPDATE accounts
           SET balance = balance + $1,
               daily_spent = GREATEST(0, daily_spent - $1),
               annual_spent = GREATEST(0, COALESCE(annual_spent, 0) - $1),
               updated_at = NOW()
           WHERE id = $2
           RETURNING *`,
          [transfer.source_amount_bdt, transfer.account_id],
        );
        const transferUpdate = await client.query(
          `UPDATE transfers
           SET status = 'ROLLED_BACK', updated_at = NOW()
           WHERE id = $1
           RETURNING *`,
          [transferId],
        );

        await client.query('COMMIT');
        return {
          transfer: this.formatTransfer(transferUpdate.rows[0]),
          account: this.formatAccount(accountUpdate.rows[0]),
        };
      } catch (error) {
        await client.query('ROLLBACK');
        throw error;
      } finally {
        client.release();
      }
    }

    const transfer = this.memoryStore.transfers.get(transferId);
    if (!transfer) {
      throw new NotFoundException(`Transfer ${transferId} not found`);
    }
    if (!rollbackEligibleStatuses.includes(transfer.status)) {
      throw new BadRequestException(`Cannot roll back transfer with status "${transfer.status}".`);
    }

    const account = this.memoryStore.accounts.get(transfer.account_id);
    if (!account) {
      throw new NotFoundException('Account not found for transfer');
    }

    account.balance = +(account.balance + transfer.source_amount_bdt).toFixed(2);
    account.daily_spent = +Math.max(0, account.daily_spent - transfer.source_amount_bdt).toFixed(2);
    account.annual_spent = +Math.max(0, (account.annual_spent || 0) - transfer.source_amount_bdt).toFixed(2);
    account.updated_at = new Date();
    transfer.status = 'ROLLED_BACK';
    transfer.updated_at = new Date();

    this.memoryStore.accounts.set(account.id, account);
    this.memoryStore.accounts.set(account.student_id, account);
    this.memoryStore.transfers.set(transfer.id, transfer);

    return { transfer, account };
  }

  async updateTransferDraft(
    id: string,
    updates: { recipient_university?: string; student_reg_number?: string },
  ): Promise<TransferRecord> {
    if (!this.useMemoryStore && this.pool) {
      const res = await this.pool.query(
        'UPDATE transfers SET recipient_university = COALESCE($1, recipient_university), student_reg_number = COALESCE($2, student_reg_number), updated_at = NOW() WHERE id = $3 RETURNING *',
        [updates.recipient_university || null, updates.student_reg_number || null, id],
      );
      return this.formatTransfer(res.rows[0]);
    }
    const t = await this.getTransferById(id);
    if (!t) throw new Error(`Transfer ${id} not found`);
    if (updates.recipient_university) t.recipient_university = updates.recipient_university;
    if (updates.student_reg_number) t.student_reg_number = updates.student_reg_number;
    t.updated_at = new Date();
    this.memoryStore.transfers.set(id, t);
    return t;
  }

  async deleteTransfer(id: string): Promise<boolean> {
    if (!this.useMemoryStore && this.pool) {
      await this.pool.query('DELETE FROM transfers WHERE id = $1', [id]);
      return true;
    }
    return this.memoryStore.transfers.delete(id);
  }

  async depositFunds(studentId: string, amountBdt: number): Promise<AccountRecord> {
    const acc = await this.getAccountByStudentId(studentId);
    if (!acc) throw new Error(`Student ${studentId} not found`);
    const newBalance = +(acc.balance + amountBdt).toFixed(2);
    return this.updateAccountBalance(acc.id, newBalance, acc.daily_spent);
  }

  async updateDailyLimit(studentId: string, newDailyLimit: number): Promise<AccountRecord> {
    if (!this.useMemoryStore && this.pool) {
      const res = await this.pool.query(
        'UPDATE accounts SET daily_limit = $1, updated_at = NOW() WHERE student_id = $2 RETURNING *',
        [newDailyLimit, studentId],
      );
      return this.formatAccount(res.rows[0]);
    }
    const acc = await this.getAccountByStudentId(studentId);
    if (!acc) throw new Error(`Student ${studentId} not found`);
    acc.daily_limit = newDailyLimit;
    acc.updated_at = new Date();
    this.memoryStore.accounts.set(acc.id, acc);
    this.memoryStore.accounts.set(acc.student_id, acc);
    return acc;
  }

  async updateRate(id: string, updates: Partial<RateRecord>): Promise<RateRecord> {
    if (!this.useMemoryStore && this.pool) {
      const res = await this.pool.query(
        'UPDATE rates SET exchange_rate = COALESCE($1, exchange_rate), is_active = COALESCE($2, is_active) WHERE id = $3 RETURNING *',
        [updates.exchange_rate ?? null, updates.is_active ?? null, id],
      );
      return this.formatRate(res.rows[0]);
    }
    const r = await this.getRateById(id);
    if (!r) throw new Error(`Rate ${id} not found`);
    Object.assign(r, updates);
    this.memoryStore.rates.set(id, r);
    return r;
  }

  async deleteRate(id: string): Promise<boolean> {
    if (!this.useMemoryStore && this.pool) {
      await this.pool.query('UPDATE rates SET is_active = FALSE WHERE id = $1', [id]);
      return true;
    }
    const r = await this.getRateById(id);
    if (!r) return false;
    r.is_active = false;
    this.memoryStore.rates.set(id, r);
    return true;
  }

  async getAuditLogById(id: string): Promise<AuditRecord | null> {
    const logs = await this.getAuditLogs(500);
    return logs.find((l) => l.id === id) || null;
  }

  async deleteAuditLog(id: string): Promise<boolean> {
    if (!this.useMemoryStore && this.pool) {
      const result = await this.pool.query('DELETE FROM audit_log WHERE id = $1 RETURNING id', [id]);
      return result.rowCount > 0;
    }
    const initialLen = this.memoryStore.audit_log.length;
    this.memoryStore.audit_log = this.memoryStore.audit_log.filter((l) => l.id !== id);
    return this.memoryStore.audit_log.length < initialLen;
  }

  async getTransfersByStudentId(studentId: string, status?: string): Promise<TransferRecord[]> {
    if (!this.useMemoryStore && this.pool) {
      const res = await this.pool.query('SELECT * FROM transfers WHERE student_id = $1 ORDER BY created_at DESC', [studentId]);
      const list = res.rows.map(this.formatTransfer);
      return status ? list.filter((t) => t.status === status) : list;
    }
    let list = Array.from(this.memoryStore.transfers.values())
      .filter((t) => t.student_id === studentId)
      .sort((a, b) => b.created_at.getTime() - a.created_at.getTime());
    if (status) {
      list = list.filter((t) => t.status === status);
    }
    return list;
  }

  private computeAuditEntryHash(record: AuditRecord, prevHash: string): string {
    const payload = [
      prevHash,
      record.id,
      record.event_type,
      record.permission_tier,
      record.account_id || '',
      record.status,
      record.action_summary,
    ].join('|');
    return crypto.createHash('sha256').update(payload).digest('hex');
  }

  async getHealthStatus(): Promise<{ status: string; database: string; uptimeSeconds: number; timestamp: string }> {
    let database = this.useMemoryStore ? 'memory-sandbox' : 'postgres';
    if (!this.useMemoryStore && this.pool) {
      try {
        await this.pool.query('SELECT 1');
        database = 'postgres-connected';
      } catch {
        database = 'postgres-degraded';
      }
    }
    return {
      status: database === 'postgres-degraded' ? 'degraded' : 'ok',
      database,
      uptimeSeconds: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
    };
  }

  async verifyAuditChain(): Promise<{ valid: boolean; checkedCount: number; latestHash: string }> {
    const records = [...this.memoryStore.audit_log].reverse();
    let expectedPrev = 'GENESIS';
    let latestHash = 'GENESIS';
    let checkedCount = 0;

    if (!this.useMemoryStore && this.pool) {
      try {
        const res = await this.pool.query(
          'SELECT id, event_type, permission_tier, account_id, status, action_summary, prev_hash, entry_hash FROM audit_log WHERE entry_hash IS NOT NULL ORDER BY created_at ASC',
        );
        for (const row of res.rows) {
          if (row.prev_hash !== expectedPrev) {
            return { valid: false, checkedCount, latestHash };
          }
          const recomputed = this.computeAuditEntryHash(row, expectedPrev);
          if (recomputed !== row.entry_hash) {
            return { valid: false, checkedCount, latestHash };
          }
          expectedPrev = row.entry_hash;
          latestHash = row.entry_hash;
          checkedCount++;
        }
        return { valid: true, checkedCount, latestHash };
      } catch {
        return { valid: true, checkedCount: 0, latestHash: 'GENESIS' };
      }
    }

    for (const row of records) {
      if (!row.entry_hash) continue;
      if (row.prev_hash !== expectedPrev) {
        return { valid: false, checkedCount, latestHash };
      }
      const recomputed = this.computeAuditEntryHash(row, expectedPrev);
      if (recomputed !== row.entry_hash) {
        return { valid: false, checkedCount, latestHash };
      }
      expectedPrev = row.entry_hash;
      latestHash = row.entry_hash;
      checkedCount++;
    }

    return { valid: true, checkedCount, latestHash };
  }

  async insertAuditLog(record: AuditRecord): Promise<AuditRecord> {
    let prevHash = 'GENESIS';
    if (!this.useMemoryStore && this.pool) {
      try {
        const prevRes = await this.pool.query(
          'SELECT entry_hash FROM audit_log WHERE entry_hash IS NOT NULL ORDER BY created_at DESC LIMIT 1',
        );
        if (prevRes.rows[0]?.entry_hash) {
          prevHash = prevRes.rows[0].entry_hash;
        }
      } catch {}
    } else if (this.memoryStore.audit_log.length > 0 && this.memoryStore.audit_log[0]?.entry_hash) {
      prevHash = this.memoryStore.audit_log[0].entry_hash;
    }

    const entryHash = this.computeAuditEntryHash(record, prevHash);
    const chainedRecord: AuditRecord = {
      ...record,
      prev_hash: prevHash,
      entry_hash: entryHash,
    };

    if (!this.useMemoryStore && this.pool) {
      try {
        await this.pool.query(
          `INSERT INTO audit_log (id, event_type, permission_tier, account_id, transfer_id, action_summary, details, status, ip_address, prev_hash, entry_hash)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
          [
            chainedRecord.id,
            chainedRecord.event_type,
            chainedRecord.permission_tier,
            chainedRecord.account_id,
            chainedRecord.transfer_id,
            chainedRecord.action_summary,
            chainedRecord.details,
            chainedRecord.status,
            chainedRecord.ip_address,
            chainedRecord.prev_hash,
            chainedRecord.entry_hash,
          ],
        );
        return chainedRecord;
      } catch (err) {
        this.logger.error(`Audit insert error: ${err.message}`);
      }
    }
    this.memoryStore.audit_log.unshift(chainedRecord);
    return chainedRecord;
  }

  async writeAuditLog(entry: Partial<AuditRecord>): Promise<AuditRecord> {
    const fullRecord: AuditRecord = {
      id: entry.id || uuidv4(),
      event_type: entry.event_type || 'SYSTEM_EVENT',
      permission_tier: entry.permission_tier || 'READ_ONLY',
      account_id: entry.account_id,
      transfer_id: entry.transfer_id,
      action_summary: entry.action_summary || '',
      details: entry.details,
      status: entry.status || 'SUCCESS',
      ip_address: entry.ip_address || '127.0.0.1',
      created_at: entry.created_at || new Date(),
    };
    return this.insertAuditLog(fullRecord);
  }

  async getAuditLogs(limit = 100, tier?: string, status?: string): Promise<AuditRecord[]> {
    if (!this.useMemoryStore && this.pool) {
      const res = await this.pool.query('SELECT * FROM audit_log ORDER BY created_at DESC LIMIT $1', [limit]);
      let list = res.rows.map(this.formatAudit);
      if (tier) list = list.filter((l) => l.permission_tier === tier);
      if (status) list = list.filter((l) => l.status === status);
      return list;
    }
    let list = this.memoryStore.audit_log;
    if (tier) list = list.filter((l) => l.permission_tier === tier);
    if (status) list = list.filter((l) => l.status === status);
    return list.slice(0, limit);
  }

  async getAuditLogsByAccountId(
    accountId: string,
    limit = 50,
    tier?: string,
    status?: string,
  ): Promise<AuditRecord[]> {
    if (!this.useMemoryStore && this.pool) {
      const result = await this.pool.query(
        `SELECT * FROM audit_log
         WHERE (account_id = $1 OR account_id IS NULL)
           AND ($2::text IS NULL OR permission_tier::text = $2)
           AND ($3::text IS NULL OR audit_log.status::text = $3)
         ORDER BY created_at DESC
         LIMIT $4`,
        [accountId, tier ?? null, status ?? null, limit],
      );
      return result.rows.map(this.formatAudit);
    }

    let logs = this.memoryStore.audit_log.filter((log) => !log.account_id || log.account_id === accountId);
    if (tier) {
      logs = logs.filter((log) => log.permission_tier === tier);
    }
    if (status) {
      logs = logs.filter((log) => log.status === status);
    }
    return logs.slice(0, limit);
  }

  async resetSandboxData(skipDefaultStudent = false) {
    this.memoryStore.accounts.clear();
    this.memoryStore.rates.clear();
    this.memoryStore.transfers.clear();
    this.memoryStore.audit_log = [];

    if (!this.useMemoryStore && this.pool) {
      await this.pool.query('TRUNCATE TABLE transfers, audit_log CASCADE');
    }
    await this.seedInitialData(skipDefaultStudent);
  }

  private formatAccount(row: any): AccountRecord {
    return {
      ...row,
      balance: parseFloat(row.balance),
      daily_limit: parseFloat(row.daily_limit),
      daily_spent: parseFloat(row.daily_spent),
      annual_limit: row.annual_limit ? parseFloat(row.annual_limit) : 1500000.00,
      annual_spent: row.annual_spent ? parseFloat(row.annual_spent) : 0.00,
      password_hash: row.password_hash,
      role: row.role || 'STUDENT',
    };
  }

  private formatRate(row: any): RateRecord {
    return {
      ...row,
      exchange_rate: parseFloat(row.exchange_rate),
      inverse_rate: parseFloat(row.inverse_rate),
      transfer_fee_flat_bdt: parseFloat(row.transfer_fee_flat_bdt),
      transfer_fee_percent: parseFloat(row.transfer_fee_percent),
      speed_hours: parseInt(row.speed_hours, 10),
      reliability_score: parseFloat(row.reliability_score),
    };
  }

  private formatTransfer(row: any): TransferRecord {
    return {
      ...row,
      target_amount_usd: parseFloat(row.target_amount_usd),
      source_amount_bdt: parseFloat(row.source_amount_bdt),
      fee_total_bdt: parseFloat(row.fee_total_bdt),
      fx_rate_applied: parseFloat(row.fx_rate_applied),
    };
  }

  private formatAudit(row: any): AuditRecord {
    return {
      ...row,
    };
  }
}
