import type { ThemeMode } from './cipher';

export interface SecretNotePayload {
  text: string;
  from?: string;
  theme?: ThemeMode;
}

const OBFUSCATION_KEY = 'BriiCoder☆SecretKey';

function xorBytes(data: Uint8Array): Uint8Array {
  const keyBytes = new TextEncoder().encode(OBFUSCATION_KEY);
  const out = new Uint8Array(data.length);
  for (let i = 0; i < data.length; i++) {
    out[i] = data[i] ^ keyBytes[i % keyBytes.length];
  }
  return out;
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
}

function base64UrlToBytes(str: string): Uint8Array {
  const padded = str.replaceAll('-', '+').replaceAll('_', '/') + '==='.slice((str.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function encodeSecretNote(payload: SecretNotePayload): string {
  const clean: SecretNotePayload = {
    text: payload.text.trim(),
    ...(payload.from?.trim() ? { from: payload.from.trim() } : {}),
    ...(payload.theme ? { theme: payload.theme } : {}),
  };
  const jsonBytes = new TextEncoder().encode(JSON.stringify(clean));
  return bytesToBase64Url(xorBytes(jsonBytes));
}

export function decodeSecretNote(encoded: string): SecretNotePayload | null {
  try {
    const rawBytes = xorBytes(base64UrlToBytes(encoded.trim()));
    const json = new TextDecoder().decode(rawBytes);
    const parsed = JSON.parse(json) as Partial<SecretNotePayload>;
    if (!parsed || typeof parsed.text !== 'string' || parsed.text.length === 0) {
      return null;
    }
    return {
      text: parsed.text,
      from: typeof parsed.from === 'string' ? parsed.from : undefined,
      theme:
        parsed.theme === 'paper' || parsed.theme === 'dev' || parsed.theme === 'hydra'
          ? parsed.theme
          : undefined,
    };
  } catch {
    return null;
  }
}

export function parseNoteFromHash(hash: string): SecretNotePayload | null {
  const match = hash.match(/#note=([A-Za-z0-9\-_]+)/);
  if (!match) return null;
  return decodeSecretNote(match[1]);
}

export function buildShareUrl(payload: SecretNotePayload): string {
  const base = `${window.location.origin}${window.location.pathname}`;
  return `${base}#note=${encodeSecretNote(payload)}`;
}
