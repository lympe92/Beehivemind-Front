import { HttpInterceptorFn } from '@angular/common/http';
import { environment } from '../../../environments/environment';

/**
 * Authentication is carried by an HttpOnly cookie set by the backend, so the
 * token is never exposed to JavaScript. We only need to send credentials on
 * our own API calls; the cookie does the rest. Admin/employee endpoints use a
 * separate cookie, but the backend selects it by route — the frontend just
 * needs credentials enabled here too.
 *
 * A write also says it comes from the app (`X-Requested-With`): the API lets
 * the cookie sign a write in only with that header or a JSON body, which a form
 * on another site cannot send. Reads go without it, so they stay simple
 * requests with no CORS preflight.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith(environment.apiUrl)) return next(req);

  const write = req.method !== 'GET' && req.method !== 'HEAD';

  return next(
    req.clone({
      withCredentials: true,
      ...(write ? { setHeaders: { 'X-Requested-With': 'XMLHttpRequest' } } : {}),
    }),
  );
};
