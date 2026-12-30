import { Component, input } from '@angular/core';
import { ChatExample } from './chat-example.model';

/**
 * A conversation with Aristaeus as the signed-in app draws it, for the public
 * pages (brief `ARISTAEUS-PUBLIC-SITE-2026-12-30`): his name, the hive it is
 * about, one question and the answer. A picture of the product, not a working
 * chat: the composer is drawn and takes no input, so it is hidden from
 * assistive technology and the whole reads as one figure. The bubbles are the
 * app's own `.app-msg`.
 * Usage: `<app-chat-example [chat]="page.demo.chat" />`.
 */
@Component({
  selector: 'app-chat-example',
  standalone: true,
  templateUrl: './chat-example.html',
  styleUrl: './chat-example.scss',
})
export class ChatExampleComponent {
  chat = input.required<ChatExample>();

  protected list(block: { text: string } | { list: string[] }): string[] | null {
    return 'list' in block ? block.list : null;
  }

  protected text(block: { text: string } | { list: string[] }): string {
    return 'text' in block ? block.text : '';
  }
}
