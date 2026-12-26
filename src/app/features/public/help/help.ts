import { ChangeDetectionStrategy, Component, computed, DestroyRef, inject, PLATFORM_ID, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CtaBannerComponent } from '../../../shared/components/cta-sections/cta-banner/cta-banner';
import { HelpVideoComponent } from '../../../shared/components/ui/help-video/help-video';
import { SeoService } from '../../../core/services/seo.service';
import { SEO_CONFIG } from '../../../core/services/seo.config';
import { cardLength, HELP_CONTACT, HELP_SECTIONS, HELP_TOUR, HelpSectionId, searchHelp, sectionArticles } from '../../../core/help/help-center';

/** Below this the sections fold (Help center design, frame 5). */
const PHONE = '(max-width: 767px)';

/**
 * The help center's index (brief HELP-CENTER-AND-VIDEOS-2026-12-24; Help
 * center design, frames 1, 2 and 5): the tour, a search, and every article
 * under its section. It holds no words of its own beyond its heading: the
 * articles are `core/help/help-center.ts`.
 *
 * The search runs here, over what is already loaded. On a phone the sections
 * fold, the first one open; the prerendered page has them all open, so every
 * link is in the HTML a crawler reads.
 */
@Component({
  selector: 'app-help',
  standalone: true,
  imports: [RouterLink, CtaBannerComponent, HelpVideoComponent],
  templateUrl: './help.html',
  styleUrl: './help.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HelpComponent {
  private seoService = inject(SeoService);

  readonly tour = HELP_TOUR;
  readonly contact = HELP_CONTACT;
  readonly sections = HELP_SECTIONS.map(section => ({
    ...section,
    articles: sectionArticles(section.id).map(article => ({ article, length: cardLength(article) })),
  }));

  readonly query = signal('');
  readonly asked = computed(() => this.query().trim());
  readonly searching = computed(() => this.asked().length >= 2);
  readonly hits = computed(() => searchHelp(this.query()));

  readonly phone = signal(false);
  private readonly open = signal<ReadonlySet<HelpSectionId>>(new Set<HelpSectionId>(['getting-started']));

  constructor() {
    // In the constructor, not ngOnInit, so the tags are part of the prerender.
    this.seoService.applySEO(SEO_CONFIG['help']);

    if (isPlatformBrowser(inject(PLATFORM_ID))) {
      const media = matchMedia(PHONE);
      const follow = () => this.phone.set(media.matches);
      follow();
      media.addEventListener('change', follow);
      inject(DestroyRef).onDestroy(() => media.removeEventListener('change', follow));
    }
  }

  isOpen(id: HelpSectionId): boolean {
    return !this.phone() || this.open().has(id);
  }

  toggle(id: HelpSectionId): void {
    const next = new Set(this.open());
    if (!next.delete(id)) next.add(id);
    this.open.set(next);
  }

  search(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  clear(): void {
    this.query.set('');
  }
}
