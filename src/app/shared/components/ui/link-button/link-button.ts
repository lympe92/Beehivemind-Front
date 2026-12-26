import { Component, computed, input } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { Params, RouterLink } from '@angular/router';

export type ButtonVariant = 'primary' | 'secondary' | 'outline';
export type ButtonSize = 'sm' | 'md' | 'lg';

/**
 * The navigating twin of `ButtonComponent`: the same `.btn` classes on an <a>.
 * Page configs describe a call to action as a `CtaLink`; every section renders
 * it through this component. An absolute http(s) `routerLink` is treated as an
 * external destination and opens in a new tab.
 */
@Component({
  selector: 'app-link',
  standalone: true,
  imports: [RouterLink, NgTemplateOutlet],
  templateUrl: './link-button.html',
})
export class LinkButtonComponent {
  variant = input<ButtonVariant>('primary');
  size = input<ButtonSize>('md');
  routerLink = input.required<string | unknown[]>();
  fullWidth = input<boolean>(false);
  /** For an internal link that carries a query: the app's `?add=` deep links. */
  queryParams = input<Params | null>(null);

  readonly external = computed(() => {
    const link = this.routerLink();
    return typeof link === 'string' && /^https?:\/\//i.test(link);
  });

  readonly classes = computed(
    () => 'btn btn--' + this.variant() + ' btn--' + this.size() + (this.fullWidth() ? ' btn--full' : ''),
  );
}
