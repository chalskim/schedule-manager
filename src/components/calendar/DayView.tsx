import React, { useMemo } from 'react';
import { format, isSameDay, isWithinInterval, setHours, setMinutes, parseISO, startOfDay, endOfDay } from 'date-fns';
import { ko } from 'date-fns/locale';
import { useApp } from '../../contexts/AppContext';
import { ColorDot } from '../common/ColorPicker';

export const DayView: React.FC = () => {
  const { currentDate, events, calendars, setSelectedDate, openRightPanel, setEditingEvent } = useApp();

  const today = new Date();
  const isTodayDate = isSameDay(currentDate, today);
  const visibleCalendars = calendars.filter(c => c.visible).map(c => c.id);

  const hours = Array.from({ length: 24 }, (_, i) => i);

  // Filter events that overlap with the current day
  const dayEvents = useMemo(() => {
    return events.filter(event => {
      const startDate = parseISO(event.start);
      const endDate = parseISO(event.end);
      const dateStart = startOfDay(currentDate);
      const dateEnd = endOfDay(currentDate);

      return visibleCalendars.includes(event.calendar) &&
        (isWithinInterval(dateStart, { start: startDate, end: endDate }) ||
         isWithinInterval(dateEnd, { start: startDate, end: endDate }) ||
         (startDate <= dateStart && endDate >= dateEnd));
    });
  }, [events, currentDate, visibleCalendars]);

  // Get event style considering multi-day events
  const getEventStyle = (event: any) => {
    const eventStartDate = parseISO(event.start);
    const eventEndDate = parseISO(event.end);
    const dateStart = startOfDay(currentDate);
    const dateEnd = endOfDay(currentDate);

    // Calculate visible start and end times for this date
    const visibleStart = eventStartDate < dateStart ? dateStart : eventStartDate;
    const visibleEnd = eventEndDate > dateEnd ? dateEnd : eventEndDate;

    const startHour = visibleStart.getHours() + visibleStart.getMinutes() / 60;
    const endHour = visibleEnd.getHours() + visibleEnd.getMinutes() / 60;

    const top = (startHour / 24) * 100;
    const height = Math.max(((endHour - startHour) / 24) * 100, 3);

    const isStart = isSameDay(eventStartDate, currentDate);
    const isEnd = isSameDay(eventEndDate, currentDate);
    const isMultiDay = !isStart || !isEnd;

    return { top: `${top}%`, height: `${height}%`, isStart, isEnd, isMultiDay };
  };

  const handleSlotClick = (hour: number) => {
    const clickedDate = setMinutes(setHours(currentDate, hour), 0);
    setSelectedDate(format(clickedDate, 'yyyy-MM-dd'));
    openRightPanel();
  };

  const handleEventClick = (e: React.MouseEvent, eventId: string) => {
    e.stopPropagation();
    const event = events.find(ev => ev.id === eventId);
    if (event) {
      setEditingEvent(event);
      openRightPanel();
    }
  };

  // All day events (spans full day or more)
  const allDayEvents = dayEvents.filter(e => {
    const startDate = parseISO(e.start);
    const endDate = parseISO(e.end);
    const diffHours = (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60);
    return diffHours >= 24;
  });

  // Timed events
  const timedEvents = dayEvents.filter(e => {
    const startDate = parseISO(e.start);
    const endDate = parseISO(e.end);
    const diffHours = (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60);
    return diffHours < 24;
  });

  return (
    <div className="bg-slate-800 border border-slate-700 rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-slate-700 bg-slate-700/30">
        <div className="text-sm text-slate-500">{format(currentDate, 'EEEE', { locale: ko })}</div>
        <div className={`text-3xl font-bold ${isTodayDate ? 'text-blue-400' : 'text-slate-200'}`}>
          {format(currentDate, 'd')}
        </div>
      </div>

      {/* All Day Events */}
      {allDayEvents.length > 0 && (
        <div className="p-3 border-b border-slate-700/50 bg-slate-700/20">
          <div className="text-xs text-slate-500 mb-2">종일 일정</div>
          <div className="flex flex-wrap gap-2">
            {allDayEvents.map(event => {
              const startDate = parseISO(event.start);
              const endDate = parseISO(event.end);
              const isMultiDay = !isSameDay(startDate, currentDate) || !isSameDay(endDate, currentDate);

              return (
                <div
                  key={event.id}
                  onClick={e => handleEventClick(e, event.id)}
                  className="px-3 py-1.5 rounded-lg text-sm cursor-pointer flex items-center gap-2 transition-all hover:scale-105"
                  style={{
                    backgroundColor: event.color + '40',
                    border: `1px solid ${event.color}`,
                    color: event.color,
                  }}
                >
                  <ColorDot color={event.color} />
                  <span className="font-medium">{event.title}</span>
                  {isMultiDay && (
                    <span className="text-xs opacity-75">
                      ({format(startDate, 'M/d')} - {format(endDate, 'M/d')})
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Time Grid */}
      <div className="relative" style={{ height: '1440px' }}>
        {/* Time Labels */}
        <div className="absolute left-0 top-0 w-20 h-full bg-slate-700/30 border-r border-slate-700/30">
          {hours.map(hour => (
            <div
              key={hour}
              className="text-sm text-slate-500 text-right pr-4"
              style={{ height: '60px' }}
            >
              {String(hour).padStart(2, '0')}:00
            </div>
          ))}
        </div>

        {/* Grid Lines */}
        <div className="absolute left-20 right-0 top-0 h-full">
          {hours.map(hour => (
            <div
              key={hour}
              className="border-b border-slate-700/30"
              style={{ height: '60px' }}
            />
          ))}
        </div>

        {/* Clickable Slots */}
        <div className="absolute left-20 right-0 top-0 h-full">
          {hours.map(hour => (
            <div
              key={hour}
              onClick={() => handleSlotClick(hour)}
              className="absolute inset-0 hover:bg-slate-700/10 transition-colors cursor-pointer"
              style={{ top: `${(hour / 24) * 100}%`, height: `${(1 / 24) * 100}%` }}
            />
          ))}
        </div>

        {/* Events */}
        <div className="absolute left-20 right-4 top-0 h-full">
          {timedEvents.map(event => {
            const style = getEventStyle(event);
            const eventStartDate = parseISO(event.start);
            const eventEndDate = parseISO(event.end);

            return (
              <div
                key={event.id}
                onClick={e => handleEventClick(e, event.id)}
                className="absolute left-0 right-0 rounded-lg p-3 cursor-pointer transition-all hover:scale-[1.02] hover:z-10 shadow-lg"
                style={{
                  top: style.top,
                  height: style.height,
                  backgroundColor: event.color + '30',
                  borderLeft: `4px solid ${event.color}`,
                }}
              >
                <div className="flex items-center gap-2 mb-1">
                  <ColorDot color={event.color} />
                  <span className="font-semibold text-sm text-slate-200 flex-1">{event.title}</span>
                  {style.isMultiDay && (
                    <span className="text-xs text-slate-500">
                      {style.isStart ? '▶ 시작' : style.isEnd ? '◀ 종료' : '⟷ 연속'}
                    </span>
                  )}
                </div>
                <div className="text-xs text-slate-400 flex items-center gap-3">
                  <span>
                    {style.isStart ? event.start.split('T')[1].slice(0, 5) : '00:00'} - {' '}
                    {style.isEnd ? event.end.split('T')[1].slice(0, 5) : '24:00'}
                  </span>
                  {event.location && (
                    <span className="flex items-center gap-1">
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      {event.location}
                    </span>
                  )}
                </div>
                {event.description && style.height !== '3%' && (
                  <p className="text-xs text-slate-500 mt-2 line-clamp-2">{event.description}</p>
                )}
                {style.isMultiDay && (
                  <p className="text-[10px] text-slate-500 mt-1">
                    전체: {format(eventStartDate, 'M/d HH:mm')} - {format(eventEndDate, 'M/d HH:mm')}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
