import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { CalendarEvent, SurfaceStyle, TextSize } from '../../types/os';

interface CalendarAppProps {
  events: CalendarEvent[];
  focusIndex: number;
  textSize: TextSize;
  surfaceStyle: SurfaceStyle;
  highContrast: boolean;
  adding: boolean;
  onFocusChange: (idx: number) => void;
  onToggleAdd: () => void;
  onAddEvent: (event: Omit<CalendarEvent, 'id'>) => void;
  onDeleteEvent: (id: string) => void;
}

export function CalendarApp({
  events,
  focusIndex,
  textSize,
  surfaceStyle,
  highContrast,
  adding,
  onFocusChange,
  onToggleAdd,
  onAddEvent,
  onDeleteEvent,
}: CalendarAppProps) {
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('Today');
  const [time, setTime] = useState('18:00');
  const [location, setLocation] = useState('');
  const isOutlined = surfaceStyle === 'outlined' || highContrast;

  const titleSize =
    textSize === 'xlarge'
      ? 'text-[14.5px]'
      : textSize === 'large'
        ? 'text-[13.5px]'
        : 'text-[12.5px]';

  const handleSave = () => {
    if (!title.trim()) return;
    onAddEvent({
      title: title.trim(),
      date,
      time,
      durationMinutes: 30,
      location: location.trim() || 'No location',
    });
    setTitle('');
    setLocation('');
    onToggleAdd();
  };

  return (
    <div className="flex flex-col h-full px-3 pt-2.5 pb-1">
      <div
        className={`flex items-center justify-between px-1 pb-2 border-b ${
          highContrast
            ? 'border-[#141918] dark:border-[#E8EEEC]'
            : 'border-[#DDE3E0] dark:border-[#242D2B]'
        }`}
      >
        <h2 className="text-[14px] font-semibold text-[#141918] dark:text-[#E8EEEC]">
          Calendar
        </h2>
        <button
          type="button"
          onClick={onToggleAdd}
          className="px-2.5 py-1 rounded-lg bg-[var(--kino-container)] text-[var(--kino-on-container)] text-[11px] font-medium flex items-center gap-1"
        >
          <Plus className="w-3 h-3" />
          <span>{adding ? 'Cancel' : 'New'}</span>
        </button>
      </div>

      {adding && (
        <div className="mt-2 p-2.5 rounded-xl bg-[#EDF1EF] dark:bg-[#1B2220] space-y-2">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Event title"
            className="w-full px-2 py-1.5 rounded-lg bg-white dark:bg-[#121716] border border-[#D4DCD8] dark:border-[#2A3532] text-[12px] text-[#141918] dark:text-[#E8EEEC] focus:outline-none focus:border-[var(--kino-accent)]"
          />
          <div className="grid grid-cols-2 gap-1.5">
            <select
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="px-2 py-1 rounded-lg bg-white dark:bg-[#121716] border border-[#D4DCD8] dark:border-[#2A3532] text-[11px] text-[#141918] dark:text-[#E8EEEC]"
            >
              <option value="Today">Today</option>
              <option value="Tomorrow">Tomorrow</option>
            </select>
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="px-2 py-1 rounded-lg bg-white dark:bg-[#121716] border border-[#D4DCD8] dark:border-[#2A3532] text-[11px] font-mono text-[#141918] dark:text-[#E8EEEC]"
            />
          </div>
          <div className="flex items-center gap-1.5">
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Location"
              className="flex-1 min-w-0 px-2 py-1 rounded-lg bg-white dark:bg-[#121716] border border-[#D4DCD8] dark:border-[#2A3532] text-[11px] text-[#141918] dark:text-[#E8EEEC]"
            />
            <button
              type="button"
              onClick={handleSave}
              disabled={!title.trim()}
              className="px-3 py-1 rounded-lg bg-[var(--kino-accent)] text-[var(--kino-on-accent)] text-[11px] font-medium disabled:opacity-40 shrink-0"
            >
              Save
            </button>
          </div>
        </div>
      )}

      <div className="flex-1 py-2 space-y-1.5 overflow-y-auto kino-scroll">
        {events.length === 0 ? (
          <div className="py-10 text-center text-[12px] text-[#5B6864] dark:text-[#8E9C98]">
            No events scheduled.
          </div>
        ) : (
          events.map((evt, idx) => {
            const focused = idx === focusIndex;
            return (
              <div
                key={evt.id}
                onMouseEnter={() => onFocusChange(idx)}
                onClick={() => onFocusChange(idx)}
                className={`px-2.5 py-2 rounded-xl transition-colors cursor-pointer ${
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
                  <span className={`font-semibold truncate ${titleSize}`}>
                    {evt.title}
                  </span>
                  <span className="font-mono tabular-nums text-[11px] font-medium shrink-0">
                    {evt.time}
                  </span>
                </div>
                <div
                  className={`mt-0.5 text-[10.5px] flex items-center justify-between gap-2 ${
                    focused ? 'opacity-85' : 'text-[#5B6864] dark:text-[#8E9C98]'
                  }`}
                >
                  <span className="truncate">
                    {evt.date} · {evt.durationMinutes}m · {evt.location}
                  </span>
                  {focused && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteEvent(evt.id);
                      }}
                      className="p-1 rounded hover:bg-black/10 dark:hover:bg-white/10 shrink-0"
                      aria-label="Delete event"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </div>
                {focused && evt.notes && (
                  <p className="mt-1 text-[11px] leading-snug opacity-90">
                    {evt.notes}
                  </p>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
