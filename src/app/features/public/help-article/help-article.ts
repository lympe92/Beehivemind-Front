import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CtaBannerComponent } from '../../../shared/components/cta-sections/cta-banner/cta-banner';
import { HelpVideoComponent } from '../../../shared/components/ui/help-video/help-video';
import { LinkButtonComponent } from '../../../shared/components/ui/link-button/link-button';
import { NotFoundComponent } from '../not-found/not-found';
import { SeoService } from '../../../core/services/seo.service';
import { HELP_CONTACT, helpArticle, HelpArticle, helpSection, neighbours, sectionArticles } from '../../../core/help/help-center';
import { helpArticleSeo } from '../../../core/help/help-seo';

/**
 * One article of the help center (Help center design, frames 3, 4 and 6):
 * `/help/<slug>`. It draws a `HelpArticle` block by block and holds no words
 * of its own; the articles are `core/help/help-center.ts`. A slug no article
 * has renders the 404, which marks itself for the server.
 */
@Component({
  selector: 'app-help-article',
  standalone: true,
  imports: [RouterLink, CtaBannerComponent, HelpVideoComponent, LinkButtonComponent, NotFoundComponent],
  templateUrl: './help-article.html',
  styleUrl: './help-article.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HelpArticleComponent {
  private seoService = inject(SeoService);

  readonly contact = HELP_CONTACT;
  readonly article = signal<HelpArticle | null>(null);
  readonly section = computed(() => {
    const article = this.article();
    return article ? helpSection(article.section) : null;
  });
  readonly siblings = computed(() => {
    const article = this.article();
    return article ? sectionArticles(article.section) : [];
  });
  readonly pager = computed(() => {
    const article = this.article();
    return article ? neighbours(article) : { previous: null, next: null };
  });

  constructor() {
    // One article leads to the next without the component being rebuilt, and
    // the first value arrives here, in the constructor, so the tags are part
    // of the prerender.
    inject(ActivatedRoute).paramMap.pipe(takeUntilDestroyed()).subscribe(params => {
      const article = helpArticle(params.get('slug'));
      this.article.set(article);
      if (article) this.seoService.applySEO(helpArticleSeo(article));
    });
  }

  /** Another article's title and line, for a box or a link that names it. */
  other(slug: string): HelpArticle | null {
    return helpArticle(slug);
  }
}
