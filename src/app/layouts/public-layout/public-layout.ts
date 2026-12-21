import { Component, DestroyRef, DOCUMENT, inject, OnInit } from '@angular/core';
import { ViewportScroller } from '@angular/common';
import { RouterOutlet, Router, ActivatedRoute, NavigationEnd } from '@angular/router';
import { filter, startWith } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { PublicFooterComponent } from '../footer/public-footer/public-footer';
import { PublicHeaderComponent } from '../header/public-header/public-header';
import { SeoService } from '../../core/services/seo.service';
import { SEO_CONFIG } from '../../core/services/seo.config';

/**
 * The public shell: fixed header, the page, footer. Each page renders its own
 * `<main>` of `<section>`s so the band rhythm rule in base.css
 * (`main > section`) reaches every band.
 */
@Component({
  selector: 'app-public-layout',
  standalone: true,
  imports: [RouterOutlet, PublicFooterComponent, PublicHeaderComponent],
  templateUrl: './public-layout.html',
})
export class PublicLayoutComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly seoService = inject(SeoService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly document = inject(DOCUMENT);
  private readonly viewportScroller = inject(ViewportScroller);

  ngOnInit(): void {
    // A link to a heading (`/privacy#cookies`) stops short of it by the height
    // of the fixed bar, or the heading would open underneath it.
    this.viewportScroller.setOffset(() => [0, (this.document.querySelector<HTMLElement>('.public-header')?.offsetHeight ?? 0) + 24]);

    this.router.events.pipe(
      filter(e => e instanceof NavigationEnd),
      startWith(null),
      takeUntilDestroyed(this.destroyRef),
    ).subscribe(() => {
      const seoKey = this.activatedRoute.firstChild?.snapshot.data?.['seoKey'];
      if (seoKey && SEO_CONFIG[seoKey]) {
        this.seoService.applySEO(SEO_CONFIG[seoKey]);
      }
    });
  }
}
