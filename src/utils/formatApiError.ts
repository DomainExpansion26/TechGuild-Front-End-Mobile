export function isHtmlResponse(text: string): boolean {
  const lower = text.trim().toLowerCase();
  return (
    lower.startsWith('<!doctype html') ||
    lower.startsWith('<html') ||
    /<(head|body|title|meta)\b/i.test(text)
  );
}

function decodeHtmlEntities(str: string): string {
  return str
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'");
}

function stripHtmlTags(str: string): string {
  return str
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function extractTextFromHtml(html: string): string | null {
  if (!html || typeof html !== 'string') {
    return null;
  }
  const bodyMatch = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  if (bodyMatch?.[1]) {
    const cleaned = decodeHtmlEntities(stripHtmlTags(bodyMatch[1]));
    if (cleaned) {
      return cleaned.slice(0, 240);
    }
  }
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  if (titleMatch?.[1]) {
    const cleaned = decodeHtmlEntities(stripHtmlTags(titleMatch[1]));
    if (cleaned) {
      return cleaned.slice(0, 240);
    }
  }
  const fallback = decodeHtmlEntities(stripHtmlTags(html));
  return fallback ? fallback.slice(0, 240) : null;
}

export function extractApiErrorMessage(data: unknown, status?: number): string {
  if (data && typeof data === 'object') {
    const obj = data as Record<string, unknown>;
    if (Array.isArray(obj.errors) && obj.errors.length > 0) {
      return obj.errors
        .map((err) => {
          if (typeof err === 'string') {
            return err;
          }
          if (err && typeof err === 'object') {
            const e = err as Record<string, unknown>;
            return String(e.message ?? e.msg ?? JSON.stringify(e));
          }
          return String(err);
        })
        .join('. ');
    }
    if (Array.isArray(obj.detail) && obj.detail.length > 0) {
      return obj.detail
        .map((err) => {
          if (typeof err === 'string') {
            return err;
          }
          if (err && typeof err === 'object') {
            const e = err as Record<string, unknown>;
            return String(e.msg ?? e.message ?? JSON.stringify(e));
          }
          return String(err);
        })
        .join('. ');
    }
    if (typeof obj.message === 'string' && obj.message.trim()) {
      return obj.message.trim();
    }
    if (typeof obj.error === 'string' && obj.error.trim()) {
      return obj.error.trim();
    }
    if (typeof obj.detail === 'string' && obj.detail.trim()) {
      return obj.detail.trim();
    }
    if (typeof obj.title === 'string' && obj.title.trim()) {
      return obj.title.trim();
    }
  } else if (typeof data === 'string' && data.trim()) {
    const trimmed = data.trim();
    if (isHtmlResponse(trimmed)) {
      const extracted = extractTextFromHtml(trimmed);
      if (extracted) {
        return extracted;
      }
    } else {
      return trimmed;
    }
  }

  switch (status) {
    case 400:
      return 'Bad request. Please verify the provided details.';
    case 401:
      return 'Unauthorized. Please check your credentials or sign in again.';
    case 403:
      return 'Forbidden. You do not have permission to access this resource.';
    case 404:
      return 'The requested resource was not found.';
    case 409:
      return 'A conflict occurred with an existing record.';
    case 422:
      return 'Validation failed. Please verify your input fields.';
    case 429:
      return 'Too many requests. Please slow down and try again later.';
    case 500:
    case 502:
    case 503:
    case 504:
      return 'Server error. Please try again later.';
    default:
      return status
        ? `Request failed with status ${status}`
        : 'Network error. Please check your connection.';
  }
}

export function getErrorMessage(error: unknown, fallback = 'Something went wrong.'): string {
  if (!error) {
    return fallback;
  }
  if (typeof error === 'string') {
    return isHtmlResponse(error) ? extractTextFromHtml(error) || fallback : error;
  }
  if (error instanceof Error) {
    const msg = error.message?.trim();
    if (msg) {
      return isHtmlResponse(msg) ? extractTextFromHtml(msg) || fallback : msg;
    }
  }
  return fallback;
}
