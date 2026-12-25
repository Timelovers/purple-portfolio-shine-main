const MAGIC = [0x4c, 0x4a, 0x58, 0x31]; // LJX1
const VERSION = 1;
const SALT_LEN = 16;
const IV_LEN = 12;
const TAG_LEN = 16;
const HEADER_LEN = 9;
const MIN_ITERATIONS = 200_000;

export const RESUME_ENC_URL = '/resume.enc';
export const RESUME_DOWNLOAD_NAME = 'Sara_Alice_Resume.pdf';

export class ResumeDecryptError extends Error {
  constructor(message = 'decrypt-failed') {
    super(message);
    this.name = 'ResumeDecryptError';
  }
}

function readUInt32BE(bytes: Uint8Array, offset: number): number {
  return (
    ((bytes[offset] << 24) | (bytes[offset + 1] << 16) | (bytes[offset + 2] << 8) | bytes[offset + 3]) >>> 0
  );
}

function parsePayload(payload: ArrayBuffer) {
  const bytes = new Uint8Array(payload);
  if (bytes.length < HEADER_LEN + SALT_LEN + IV_LEN + TAG_LEN) {
    throw new ResumeDecryptError('truncated');
  }
  for (let i = 0; i < MAGIC.length; i += 1) {
    if (bytes[i] !== MAGIC[i]) {
      throw new ResumeDecryptError('bad-magic');
    }
  }
  if (bytes[4] !== VERSION) {
    throw new ResumeDecryptError('bad-version');
  }

  const iterations = readUInt32BE(bytes, 5);
  if (iterations < MIN_ITERATIONS) {
    throw new ResumeDecryptError('weak-kdf');
  }

  let offset = HEADER_LEN;
  const salt = bytes.slice(offset, offset + SALT_LEN);
  offset += SALT_LEN;
  const iv = bytes.slice(offset, offset + IV_LEN);
  offset += IV_LEN;
  const ciphertext = bytes.slice(offset);

  return { iterations, salt, iv, ciphertext };
}

async function deriveAesKey(passcode: string, salt: Uint8Array, iterations: number): Promise<CryptoKey> {
  const material = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(passcode),
    'PBKDF2',
    false,
    ['deriveKey'],
  );

  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt,
      iterations,
      hash: 'SHA-256',
    },
    material,
    { name: 'AES-GCM', length: 256 },
    false,
    ['decrypt'],
  );
}

export async function fetchEncryptedResume(): Promise<ArrayBuffer> {
  const response = await fetch(RESUME_ENC_URL, { cache: 'no-store' });
  if (!response.ok) {
    throw new Error(`failed-to-fetch:${response.status}`);
  }
  return response.arrayBuffer();
}

export async function decryptResumePdf(payload: ArrayBuffer, passcode: string): Promise<ArrayBuffer> {
  const { iterations, salt, iv, ciphertext } = parsePayload(payload);
  const key = await deriveAesKey(passcode, salt, iterations);

  try {
    return await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ciphertext);
  } catch {
    throw new ResumeDecryptError();
  }
}

export function isPdfBytes(bytes: ArrayBuffer): boolean {
  const header = new Uint8Array(bytes, 0, Math.min(5, bytes.byteLength));
  return (
    header.length === 5 &&
    header[0] === 0x25 &&
    header[1] === 0x50 &&
    header[2] === 0x44 &&
    header[3] === 0x46 &&
    header[4] === 0x2d
  );
}

export function triggerPdfDownload(bytes: ArrayBuffer, filename = RESUME_DOWNLOAD_NAME) {
  const blob = new Blob([bytes], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.rel = 'noopener';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1_000);
}
