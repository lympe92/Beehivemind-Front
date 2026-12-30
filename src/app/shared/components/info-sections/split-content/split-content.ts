import { Component, input } from '@angular/core';
import { ImageComponent } from '../../ui/image/image';
import { ImageConfig } from '../../ui/image/image.model';
import { MediaSide, SplitContentStep } from './split-content.model';
import { ChatExampleComponent } from '../../ui/chat-example/chat-example';
import { ChatExample } from '../../ui/chat-example/chat-example.model';
import { LinkButtonComponent } from '../../ui/link-button/link-button';
import { CtaLink } from '../../ui/link-button/link-button.model';

/**
 * The explaining section: artwork one side, a heading and a paragraph the
 * other, no call to action. Two-up at 992 on its own grid. The description is
 * a `p` at the h4 size, never an h4. `steps` takes a short labelled sequence,
 * `points` a dotted list of short names with an optional `note` under it.
 * `frame="phone"` draws the image as a screen of the phone app, in a phone
 * frame, from 992 up only.
 * `chat` puts a conversation with Aristaeus where the image would be
 * (`<app-chat-example>`), and `cta` one outline link under the body: the
 * section's only call to action, for the band that leads to his page.
 * Alternate `mediaSide` by index across a repeated series.
 * Usage: `<section app-split-content mediaSide="end" …></section>`.
 */
@Component({
  selector: 'section[app-split-content]',
  standalone: true,
  imports: [ImageComponent, ChatExampleComponent, LinkButtonComponent],
  templateUrl: './split-content.html',
  host: { class: 'split-content' },
})
export class SplitContentComponent {
  title = input.required<string>();
  description = input.required<string>();
  image = input<ImageConfig | undefined>(undefined);
  chat = input<ChatExample | undefined>(undefined);
  cta = input<CtaLink | undefined>(undefined);
  steps = input<SplitContentStep[]>([]);
  points = input<string[]>([]);
  note = input<string>('');
  frame = input<'phone' | undefined>(undefined);
  mediaSide = input<MediaSide>('start');
}
