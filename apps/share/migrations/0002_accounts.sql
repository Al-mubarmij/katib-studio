-- Accounts (S-2, ADR 0236 §4): Better Auth 1.7.5's own tables for the plugins this
-- Worker uses (email OTP, Google, rate limits kept in the database, account deletion).
-- Written from Better Auth's schema, never generated at runtime: the statements below are
-- the output of Better Auth's own `getMigrations(...).compileMigrations()` for exactly
-- this configuration (`src/auth.ts`), run once against an empty SQLite database on
-- 2026-09-23 and copied here unchanged. Better Auth checks the live schema against its
-- own on first use (`advanced.database.validateSchema`, on by default), and
-- `auth.test.ts` runs that check against this file, so a drift fails the suite.
--
-- Column names and types are Better Auth's, not this app's own convention (camelCase,
-- `date` stored as an ISO string); `0003_shared_projects.sql` keeps the app's own
-- (snake_case, milliseconds since the epoch).
--
-- `verification` holds each emailed sign-in code while it is live (six digits, five
-- minutes, three tries), stored as its SHA-256 digest, never the code itself, as
-- `0001_pages.sql` stores its tokens; `rateLimit` holds one row per client address and route.

create table "user" ("id" text not null primary key, "name" text not null, "email" text not null unique, "emailVerified" integer not null, "image" text, "createdAt" date not null, "updatedAt" date not null);

create table "session" ("id" text not null primary key, "expiresAt" date not null, "token" text not null unique, "createdAt" date not null, "updatedAt" date not null, "ipAddress" text, "userAgent" text, "userId" text not null references "user" ("id") on delete cascade);

create table "account" ("id" text not null primary key, "accountId" text not null, "providerId" text not null, "userId" text not null references "user" ("id") on delete cascade, "accessToken" text, "refreshToken" text, "idToken" text, "accessTokenExpiresAt" date, "refreshTokenExpiresAt" date, "scope" text, "password" text, "createdAt" date not null, "updatedAt" date not null);

create table "verification" ("id" text not null primary key, "identifier" text not null, "value" text not null, "expiresAt" date not null, "createdAt" date not null, "updatedAt" date not null);

create table "rateLimit" ("id" text not null primary key, "key" text not null unique, "count" integer not null, "lastRequest" bigint not null);

create index "session_userId_idx" on "session" ("userId");

create index "account_userId_idx" on "account" ("userId");

create index "verification_identifier_idx" on "verification" ("identifier");
