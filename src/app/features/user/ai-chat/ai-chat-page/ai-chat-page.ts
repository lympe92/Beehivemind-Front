import {
  AfterViewChecked,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  OnInit,
  signal,
  viewChild,
} from '@angular/core';
import { DatePipe, Location } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Store } from '@ngrx/store';
import { AiChatActions } from '../../../../store/ai-chat/ai-chat.actions';
import {
  selectActiveConversation,
  selectActiveConversationId,
  selectActiveConversationLoading,
  selectMessages,
  selectQuota,
  selectQuotaExceeded,
  selectSendError,
  selectSending,
} from '../../../../store/ai-chat/ai-chat.selectors';
import { AiMessage, SendMessageRequest } from '../../../../core/models/ai-chat.model';
import { beehiveLabel } from '../../../../core/models/beehive.model';
import { selectAllBeehives } from '../../../../store/beehives/beehives.selectors';
import { BeehivesActions } from '../../../../store/beehives/beehives.actions';
import { selectAllApiaries } from '../../../../store/apiaries/apiaries.selectors';
import { ApiariesActions } from '../../../../store/apiaries/apiaries.actions';
import { ConversationListComponent } from '../conversation-list/conversation-list';
import { ChatMessageComponent } from '../chat-message/chat-message';
import { CardComponent } from '../../../../shared/components/ui/card/card';
import { CalloutComponent } from '../../../../shared/components/ui/callout/callout';
import { AiAssistantStatusService } from '../../../../core/services/ai-assistant-status.service';
import { AiChatService } from '../../../../core/services/ai-chat.service';

/** General questions: the assistant cannot see the beekeeper's data. */
const EXAMPLE_PROMPTS = [
  'When is honey ready to harvest?',
  'How do I tell European from American foulbrood?',
  'What should a September inspection look for?',
];

/** With a hive in front of the assistant, the questions are about that hive. */
const HIVE_PROMPTS = [
  'What should I do first for this hive?',
  'Why is this hive in this state?',
  'What should I look for at the next inspection?',
];

@Component({
  selector: 'app-ai-chat-page',
  standalone: true,
  imports: [DatePipe, RouterLink, ConversationListComponent, ChatMessageComponent, CardComponent, CalloutComponent],
  templateUrl: './ai-chat-page.html',
  styleUrl: './ai-chat-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AiChatPageComponent implements OnInit, AfterViewChecked {
  private store      = inject(Store);
  private route      = inject(ActivatedRoute);
  private router     = inject(Router);
  private location   = inject(Location);
  private destroyRef = inject(DestroyRef);
  /** Off (or not yet known): the composer locks and a callout says so. */
  private chat       = inject(AiChatService);
  readonly assistant = inject(AiAssistantStatusService);

  // ── NgRx signals ────────────────────────────────────────────
  activeConversationId = this.store.selectSignal(selectActiveConversationId);
  activeConversation   = this.store.selectSignal(selectActiveConversation);
  allMessages          = this.store.selectSignal(selectMessages);
  isSending            = this.store.selectSignal(selectSending);
  isLoadingHistory     = this.store.selectSignal(selectActiveConversationLoading);
  sendError            = this.store.selectSignal(selectSendError);
  quota                = this.store.selectSignal(selectQuota);
  quotaExceeded        = this.store.selectSignal(selectQuotaExceeded);
  private beehives     = this.store.selectSignal(selectAllBeehives);
  private apiaries     = this.store.selectSignal(selectAllApiaries);

  // ── Local signals ────────────────────────────────────────────
  inputMessage = signal('');

  /**
   * The hive whose data the assistant is given, from `?beehive=` when the
   * chat is opened from a diagnosis. Sent with the first message of a new
   * conversation only; the API keeps it on the conversation after that, and
   * the chip reads it from the conversation from then on.
   */
  contextBeehiveId = signal<number | null>(null);

  // ── Computed ─────────────────────────────────────────────────
  // A pending reply shows as the thinking row; a failed one is not shown
  // at all (the moment it fails the callout says so, and after a reload an
  // empty bubble would say nothing). The question it answered stays.
  visibleMessages = computed(() =>
    this.allMessages().filter(m => (m.role === 'user' || m.role === 'assistant') && m.status === 'done')
  );
  characterCount = computed(() => this.inputMessage().length);
  canSend = computed(() =>
    this.assistant.enabled() &&
    this.inputMessage().trim().length > 0 &&
    this.inputMessage().length <= 4000 &&
    !this.isSending() &&
    !this.quotaExceeded()
  );
  charWarning = computed(() => this.characterCount() > 3500);

  /** "Hive 12 · North Field", for the context chip. */
  contextLabel = computed(() => {
    const id = this.contextBeehiveId() ?? this.activeConversation()?.beehiveId ?? null;
    if (id === null) return null;
    const hive   = this.beehives().find(b => b.id === id);
    const apiary = hive ? this.apiaries().find(a => a.id === hive.apiaryId) : null;
    const name   = hive ? beehiveLabel(hive) : 'Beehive';
    return apiary ? `${name} · ${apiary.name}` : name;
  });

  /** The line under the composer on a free plan; nothing on a paid one. */
  quotaLabel = computed(() => {
    const q = this.quota();
    if (!q || q.limit === null) return null;
    const left = q.remaining ?? 0;
    return `${left} of ${q.limit} free message${q.limit === 1 ? '' : 's'} left this month`;
  });

  /** Questions to start from: about the hive when one is attached, general ones otherwise. */
  readonly examplePrompts = computed(() => (this.contextLabel() ? HIVE_PROMPTS : EXAMPLE_PROMPTS));

  // ── Scroll ───────────────────────────────────────────────────
  private messagesContainer = viewChild<ElementRef<HTMLDivElement>>('messagesContainer');
  private composer = viewChild<ElementRef<HTMLTextAreaElement>>('composer');
  private shouldScroll = false;

  // ── State ────────────────────────────────────────────────────
  private pendingInput = '';
  private isNewMode = true;

  constructor() {
    // Restore the input when the send itself failed (not when the reply did:
    // the question was stored, sending it again would duplicate it).
    effect(() => {
      const sending = this.isSending();
      if (!sending && this.pendingInput) {
        if (this.sendError() && this.allMessages().every(m => m.content !== this.pendingInput)) {
          this.inputMessage.set(this.pendingInput);
        }
        this.pendingInput = '';
      }
    });

    // After the first message of a new conversation: update the URL without
    // re-triggering the route load, and drop the query string with it. The
    // hive stays visible through the conversation the store built from the send.
    effect(() => {
      const id = this.activeConversationId();
      if (id && this.isNewMode) {
        this.location.replaceState(`/user/ai-chat/${id}`);
        this.isNewMode = false;
        this.contextBeehiveId.set(null);
      }
    });

    // The textarea follows the signal. A one-way [value] binding only writes
    // the DOM when Angular sees the value change, and after a send the sent
    // text sometimes stayed in the box while it was disabled.
    effect(() => {
      const value = this.inputMessage();
      const el = this.composer()?.nativeElement;
      if (el && el.value !== value) el.value = value;
    });

    // Queue scroll to bottom whenever visible messages change
    effect(() => {
      this.visibleMessages();
      this.isSending();
      this.shouldScroll = true;
    });
  }

  ngOnInit(): void {
    this.assistant.load();
    // Wake the model while the beekeeper is still typing the question.
    this.chat.warm().subscribe({ error: () => {} });
    this.store.dispatch(BeehivesActions.load());
    this.store.dispatch(ApiariesActions.load());
    this.store.dispatch(AiChatActions.loadQuota());

    this.route.params
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(params => {
        const id = params['id'];
        if (id) {
          this.isNewMode = false;
          this.contextBeehiveId.set(null);
          this.store.dispatch(AiChatActions.loadConversation({ id: Number(id) }));
        } else {
          const beehive = Number(this.route.snapshot.queryParamMap.get('beehive'));
          this.startNew(beehive > 0 ? beehive : null);
        }
      });
  }

  /** An empty thread, about one hive or none. */
  private startNew(beehiveId: number | null): void {
    this.isNewMode = true;
    this.contextBeehiveId.set(beehiveId);
    this.store.dispatch(AiChatActions.clearActive());
  }

  ngAfterViewChecked(): void {
    if (this.shouldScroll) {
      const el = this.messagesContainer()?.nativeElement;
      if (el) el.scrollTop = el.scrollHeight;
      this.shouldScroll = false;
    }
  }

  // ── Actions ──────────────────────────────────────────────────

  /**
   * Reset here, not through the route: after the first message the URL was
   * swapped with replaceState, so the router still holds `/user/ai-chat`
   * and a navigation to it changes no param — the route subscription would
   * never fire, and the next question would go to the old conversation.
   */
  newConversation(): void {
    this.startNew(null);
    this.router.navigate(['/user/ai-chat']);
  }

  selectConversation(id: number): void {
    this.router.navigate(['/user/ai-chat', id]);
  }

  dropContext(): void {
    this.contextBeehiveId.set(null);
    this.router.navigate([], { queryParams: {}, replaceUrl: true });
  }

  sendMessage(): void {
    const content = this.inputMessage().trim();
    if (!content || !this.canSend()) return;

    const optimisticMessage: AiMessage = {
      id: -Date.now(),
      conversationId: this.activeConversationId() ?? 0,
      role: 'user',
      status: 'done',
      content,
      error: null,
      userFeedback: null,
      createdAt: new Date().toISOString(),
    };

    const conversationId = this.activeConversationId();
    const beehiveId = conversationId ? null : this.contextBeehiveId();

    const payload: SendMessageRequest = {
      message: content,
      ...(conversationId ? { conversation_id: conversationId } : {}),
      ...(beehiveId ? { beehive_id: beehiveId } : {}),
    };

    this.pendingInput = content;
    this.inputMessage.set('');

    this.store.dispatch(AiChatActions.sendMessage({ payload, optimisticMessage }));
  }

  onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.sendMessage();
    }
  }

  onInput(event: Event): void {
    this.inputMessage.set((event.target as HTMLTextAreaElement).value);
  }

  tryPrompt(prompt: string): void {
    this.inputMessage.set(prompt);
    this.composer()?.nativeElement.focus();
  }

  trackById(_: number, item: { id: number }): number {
    return item.id;
  }
}
