/**
 * サイトのベースURL (末尾スラッシュなし)
 * 優先順位: NEXT_PUBLIC_SITE_URL > Vercel の本番URL > localhost
 */
const resolveSiteUrl = (): string => {
  const explicit = process.env['NEXT_PUBLIC_SITE_URL'];
  if (explicit != null && explicit !== '') {
    return explicit.replace(/\/+$/, '');
  }

  const vercel = process.env['VERCEL_PROJECT_PRODUCTION_URL'];
  if (vercel != null && vercel !== '') {
    return `https://${vercel}`;
  }

  return 'http://localhost:3001';
};

export const SITE_URL = resolveSiteUrl();
