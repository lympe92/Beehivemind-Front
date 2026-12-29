import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { youtubeEmbedUrl } from '../../../../core/help/help-video';

/**
 * YouTube's player for one video (brief `YOUTUBE-PLAYER-2026-12-29`), filling
 * whatever box it is put in. Rendering it is what asks YouTube, and it starts
 * playing at once: a parent draws it only after the visitor pressed play.
 * Usage: `<app-youtube-player [key]="video.youtube" [title]="video.title" />`.
 */
@Component({
  selector: 'app-youtube-player',
  standalone: true,
  templateUrl: './youtube-player.html',
  styleUrl: './youtube-player.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class YoutubePlayerComponent {
  private sanitizer = inject(DomSanitizer);

  /** The id in `youtu.be/<id>`. */
  readonly key = input.required<string>();
  readonly title = input.required<string>();

  // Safe to trust: the address is built here from a fixed host and an encoded id out of our own table.
  readonly src = computed(() => this.sanitizer.bypassSecurityTrustResourceUrl(youtubeEmbedUrl(this.key())));
}
