import React from 'react';
import { parseISO, parse, startOfDay, endOfDay, isSameDay } from 'date-fns';
import { useApp } from '../../contexts/AppContext';
import { getMonthData, getPreviousMonthDays, formatDate } from '../../utils/dateUtils';
import { calculateEventProgress } from '../../utils/workflowUtils';
import { ColorDot } from '../common/ColorPicker';

export const CalendarGrid: React.FC = () => {
  const { currentDate, events, calendars, setSelectedDate, openRightPanel, setEditingEvent } = useApp();

  const { daysInMonth, startDayOfWeek } = getMonthData(currentDate);
  const today = new Date();
  const prevMonthDays = getPreviousMonthDays(currentDate);

  const visibleCalendars = calendars.filter(c => c.visible).map(c => c.id);

  const getEventsForDate = (dateStr: string) => {
    const date = parse(dateStr, 'yyyy-MM-dd', new Date());
    const dateStart = startOfDay(date);
    const dateEnd = endOfDay(date);

    return events.filter(e => {
      if (!visibleCalendars.includes(e.calendar)) return false;
      const eventStart = parseISO(e.start);
      const eventEnd = parseISO(e.end);
      return eventStart <= dateEnd && eventEnd >= dateStart;
    });
  };

  const handleCellClick = (dateStr: string) => {
    setSelectedDate(dateStr);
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

  const renderCalendarCells = () => {
    const cells: JSX.Element[] = [];
    let dayCount = 1;
    let nextMonthDay = 1;

    for (let week = 0; week < 6; week++) {
      for (let dayOfWeek = 0; dayOfWeek < 7; dayOfWeek++) {
        const cellIndex = week * 7 + dayOfWeek;

        if (cellIndex < startDayOfWeek) {
          // Previous month days
          const day = prevMonthDays[startDayOfWeek - cellIndex - 1];
          cells.push(
            <div
              key={`prev-${week}-${dayOfWeek}`}
              className="min-h-[120px] p-2 border-r border-b border-slate-700/50 opacity-40"
            >
              <div className="text-sm text-slate-400 mb-2 w-7 h-7 flex items-center justify-center">
                {day}
              </div>
            </div>
          );
        } else if (dayCount <= daysInMonth.length) {
          // Current month days
          const dateStr = formatDate(currentDate.getFullYear(), currentDate.getMonth(), dayCount);
          const dayEvents = getEventsForDate(dateStr);
          const dateObj = parse(dateStr, 'yyyy-MM-dd', new Date());
          const isTodayDate =
            dayCount === today.getDate() &&
            currentDate.getMonth() === today.getMonth() &&
            currentDate.getFullYear() === today.getFullYear();

          cells.push(
            <div
              key={`current-${week}-${dayOfWeek}`}
              onClick={() => handleCellClick(dateStr)}
              className={`min-h-[120px] p-2 border-r border-b border-slate-700/50 cursor-pointer transition-colors ${
                isTodayDate ? 'bg-blue-500/10' : 'hover:bg-slate-700/20'
              } ${dayOfWeek === 6 ? 'border-r-0' : ''}`}
            >
              <div className={`text-sm font-medium mb-2 w-7 h-7 flex items-center justify-center ${
                isTodayDate ? 'bg-blue-600 text-white rounded-full' : 'text-slate-300'
              }`}>
                {dayCount}
              </div>
              <div className="flex flex-col gap-1">
                {dayEvents
                  .filter(e => {
                    const s = parseISO(e.start);
                    const t = parseISO(e.end);
                    const diffHours = (t.getTime() - s.getTime()) / (1000 * 60 * 60);
                    return diffHours >= 24;
                  })
                  .slice(0, 2)
                  .map(event => {
                    const s = parseISO(event.start);
                    const t = parseISO(event.end);
                    const isStart = isSameDay(s, dateObj);
                    const isEnd = isSameDay(t, dateObj);
                    return (
                      <div
                        key={`bar-${event.id}`}
                        onClick={e => handleEventClick(e, event.id)}
                        className={`h-2 w-full ${isStart ? 'rounded-l-full' : ''} ${isEnd ? 'rounded-r-full' : ''} cursor-pointer`}
                        style={{ backgroundColor: event.color + '80' }}
                        title={event.title}
                      />
                    );
                  })}
                {dayEvents.slice(0, 3).map(event => {
                  const progress = event.workflow ? calculateEventProgress(event) : null;
                  return (
                    <div
                      key={event.id}
                      onClick={e => handleEventClick(e, event.id)}
                      className="px-2 py-1 rounded text-xs cursor-pointer flex items-center gap-1.5 truncate hover:brightness-110 transition-all"
                      style={{
                        backgroundColor: event.color + '40',
                        borderLeft: `3px solid ${event.color}`,
                        color: event.color,
                      }}
                    >
                      {event.workflow && (
                        <span className="w-1.5 h-1.5 rounded-full bg-white/80 flex-shrink-0" />
                      )}
                      <span className="truncate flex-1">{event.title}</span>
                      {progress !== null && (
                        <span className="text-[9px] opacity-90 ml-auto">{progress}%</span>
                      )}
                    </div>
                  );
                })}
                {dayEvents.length > 3 && (
                  <button className="text-[11px] text-slate-500 hover:text-blue-400 transition-colors">
                    +{dayEvents.length - 3} 더보기
                  </button>
                )}
              </div>
            </div>
          );
          dayCount++;
        } else {
          // Next month days
          cells.push(
            <div
              key={`next-${week}-${dayOfWeek}`}
              className="min-h-[120px] p-2 border-r border-b border-slate-700/50 opacity-40"
            >
              <div className="text-sm text-slate-400 mb-2 w-7 h-7 flex items-center justify-center">
                {nextMonthDay++}
              </div>
            </div>
          );
        }
      }
    }

    return cells;
  };

  return (
    <div className="bg-slate-800 border border-slate-700 rounded-2xl overflow-hidden">
      {/* Calendar Header */}
      <div className="grid grid-cols-7 bg-slate-700/50">
        {['일', '월', '화', '수', '목', '금', '토'].map(day => (
          <div
            key={day}
            className={`py-4 text-center text-sm font-semibold ${
              day === '일' ? 'text-red-400' : day === '토' ? 'text-blue-400' : 'text-slate-400'
            }`}
          >
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Body */}
      <div className="grid grid-cols-7">
        {renderCalendarCells()}
      </div>
    </div>
  );
};
