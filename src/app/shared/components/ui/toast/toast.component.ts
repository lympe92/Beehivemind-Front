import { Component, inject } from '@angular/core';
import { ToastService } from './toast.service';

/**
 * The toaster. Mounted once in app.html. Styles: `.toast*` in
 * styles/components/app/app.css — a white card with a 4px semantic bar and an
 * ink label; `info` is grey because there is no info colour.
 *
 * Masked for Clarity: it renders at the root, outside the masked shell, and a
 * toast can name a record, a team member or an invited address.
 */
@Component({
  selector: 'app-toast',
  standalone: true,
  templateUrl: './toast.component.html',
  host: { 'data-clarity-mask': 'true' },
})
export class ToastComponent {
  protected toastService = inject(ToastService);
  readonly toasts = this.toastService.toasts;
}
