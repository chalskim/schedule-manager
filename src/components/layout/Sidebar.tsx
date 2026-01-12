import React from 'react';
import { format, parse, parseISO, startOfDay, endOfDay } from 'date-fns';
import { ko } from 'date-fns/locale';
import { useApp } from '../../contexts/AppContext';
import { Toggle } from '../common/Toggle';
import { IconButton } from '../common/Button';
import { ColorDot } from '../common/ColorPicker';
import { EXTERNAL_CALENDARS } from '../../utils/constants';
import { formatMonthYear, getMonthData, formatDate } from '../../utils/dateUtils';

export const Sidebar: React.FC = () => {
  const {
    currentUser,
    currentDate,
    calendars,
    externalCalendars,
    events,
    navigateMonth,
    toggleCalendar,
    toggleExternalCalendar,
    setSelectedDate,
    openModal,
    logout,
  } = useApp();

  const { daysInMonth, startDayOfWeek } = getMonthData(currentDate);
  const today = new Date();

  const handleDateClick = (day: number) => {
    setSelectedDate(formatDate(currentDate.getFullYear(), currentDate.getMonth(), day));
  };

  const getEventColors = (day: number): string[] => {
    const dateStr = formatDate(currentDate.getFullYear(), currentDate.getMonth(), day);
    const date = parse(dateStr, 'yyyy-MM-dd', new Date());
    const dateStart = startOfDay(date);
    const dateEnd = endOfDay(date);

    const seen = new Set<string>();
    const colors: string[] = [];

    events.forEach(e => {
      const cal = calendars.find(c => c.id === e.calendar);
      if (!cal || !cal.visible) return;
      const eventStart = parseISO(e.start);
      const eventEnd = parseISO(e.end);
      const overlaps = eventStart <= dateEnd && eventEnd >= dateStart;
      if (overlaps && !seen.has(cal.id)) {
        colors.push(cal.color);
        seen.add(cal.id);
      }
    });

    return colors.slice(0, 3);
  };

  const isToday = (day: number) => {
    return (
      day === today.getDate() &&
      currentDate.getMonth() === today.getMonth() &&
      currentDate.getFullYear() === today.getFullYear()
    );
  };

  return (
    <aside className="w-[280px] bg-slate-800 border-r border-slate-700 flex flex-col fixed h-full z-20">
      {/* Logo */}
      <div className="p-6 border-b border-slate-700 flex items-center gap-3">
        <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-cyan-500 rounded-xl flex items-center justify-center text-white text-lg flex-shrink-0">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
          </svg>
        </div>
        <div>
          <h1 className="text-lg font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
            스케줄 매니저
          </h1>
          <p className="text-[11px] text-slate-500 uppercase tracking-wider">Pro Edition v4</p>
        </div>
      </div>

      {/* User Section */}
      <div className="p-5 border-b border-slate-700">
        <div className="flex items-center gap-3 p-3 bg-slate-700/50 rounded-xl">
          <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-semibold flex-shrink-0">
            {currentUser?.name[0] || 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-semibold truncate">{currentUser?.name || '사용자'}</h3>
            <p className="text-xs text-slate-500 truncate">{currentUser?.position || '직책'}</p>
          </div>
          <button
            onClick={logout}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-500 hover:bg-red-500/20 hover:text-red-400 transition-colors flex-shrink-0"
            title="로그아웃"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
          </button>
        </div>
      </div>

      {/* Mini Calendar */}
      <div className="p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold">{formatMonthYear(currentDate)}</h2>
          <div className="flex gap-1">
            <IconButton
              icon={<svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>}
              onClick={() => navigateMonth(-1)}
              className="w-7 h-7 text-xs"
            />
            <IconButton
              icon={<svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>}
              onClick={() => navigateMonth(1)}
              className="w-7 h-7 text-xs"
            />
          </div>
        </div>
        <div className="grid grid-cols-7 gap-0.5">
          {['일', '월', '화', '수', '목', '금', '토'].map(day => (
            <div key={day} className="text-[10px] text-slate-500 text-center py-2">
              {day}
            </div>
          ))}
          {Array.from({ length: startDayOfWeek }).map((_, i) => (
            <div key={`empty-${i}`} className="aspect-square" />
          ))}
          {daysInMonth.map((date, i) => {
            const day = i + 1;
            const colors = getEventColors(day);
            const isTodayDate = isToday(day);

            return (
              <button
                key={day}
                onClick={() => handleDateClick(day)}
                className={`aspect-square flex items-center justify-center text-xs rounded-lg transition-colors relative ${
                  isTodayDate
                    ? 'bg-blue-600 text-white font-semibold'
                    : 'text-slate-400 hover:bg-slate-700'
                }`}
              >
                {day}
                {colors.length > 0 && !isTodayDate && (
                  <div className="absolute bottom-1 left-1/2 -translate-x-1/2 flex gap-0.5">
                    {colors.map((color, idx) => (
                      <span key={idx} className="w-1 h-1 rounded-full" style={{ backgroundColor: color }} />
                    ))}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Calendars */}
      <div className="flex-1 overflow-y-auto p-5 border-t border-slate-700">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">내 캘린더</h3>
          <IconButton
            icon={<svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>}
            onClick={() => openModal('newCalendar')}
            className="w-6 h-6"
          />
        </div>
        <div className="flex flex-col gap-1">
          {calendars.map(calendar => {
            const eventCount = events.filter(e => e.calendar === calendar.id).length;
            return (
              <div
                key={calendar.id}
                className={`flex items-center gap-2.5 p-2.5 rounded-xl cursor-pointer transition-colors ${
                  calendar.visible ? 'bg-blue-500/10' : 'hover:bg-slate-700/50'
                }`}
                onClick={() => toggleCalendar(calendar.id)}
              >
                <div className={`w-4 h-4 rounded border-2 flex items-center justify-center transition-colors ${
                  calendar.visible ? 'bg-blue-600 border-blue-600' : 'border-slate-600'
                }`}>
                  {calendar.visible && (
                    <svg className="w-2.5 h-2.5 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path
                        fillRule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                  )}
                </div>
                <ColorDot color={calendar.color} />
                <span className="flex-1 text-sm">{calendar.name}</span>
                <span className="text-[11px] text-slate-500 bg-slate-900 px-2 py-0.5 rounded-full">
                  {eventCount}
                </span>
              </div>
            );
          })}
        </div>

        {/* External Calendars */}
        <div className="mt-5 pt-5 border-t border-slate-700">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">연동 캘린더</h3>
            <IconButton
              icon={<svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" /></svg>}
              onClick={() => openModal('calendarSync')}
              className="w-6 h-6"
            />
          </div>
          <div className="flex flex-col gap-1">
            {EXTERNAL_CALENDARS.map(({ type, name, icon, color }) => {
              const externalCal = externalCalendars.find(c => c.type === type);
              const isConnected = externalCal?.connected ?? false;

              return (
                <div
                  key={type}
                  className="flex items-center gap-2.5 p-2.5 rounded-xl cursor-pointer hover:bg-slate-700/50 transition-colors"
                  onClick={() => toggleExternalCalendar(`${type}-1`)}
                >
                  <div className={`w-6 h-6 rounded flex items-center justify-center text-white text-xs`} style={{ backgroundColor: color }}>
                    {name[0]}
                  </div>
                  <span className="flex-1 text-sm">{name}</span>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full ${
                    isConnected ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                  }`}>
                    {isConnected ? '연동됨' : '연동 안됨'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </aside>
  );
};
