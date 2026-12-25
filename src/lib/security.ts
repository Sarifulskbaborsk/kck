/**
 * Safe URL & input validation utilities for KCK GROUP.
 * Prevents unsafe schemes (javascript:, data:, vbscript:) on user/DB-managed links.
 */

export const AUTHORIZED_ADMIN_EMAILS = [
  'sksariful35724@gmail.com',
  'sksariful357@gmail.com',
] as const;

export const AUTHORIZED_ADMIN_EMAIL = AUTHORIZED_ADMIN_EMAILS[0];

export function isAuthorizedAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  return (AUTHORIZED_ADMIN_EMAILS as readonly string[]).includes(normalized);
}

const ALLOWED_EXTERNAL_PROTOCOLS = new Set(['http:', 'https:']);
const ALLOWED_SOCIAL_PROTOCOLS = new Set(['http:', 'https:', 'mailto:', 'tel:']);

export function sanitizeExternalUrl(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  // Allow root-relative local asset paths (e.g. /src/assets/...)
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (ALLOWED_EXTERNAL_PROTOCOLS.has(parsed.protocol)) {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function sanitizeSocialUrl(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (ALLOWED_SOCIAL_PROTOCOLS.has(parsed.protocol)) {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 80);
}

const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/svg+xml',
]);

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10MB

export function validateImageUpload(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return 'Only JPG, PNG, WebP, or SVG images are allowed.';
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return 'Image file size must be 10 MB or less.';
  }
  return null;
}

export interface ContactFormInput {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}

export function validateContactForm(input: ContactFormInput): Record<string, string> {
  const errors: Record<string, string> = {};
  const name = input.name.trim();
  const email = input.email.trim();
  const phone = input.phone.trim();
  const subject = input.subject.trim();
  const message = input.message.trim();

  if (name.length < 2 || name.length > 120) {
    errors.name = 'Please enter your full name (2–120 characters).';
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email) || email.length > 180) {
    errors.email = 'Please enter a valid email address.';
  }
  if (phone && (phone.length < 6 || phone.length > 25 || !/^[0-9+\-() ]+$/.test(phone))) {
    errors.phone = 'Please enter a valid phone number or leave it blank.';
  }
  if (subject.length < 3 || subject.length > 160) {
    errors.subject = 'Please add a clear subject (3–160 characters).';
  }
  if (message.length < 10 || message.length > 4000) {
    errors.message = 'Message must be between 10 and 4,000 characters.';
  }
  return errors;
}

export function formatDisplayDate(dateStr: string | null | undefined): string {
  if (!dateStr) return 'TBA';
  const parsed = new Date(dateStr.includes('T') ? dateStr : `${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}
