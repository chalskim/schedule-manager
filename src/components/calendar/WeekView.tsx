import React, { useMemo } from 'react';
import { format, startOfWeek, addDays, isSameDay, isWithinInterval, setHours, setMinutes, parseISO, startOfDay, endOfDay } from 'date-fns';
import { ko } from 'date-fns/locale';
import { useApp } from '../../contexts/AppContext';
import { ColorDot } from '../common/ColorPicker';

export const WeekView: React.FC = () => {
  const { currentDate, events, calendars, setSelectedDate, openRightPanel, setEditingEvent } = useApp();

  const weekStart = startOfWeek(currentDate, { weekStartsOn: 0 });
  const weekDates = useMemo(() =>
    Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)),
    [weekStart]
  );
  const today = new Date();
  const visibleCalendars = calendars.filter(c => c.visible).map(c => c.id);

  const hours = Array.from({ length: 24 }, (_, i) => i);

  // Filter events that overlap with the week
  const weekEvents = useMemo(() => {
    return events.filter(event => {
      const startDate = parseISO(event.start);
      const endDate = parseISO(event.end);

      return visibleCalendars.includes(event.calendar) &&
        weekDates.some(date =>
          isWithinInterval(date, { start: startOfDay(startDate), end: endOfDay(endDate) }) ||
          isSameDay(date, startDate) ||
          isSameDay(date, endDate)
        );
    });
  }, [events, weekDates, visibleCalendars]);

  // Get event style for a specific date
  const getEventStyleForDate = (event: any, date: Date) => {
    const eventStartDate = parseISO(event.start);
    const eventEndDate = parseISO(event.end);
    const dateStart = startOfDay(date);
    const dateEnd = endOfDay(date);

    // Check if event overlaps with this date
    const overlaps = isWithinInterval(dateStart, { start: eventStartDate, end: eventEndDate }) ||
                     isWithinInterval(dateEnd, { start: eventStartDate, end: eventEndDate }) ||
                     (eventStartDate <= dateStart && eventEndDate >= dateEnd);

    if (!overlaps) return null;

    // Calculate visible start and end times for this date
    const visibleStart = eventStartDate < dateStart ? dateStart : eventStartDate;
    const visibleEnd = eventEndDate > dateEnd ? dateEnd : eventEndDate;

    const startHour = visibleStart.getHours() + visibleStart.getMinutes() / 60;
    const endHour = visibleEnd.getHours() + visibleEnd.getMinutes() / 60;

    const top = (startHour / 24) * 100;
    const height = Math.max(((endHour - startHour) / 24) * 100, 2.5);

    const isStart = isSameDay(eventStartDate, date);
    const isEnd = isSameDay(eventEndDate, date);

    return { top: `${top}%`, height: `${height}%`, isStart, isEnd };
  };

  const handleSlotClick = (date: Date, hour: number) => {
    const clickedDate = setMinutes(setHours(date, hour), 0);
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

  return (
    <div className="bg-slate-800 border border-slate-700 rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="grid grid-cols-8 border-b border-slate-700">
        <div className="p-3 bg-slate-700/50" />
        {weekDates.map(date => {
          const isTodayDate = isSameDay(date, today);
          return (
            <div
              key={date.toISOString()}
              className={`text-center p-3 ${isTodayDate ? 'bg-blue-500/10' : 'bg-slate-700/30'}`}
            >
              <div className={`text-xs font-medium mb-1 ${isTodayDate ? 'text-blue-400' : 'text-slate-500'}`}>
                {format(date, 'EEE', { locale: ko })}
              </div>
              <div className={`text-xl font-semibold ${isTodayDate ? 'text-blue-400' : 'text-slate-200'}`}>
                {format(date, 'd')}
              </div>
            </div>
          );
        })}
      </div>

      {/* Time Grid */}
      <div className="relative" style={{ height: '1440px' }}>
        {/* Time Labels */}
        <div className="absolute left-0 top-0 w-16 h-full bg-slate-700/30 border-r border-slate-700/30">
          {hours.map(hour => (
            <div
              key={hour}
              className="text-xs text-slate-500 text-right pr-3"
              style={{ height: '60px' }}
            >
              {String(hour).padStart(2, '0')}:00
            </div>
          ))}
        </div>

        {/* Grid Lines */}
        <div className="absolute left-16 right-0 top-0 h-full">
          {hours.map(hour => (
            <div
              key={hour}
              className="border-b border-slate-700/30"
              style={{ height: '60px' }}
            />
          ))}
        </div>

        {/* Day Columns with Events */}
        <div className="absolute left-16 right-0 top-0 h-full grid grid-cols-7">
          {weekDates.map(date => {
            const isTodayDate = isSameDay(date, today);

            return (
              <div
                key={date.toISOString()}
                className={`relative border-l border-slate-700/30 ${isTodayDate ? 'bg-blue-500/5' : ''}`}
              >
                {/* Clickable slots */}
                {hours.map(hour => (
                  <div
                    key={hour}
                    onClick={() => handleSlotClick(date, hour)}
                    className="absolute inset-0 hover:bg-slate-700/10 transition-colors cursor-pointer"
                    style={{ top: `${(hour / 24) * 100}%`, height: `${(1 / 24) * 100}%` }}
                  />
                ))}

                {/* Events */}
                {weekEvents.map(event => {
                  const style = getEventStyleForDate(event, date);
                  if (!style) return null;

                  return (
                    <div
                      key={`${event.id}-${date.toISOString()}`}
                      onClick={e => handleEventClick(e, event.id)}
                      className="absolute left-1 right-1 rounded-lg px-2 py-1 cursor-pointer transition-all hover:scale-105 hover:z-10 overflow-hidden"
                      style={{ top: style.top, height: style.height, backgroundColor: event.color + '40' }}
                    >
                      <div className="flex items-center gap-1">
                        <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: event.color }} />
                        <div className="text-xs font-medium text-slate-200 truncate flex-1">
                          {event.title}
                        </div>
                      </div>
                      <div className="text-[10px] text-slate-400 truncate mt-0.5">
                        {event.start.split('T')[1].slice(0, 5)} - {event.end.split('T')[1].slice(0, 5)}
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
