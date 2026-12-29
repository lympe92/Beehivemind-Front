import { afterNextRender, ChangeDetectionStrategy, Component, ElementRef, inject, viewChild } from '@angular/core';
import { DialogRef } from '@angular/cdk/dialog';
import { MODAL_DATA } from '../../../../../core/modal/modal.types';
import { HelpVideo } from '../../../../../core/help/help-video';
import { AnalyticsService } from '../../../../../core/services/analytics.service';
import { YoutubePlayerComponent } from '../../youtube-player/youtube-player';
import { ModalShellComponent } from '../modal-shell/modal-shell';

export interface VideoModalData {
  /** The video's name in analytics: `welcome`, `tutorial-feeding`. */
  id: string;
  title: string;
  subtitle?: string;
  video: HelpVideo;
  /** A footer button's words; the dialog closes with `action` when it is pressed. No footer without it. */
  action?: string;
}

export type VideoModalResult = 'action';

/**
 * One help video in a dialog (brief WATCH-IN-GUIDE-2026-12-25): opened by a
 * "Watch" button, so it starts playing at once. Nothing opens it by itself.
 */
@Component({
  selector: 'app-video-modal',
  standalone: true,
  imports: [ModalShellComponent, YoutubePlayerComponent],
  templateUrl: './video-modal.html',
  styleUrl: './video-modal.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VideoModalComponent {
  private dialogRef = inject(DialogRef<VideoModalResult>);
  private analytics = inject(AnalyticsService);
  readonly data = inject<VideoModalData>(MODAL_DATA);

  private readonly player = viewChild<ElementRef<HTMLVideoElement>>('player');
  private reported = false;

  constructor() {
    // The press that opened the dialog is the request to play; a browser that still refuses leaves the poster and its controls.
    afterNextRender(() => {
      // YouTube's frame starts by itself and tells nothing: opening the dialog is the play.
      if (this.data.video.youtube) return this.onPlay();
      this.player()?.nativeElement.play()?.catch(() => {});
    });
  }

  /** Once per opening, however often it is paused and resumed. */
  onPlay(): void {
    if (this.reported) return;
    this.reported = true;
    this.analytics.event('help_video_play', { video: this.data.id });
  }

  close(): void {
    this.dialogRef.close();
  }

  act(): void {
    this.dialogRef.close('action');
  }
}
