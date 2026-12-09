import { ChangeEvent, useEffect, useRef, useState } from 'react';
import {
  AudioLines,
  Image as ImageIcon,
  Keyboard,
  Mic,
  Plus,
  Send,
  Square,
  Upload,
  X,
} from 'lucide-react';
import { POCKET_GALLERY } from '../../data/initialState';
import {
  InputMode,
  MessageChannel,
  MessageThread,
  SurfaceStyle,
  TextSize,
} from '../../types/os';
import { AudioClipPlayer, ImageThumb } from '../MediaWidgets';
import { getServiceAccent } from '../../utils/serviceTokens';

export const MESSAGE_CHANNELS: ('All' | MessageChannel)[] = [
  'All',
  'WhatsApp',
  'Telegram',
  'Signal',
  'SMS',
];

const CHANNEL_DESCRIPTORS: Record<MessageChannel, string> = {
  SMS: 'Carrier SMS',
  WhatsApp: 'WhatsApp Bridge',
  Telegram: 'Telegram Cloud',
  Signal: 'Signal Encrypted',
};

interface MessagesAppProps {
  threads: MessageThread[];
  selectedChannel: 'All' | MessageChannel;
  activeThreadId: string | null;
  focusIndex: number;
  textSize: TextSize;
  surfaceStyle: SurfaceStyle;
  highContrast: boolean;
  isDarkActive: boolean;
  useServiceTokens: boolean;
  monoAudio: boolean;
  inputMode: InputMode;
  draft: string;
  t9PendingChar: string | null;
  isRecording: boolean;
  isTranscribing: boolean;
  voiceRecordMode: 'dictate' | 'audioNote';
  onSelectChannel: (channel: 'All' | MessageChannel) => void;
  onSelectThread: (threadId: string) => void;
  onCreateThread: (contact: string, channel: MessageChannel) => void;
  onFocusChange: (idx: number) => void;
  onDraftChange: (value: string) => void;
  onSendDraft: () => void;
  onSendImage: (url: string, alt: string) => void;
  onToggleInputMode: () => void;
  onToggleVoiceDictation: (mode: 'dictate' | 'audioNote') => void;
  onExpandImage: (src: string, alt: string) => void;
}

export function MessagesApp({
  threads,
  selectedChannel,
  activeThreadId,
  focusIndex,
  textSize,
  surfaceStyle,
  highContrast,
  isDarkActive,
  useServiceTokens,
  monoAudio,
  inputMode,
  draft,
  t9PendingChar,
  isRecording,
  isTranscribing,
  voiceRecordMode,
  onSelectChannel,
  onSelectThread,
  onCreateThread,
  onFocusChange,
  onDraftChange,
  onSendDraft,
  onSendImage,
  onToggleInputMode,
  onToggleVoiceDictation,
  onExpandImage,
}: MessagesAppProps) {
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newContact, setNewContact] = useState('');
  const [newChannel, setNewChannel] = useState<MessageChannel>('WhatsApp');
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  const activeThread = threads.find((t) => t.id === activeThreadId) ?? null;
  const visibleThreads =
    selectedChannel === 'All'
      ? threads
      : threads.filter((t) => t.channel === selectedChannel);

  const isOutlined = surfaceStyle === 'outlined' || highContrast;
  const bodySize =
    textSize === 'xlarge'
      ? 'text-[14.5px]'
      : textSize === 'large'
        ? 'text-[13.5px]'
        : 'text-[12px]';

  useEffect(() => {
    if (activeThread) {
      scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [activeThread?.id, activeThread?.messages.length]);

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    onSendImage(url, file.name.replace(/\.[^.]+$/, ''));
    setGalleryOpen(false);
    e.target.value = '';
  };

  const handleCreate = () => {
    if (!newContact.trim()) return;
    onCreateThread(newContact.trim(), newChannel);
    setNewContact('');
    setCreating(false);
  };

  if (!activeThread) {
    return (
      <div className="flex flex-col h-full px-3 pt-2.5 pb-1">
        <div className="flex items-center justify-between px-0.5 pb-1.5">
          <h2 className="text-[14px] font-semibold text-[#141918] dark:text-[#E8EEEC]">
            Comms Hub
          </h2>
          <button
            type="button"
            onClick={() => setCreating((v) => !v)}
            className="px-2 py-1 rounded-lg bg-[var(--kino-container)] text-[var(--kino-on-container)] text-[10.5px] font-medium flex items-center gap-1"
          >
            <Plus className="w-3 h-3" />
            <span>{creating ? 'Close' : 'New'}</span>
          </button>
        </div>

        {/* Unified Channel Bridge Tabs: All · WhatsApp · Telegram · Signal · SMS */}
        <div
          className={`flex items-center gap-1 pb-2 border-b overflow-x-auto kino-scroll shrink-0 ${
            highContrast
              ? 'border-[#141918] dark:border-[#E8EEEC]'
              : 'border-[#DDE3E0] dark:border-[#242D2B]'
          }`}
        >
          {MESSAGE_CHANNELS.map((ch) => {
            const active = selectedChannel === ch;
            return (
              <button
                key={ch}
                type="button"
                onClick={() => onSelectChannel(ch)}
                className={`px-2 py-1 rounded-lg text-[10.5px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-[var(--kino-accent)] text-[var(--kino-on-accent)]'
                    : 'text-[#4E5A57] dark:text-[#9AA8A4] hover:bg-[#EDF1EF] dark:hover:bg-[#1B2220]'
                }`}
              >
                {ch}
              </button>
            );
          })}
        </div>

        {creating && (
          <div className="mt-2 p-2.5 rounded-xl bg-[#EDF1EF] dark:bg-[#1B2220] space-y-2 shrink-0">
            <input
              type="text"
              value={newContact}
              onChange={(e) => setNewContact(e.target.value)}
              placeholder="Contact name"
              className="w-full px-2 py-1.5 rounded-lg bg-white dark:bg-[#121716] border border-[#D4DCD8] dark:border-[#2A3532] text-[12px] text-[#141918] dark:text-[#E8EEEC]"
            />
            <div className="flex items-center gap-1.5">
              <select
                value={newChannel}
                onChange={(e) => setNewChannel(e.target.value as MessageChannel)}
                className="flex-1 px-2 py-1 rounded-lg bg-white dark:bg-[#121716] border border-[#D4DCD8] dark:border-[#2A3532] text-[11px]"
              >
                <option value="WhatsApp">WhatsApp</option>
                <option value="Telegram">Telegram</option>
                <option value="Signal">Signal</option>
                <option value="SMS">SMS</option>
              </select>
              <button
                type="button"
                onClick={handleCreate}
                disabled={!newContact.trim()}
                className="px-3 py-1 rounded-lg bg-[var(--kino-accent)] text-[var(--kino-on-accent)] text-[11px] font-medium disabled:opacity-40"
              >
                Start
              </button>
            </div>
          </div>
        )}

        <div className="flex-1 py-2 space-y-1.5 overflow-y-auto kino-scroll">
          {visibleThreads.length === 0 ? (
            <div className="py-10 text-center text-[11.5px] text-[#5B6864] dark:text-[#8E9C98]">
              No {selectedChannel} threads yet.
            </div>
          ) : (
            visibleThreads.map((thread, idx) => {
              const lastMsg = thread.messages[thread.messages.length - 1];
              const focused = idx === focusIndex;
              const preview = lastMsg
                ? lastMsg.text
                  ? `${lastMsg.sender === 'me' ? 'You: ' : ''}${lastMsg.text}`
                  : lastMsg.audio
                    ? `Voice note · 0:${String(lastMsg.audio.durationSec).padStart(2, '0')}`
                    : lastMsg.imageUrl
                      ? 'Photo'
                      : ''
                : 'Start conversation';

              return (
                <button
                  key={thread.id}
                  type="button"
                  onMouseEnter={() => onFocusChange(idx)}
                  onClick={() => onSelectThread(thread.id)}
                  className={`w-full text-left px-2.5 py-2 rounded-xl transition-colors ${
                    focused
                      ? isOutlined
                        ? 'bg-[var(--kino-accent)] text-[var(--kino-on-accent)]'
                        : 'bg-[var(--kino-container)] text-[var(--kino-on-container)]'
                      : isOutlined
                        ? 'border border-[#CFD7D3] dark:border-[#2B3633]'
                        : 'hover:bg-[#EDF1EF] dark:hover:bg-[#1B2220]'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span
                      className={`truncate ${
                        textSize === 'xlarge'
                          ? 'text-[15px]'
                          : textSize === 'large'
                            ? 'text-[14px]'
                            : 'text-[13px]'
                      } ${thread.unread ? 'font-bold' : 'font-medium'}`}
                    >
                      {thread.contact}
                    </span>
                    <span
                      className={`text-[10px] font-mono tabular-nums shrink-0 ${
                        focused
                          ? 'opacity-85'
                          : 'text-[#5B6864] dark:text-[#8E9C98]'
                      }`}
                    >
                      {lastMsg?.time ?? ''}
                    </span>
                  </div>
                  <div
                    className={`mt-0.5 flex items-center justify-between gap-2 text-[11px] ${
                      focused
                        ? 'opacity-90'
                        : thread.unread
                          ? 'text-[#141918] dark:text-[#E8EEEC] font-medium'
                          : 'text-[#5B6864] dark:text-[#8E9C98]'
                    }`}
                  >
                    <span className="truncate">{preview}</span>
                    <span
                      className="text-[9.5px] font-semibold shrink-0"
                      style={
                        !focused
                          ? {
                              color: getServiceAccent(
                                thread.channel,
                                isDarkActive,
                                useServiceTokens,
                                highContrast,
                              ),
                            }
                          : undefined
                      }
                    >
                      {thread.channel}
                    </span>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Compact Conversation Header */}
      <div
        className={`px-3.5 py-2 border-b flex items-center justify-between gap-2 ${
          highContrast
            ? 'border-[#141918] dark:border-[#E8EEEC]'
            : 'border-[#DDE3E0] dark:border-[#242D2B]'
        }`}
      >
        <div className="min-w-0">
          <div className="text-[13px] font-semibold truncate text-[#141918] dark:text-[#E8EEEC]">
            {activeThread.contact}
          </div>
          <div
            className="text-[10px] font-medium truncate text-[#5B6864] dark:text-[#8E9C98]"
            style={{
              color: getServiceAccent(
                activeThread.channel,
                isDarkActive,
                useServiceTokens,
                highContrast,
              ),
            }}
          >
            {CHANNEL_DESCRIPTORS[activeThread.channel]}
          </div>
        </div>
        <button
          type="button"
          onClick={onToggleInputMode}
          className="px-2 py-1 rounded-lg bg-[#EDF1EF] dark:bg-[#1B2220] text-[10px] font-medium text-[var(--kino-accent)] flex items-center gap-1 shrink-0"
          title="Switch input mode"
        >
          {inputMode === 'voice' ? (
            <Mic className="w-3 h-3" />
          ) : (
            <Keyboard className="w-3 h-3" />
          )}
          <span className="capitalize">{inputMode}</span>
        </button>
      </div>

      {/* Messages Stream (Text + Photos + Audio Notes) */}
      <div className="flex-1 px-3 py-2.5 space-y-2.5 overflow-y-auto kino-scroll">
        {activeThread.messages.map((msg) => {
          const isMe = msg.sender === 'me';
          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[90%] px-2.5 py-2 rounded-2xl leading-snug space-y-1.5 ${bodySize} ${
                  isMe
                    ? 'bg-[var(--kino-accent)] text-[var(--kino-on-accent)] rounded-br-sm'
                    : isOutlined
                      ? 'bg-transparent border border-[#3F4B48] dark:border-[#9AA8A4] text-[#141918] dark:text-[#E8EEEC] rounded-bl-sm'
                      : 'bg-[#EDF1EF] text-[#141918] dark:bg-[#1C2422] dark:text-[#E8EEEC] rounded-bl-sm'
                }`}
              >
                {msg.imageUrl && (
                  <ImageThumb
                    src={msg.imageUrl}
                    alt={msg.imageAlt || 'Shared photo'}
                    onExpand={onExpandImage}
                  />
                )}
                {msg.audio && (
                  <AudioClipPlayer
                    audio={msg.audio}
                    inverted={isMe}
                    monoAudio={monoAudio}
                  />
                )}
                {msg.text && <p>{msg.text}</p>}
              </div>
              <div className="mt-0.5 px-1 text-[9.5px] font-mono tabular-nums text-[#5B6864] dark:text-[#8E9C98]">
                {msg.time}
                {msg.via ? ` · ${msg.via}` : ''}
              </div>
            </div>
          );
        })}
        <div ref={scrollEndRef} />
      </div>

      {/* Inline Photo Picker Drawer */}
      {galleryOpen && (
        <div className="px-2.5 py-2 border-t border-[#DDE3E0] dark:border-[#242D2B] bg-[#F3F6F5] dark:bg-[#161C1B] space-y-2">
          <div className="flex items-center justify-between text-[10.5px]">
            <span className="font-medium text-[#141918] dark:text-[#E8EEEC]">
              Attach photo
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-1 text-[var(--kino-accent)] font-medium"
              >
                <Upload className="w-3 h-3" />
                <span>Device</span>
              </button>
              <button
                type="button"
                onClick={() => setGalleryOpen(false)}
                aria-label="Close gallery"
                className="text-[#5B6864] dark:text-[#8E9C98]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileUpload}
            className="hidden"
          />
          <div className="grid grid-cols-4 gap-1.5">
            {POCKET_GALLERY.map((photo) => (
              <button
                key={photo.id}
                type="button"
                onClick={() => {
                  onSendImage(photo.url, photo.alt);
                  setGalleryOpen(false);
                }}
                className="rounded-lg overflow-hidden aspect-square bg-[#E4EAE7] dark:bg-[#1E2725] ring-1 ring-black/10 hover:ring-[var(--kino-accent)]"
                title={photo.label}
              >
                <img
                  src={photo.url}
                  alt={photo.alt}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Minimal Media + Voice + Keyboard/T9 Composer */}
      <div className="px-2 py-2 border-t border-[#DDE3E0] dark:border-[#242D2B] bg-[#F3F6F5] dark:bg-[#161C1B]">
        {isTranscribing ? (
          <div className="text-[11px] text-[var(--kino-accent)] py-1.5 px-2">
            {voiceRecordMode === 'audioNote'
              ? 'Saving voice note...'
              : 'Transcribing speech...'}
          </div>
        ) : (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setGalleryOpen((v) => !v)}
              aria-label="Attach photo"
              title="Attach photo"
              className="w-8 h-8 rounded-xl bg-[#E4EAE7] dark:bg-[#222B29] text-[#3F4B48] dark:text-[#C4D0CC] flex items-center justify-center shrink-0"
            >
              <ImageIcon className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => onToggleVoiceDictation('audioNote')}
              aria-label="Record voice note"
              title="Record playable audio note"
              className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                isRecording && voiceRecordMode === 'audioNote'
                  ? 'bg-[#B3261E] text-white'
                  : 'bg-[var(--kino-container)] text-[var(--kino-on-container)]'
              }`}
            >
              {isRecording && voiceRecordMode === 'audioNote' ? (
                <Square className="w-3 h-3 fill-current" />
              ) : (
                <AudioLines className="w-3.5 h-3.5" />
              )}
            </button>

            <button
              type="button"
              onClick={() => onToggleVoiceDictation('dictate')}
              aria-label="Speech to text"
              title="Speech to text"
              className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                isRecording && voiceRecordMode === 'dictate'
                  ? 'bg-[#B3261E] text-white'
                  : 'bg-[#E4EAE7] dark:bg-[#222B29] text-[#3F4B48] dark:text-[#C4D0CC]'
              }`}
            >
              {isRecording && voiceRecordMode === 'dictate' ? (
                <Square className="w-3 h-3 fill-current" />
              ) : (
                <Mic className="w-3.5 h-3.5" />
              )}
            </button>

            <div className="flex-1 min-w-0 relative">
              <input
                type="text"
                value={draft}
                onChange={(e) => onDraftChange(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && draft.trim()) {
                    e.preventDefault();
                    onSendDraft();
                  }
                }}
                placeholder={
                  isRecording
                    ? 'Recording...'
                    : inputMode === 't9'
                      ? 'T9 / type'
                      : `${activeThread.channel}`
                }
                className="w-full px-2 py-1.5 rounded-xl bg-white dark:bg-[#121716] border border-[#D4DCD8] dark:border-[#2A3532] text-[12px] text-[#141918] dark:text-[#E8EEEC] placeholder:text-[#6E7B77] focus:outline-none focus:border-[var(--kino-accent)]"
              />
              {t9PendingChar && (
                <span className="absolute right-1.5 top-1/2 -translate-y-1/2 text-[10px] font-mono font-semibold text-[var(--kino-accent)]">
                  [{t9PendingChar}]
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={onSendDraft}
              disabled={!draft.trim()}
              aria-label="Send message"
              className="w-8 h-8 rounded-xl bg-[var(--kino-accent)] text-[var(--kino-on-accent)] disabled:opacity-35 flex items-center justify-center shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
