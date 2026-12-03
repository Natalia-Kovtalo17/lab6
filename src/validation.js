import { baseUrl } from './config.js';
import { badRequest } from './errors.js';

export const CODE_PATTERN = /^[A-Za-z0-9_-]{3,32}$/;
const RESERVED = new Set(['api', 'docs', 'health']);
const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]', '0.0.0.0']);

export const isReserved = (code) => RESERVED.has(code.toLowerCase());

export function validateBody(body, allowedFields) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw badRequest('Body must be a JSON object with Content-Type application/json');
  }
  const unknown = Object.keys(body).find((key) => !allowedFields.includes(key));
  if (unknown !== undefined) throw badRequest(`Unknown field: ${unknown}`);
}

function isOwnAddress(url) {
  const host = url.hostname.replace(/\.$/, '');
  const ownHost = baseUrl.hostname;
  const sameHost = host === ownHost || (LOCAL_HOSTS.has(host) && LOCAL_HOSTS.has(ownHost));
  return sameHost && url.port === baseUrl.port;
}

export function validateUrl(value) {
  const message = 'url must be a valid http or https address';
  if (typeof value !== 'string' || !/^https?:\/\/[^\s]+$/i.test(value) || !URL.canParse(value)) {
    throw badRequest(message);
  }
  const url = new URL(value);
  if (value.length > 2048 || url.href.length > 2048) {
    throw badRequest('url is too long');
  }
  if (isOwnAddress(url)) throw badRequest('url must not point to this service');
  return url.href;
}

export function validateAlias(alias) {
  if (typeof alias !== 'string' || !CODE_PATTERN.test(alias)) {
    throw badRequest('alias must contain 3-32 characters: letters, digits, _ or -');
  }
  if (isReserved(alias)) throw badRequest('alias is reserved');
  return alias;
}
