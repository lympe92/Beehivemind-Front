import { ElementRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';

/**
 * The signed-in shells scroll inside `.user-content`, which the router's own
 * scroll handling (app.config.ts, the window only) never touches: a page
 * opened from the middle of another would open at its middle. Brings the panel
 * back to the top when the path changes; a change of query parameters alone
 * (a deep link taken off the URL) leaves it. Call in an injection context.
 */
export function scrollToTopOnNewPage(panel: () => ElementRef<HTMLElement> | undefined): void {
  const router = inject(Router);
  const pathOf = (url: string) => url.split(/[?#]/)[0];
  let path = pathOf(router.url);

  router.events
    .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd), takeUntilDestroyed())
    .subscribe(e => {
      const next = pathOf(e.urlAfterRedirects);
      if (next === path) return;
      path = next;
      const el = panel()?.nativeElement;
      if (el) el.scrollTop = 0;
    });
}
