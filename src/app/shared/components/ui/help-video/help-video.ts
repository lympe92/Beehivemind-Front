import { ChangeDetectionStrategy, Component, computed, ElementRef, inject, input, signal, viewChild } from '@angular/core';
import { YoutubePlayerComponent } from '../youtube-player/youtube-player';
import { HelpVideo, videoLength } from '../../../../core/help/help-video';
import { AnalyticsService } from '../../../../core/services/analytics.service';

/**
 * A help video on a page (Help center design): the poster with one button and
 * the length, then the player once it has been pressed: YouTube's where the
 * video has an id there, the browser's own on the file otherwise. Nothing is
 * fetched but the poster until then, and nothing plays unasked. A caption goes
 * in as content.
 * Usage: `<app-help-video [video]="article.video">What it shows</app-help-video>`.
 */
@Component({
  selector: 'app-help-video',
  standalone: true,
  imports: [YoutubePlayerComponent],
  templateUrl: './help-video.html',
  styleUrl: './help-video.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HelpVideoComponent {
  private analytics = inject(AnalyticsService);

  readonly video = input.required<HelpVideo>();

  readonly started = signal(false);
  readonly length = computed(() => videoLength(this.video().seconds));

  private readonly player = viewChild<ElementRef<HTMLVideoElement>>('player');
  private reported = '';

  start(): void {
    this.started.set(true);
    // What happens inside YouTube's frame cannot be seen from here: the press is the play.
    if (this.video().youtube) return this.onPlay();
    // The press is the request to play; a browser that still refuses leaves the poster and its controls.
    this.player()?.nativeElement.play()?.catch(() => {});
  }

  /** Once per video, however often it is paused and resumed. */
  onPlay(): void {
    const id = this.video().id;
    if (this.reported === id) return;
    this.reported = id;
    this.analytics.event('help_video_play', { video: id });
  }
}
