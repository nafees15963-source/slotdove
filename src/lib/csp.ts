/** Content Security Policy for pages. Scripts run only with the nonce of this one
 * response, so injected markup can never execute code. */
export function pagePolicy(nonce: string, supabaseUrl: string | undefined, dev: boolean) {
  const supabase = supabaseUrl?.replace(/\/$/, '') || 'https://*.supabase.co';
  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${dev ? " 'unsafe-eval'" : ''}`,
    "script-src-attr 'none'",
    "style-src 'self' 'unsafe-inline'",
    `img-src 'self' data: blob: ${supabase}`,
    "font-src 'self'",
    `connect-src 'self' ${supabase} ${supabase.replace('https://', 'wss://')}${dev ? ' ws:' : ''}`,
    "manifest-src 'self'",
    "worker-src 'self'",
    "frame-ancestors 'none'",
    "frame-src 'none'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    ...(dev ? [] : ['upgrade-insecure-requests']),
  ].join('; ');
}
