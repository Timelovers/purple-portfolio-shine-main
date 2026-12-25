#!/usr/bin/env node
/**
 * Encrypt the personal resume PDF with AES-256-GCM + PBKDF2-SHA256.
 *
 * Binary layout of public/resume.enc (big-endian):
 *   magic        4 bytes  "LJX1"
 *   version      1 byte   0x01
 *   iterations   4 bytes  uint32
 *   salt        16 bytes
 *   iv          12 bytes
 *   ciphertext   N bytes  AES-GCM ciphertext || 16-byte auth tag
 *
 * Usage:
 *   npm run encrypt-resume
 *   npm run encrypt-resume -- --passcode 202688
 *   npm run encrypt-resume -- --in private/resume.pdf --out public/resume.enc --passcode 202688
 *
 * Passcode resolution order: --passcode, RESUME_PASSCODE env, default 202688.
 * The plaintext PDF must live outside public/ (default: private/resume.pdf).
 */

import { createCipheriv, createDecipheriv, pbkdf2Sync, randomBytes } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const MAGIC = Buffer.from('LJX1', 'ascii');
const VERSION = 1;
const DEFAULT_ITERATIONS = 250_000;
const SALT_LEN = 16;
const IV_LEN = 12;
const KEY_LEN = 32;
const TAG_LEN = 16;
const HEADER_LEN = MAGIC.length + 1 + 4;
const DEFAULT_PASSCODE = '202688';
const DEFAULT_IN = resolve(ROOT, 'private/resume.pdf');
const DEFAULT_OUT = resolve(ROOT, 'public/resume.enc');

function parseArgs(argv) {
  const options = {
    inPath: DEFAULT_IN,
    outPath: DEFAULT_OUT,
    passcode: process.env.RESUME_PASSCODE || DEFAULT_PASSCODE,
    iterations: DEFAULT_ITERATIONS,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    const next = argv[i + 1];
    if (arg === '--in' && next) {
      options.inPath = resolve(ROOT, next);
      i += 1;
    } else if (arg === '--out' && next) {
      options.outPath = resolve(ROOT, next);
      i += 1;
    } else if (arg === '--passcode' && next) {
      options.passcode = next;
      i += 1;
    } else if (arg === '--iterations' && next) {
      options.iterations = Number(next);
      i += 1;
    } else if (arg === '--help' || arg === '-h') {
      options.help = true;
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

  return options;
}

function printHelp() {
  console.log(`Encrypt the resume PDF for static hosting.

Usage:
  npm run encrypt-resume
  npm run encrypt-resume -- --passcode <code>
  npm run encrypt-resume -- --in private/resume.pdf --out public/resume.enc --passcode <code>

Options:
  --in           Source PDF (default: private/resume.pdf)
  --out          Encrypted output (default: public/resume.enc)
  --passcode     Verification code (default: RESUME_PASSCODE or 202688)
  --iterations   PBKDF2 iterations (default: ${DEFAULT_ITERATIONS})
`);
}

function deriveKey(passcode, salt, iterations) {
  return pbkdf2Sync(passcode, salt, iterations, KEY_LEN, 'sha256');
}

export function encryptPdf(plaintext, passcode, iterations = DEFAULT_ITERATIONS) {
  if (!Buffer.isBuffer(plaintext)) {
    plaintext = Buffer.from(plaintext);
  }
  if (plaintext.subarray(0, 5).toString('ascii') !== '%PDF-') {
    throw new Error('Input is not a PDF (missing %PDF- header).');
  }
  if (!Number.isInteger(iterations) || iterations < 200_000) {
    throw new Error('PBKDF2 iterations must be an integer >= 200000.');
  }

  const salt = randomBytes(SALT_LEN);
  const iv = randomBytes(IV_LEN);
  const key = deriveKey(passcode, salt, iterations);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  const ciphertext = Buffer.concat([cipher.update(plaintext), cipher.final(), cipher.getAuthTag()]);

  const header = Buffer.alloc(HEADER_LEN);
  MAGIC.copy(header, 0);
  header.writeUInt8(VERSION, MAGIC.length);
  header.writeUInt32BE(iterations, MAGIC.length + 1);

  return Buffer.concat([header, salt, iv, ciphertext]);
}

export function decryptPdf(payload, passcode) {
  const buf = Buffer.isBuffer(payload) ? payload : Buffer.from(payload);
  if (buf.length < HEADER_LEN + SALT_LEN + IV_LEN + TAG_LEN) {
    throw new Error('Encrypted resume payload is truncated.');
  }
  if (!buf.subarray(0, MAGIC.length).equals(MAGIC)) {
    throw new Error('Encrypted resume payload has an invalid magic header.');
  }
  const version = buf.readUInt8(MAGIC.length);
  if (version !== VERSION) {
    throw new Error(`Unsupported resume payload version: ${version}`);
  }

  const iterations = buf.readUInt32BE(MAGIC.length + 1);
  let offset = HEADER_LEN;
  const salt = buf.subarray(offset, offset + SALT_LEN);
  offset += SALT_LEN;
  const iv = buf.subarray(offset, offset + IV_LEN);
  offset += IV_LEN;
  const body = buf.subarray(offset);
  const ciphertext = body.subarray(0, body.length - TAG_LEN);
  const tag = body.subarray(body.length - TAG_LEN);

  const key = deriveKey(passcode, salt, iterations);
  const decipher = createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(ciphertext), decipher.final()]);
}

function main() {
  const options = parseArgs(process.argv.slice(2));
  if (options.help) {
    printHelp();
    return;
  }

  if (!options.passcode) {
    throw new Error('Passcode is empty.');
  }
  if (!existsSync(options.inPath)) {
    throw new Error(
      `Source PDF not found: ${options.inPath}\nPlace the plaintext resume at private/resume.pdf (never in public/).`,
    );
  }

  const plaintext = readFileSync(options.inPath);
  const encrypted = encryptPdf(plaintext, options.passcode, options.iterations);

  mkdirSync(dirname(options.outPath), { recursive: true });
  writeFileSync(options.outPath, encrypted);

  const roundTrip = decryptPdf(encrypted, options.passcode);
  if (!roundTrip.equals(plaintext)) {
    throw new Error('Round-trip verification failed: decrypted bytes do not match the source PDF.');
  }

  let wrongFailed = false;
  try {
    decryptPdf(encrypted, `${options.passcode}-wrong`);
  } catch {
    wrongFailed = true;
  }
  if (!wrongFailed) {
    throw new Error('Round-trip verification failed: a wrong passcode unexpectedly decrypted the PDF.');
  }

  console.log(`Encrypted ${options.inPath}`);
  console.log(`Wrote ${options.outPath} (${encrypted.length} bytes)`);
  console.log(`PBKDF2-SHA256 iterations: ${options.iterations}`);
  console.log('Round-trip OK: correct passcode restores the original PDF; wrong passcode fails.');
}

const isDirectRun = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isDirectRun) {
  try {
    main();
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  }
}
