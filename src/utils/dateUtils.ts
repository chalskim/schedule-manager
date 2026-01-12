import { format, addMonths, subMonths, startOfMonth, endOfMonth, eachDayOfInterval, getDay, getDate, isSameDay, isToday, parseISO } from 'date-fns';
import { ko } from 'date-fns/locale';

export const formatDate = (year: number, month: number, day: number): string => {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
};

export const formatDateTime = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day}T${hours}:${minutes}`;
};

export const formatDisplayDate = (date: Date): string => {
  return format(date, 'yyyy년 M월 d일 EEEE', { locale: ko });
};

export const formatMonthYear = (date: Date): string => {
  return format(date, 'yyyy년 M월', { locale: ko });
};

export const getMonthData = (date: Date) => {
  const firstDay = startOfMonth(date);
  const lastDay = endOfMonth(date);
  const daysInMonth = eachDayOfInterval({ start: firstDay, end: lastDay });
  const startDayOfWeek = getDay(firstDay);

  return {
    firstDay,
    lastDay,
    daysInMonth,
    startDayOfWeek,
  };
};

export const getWeekDays = (date: Date): Date[] => {
  const start = startOfMonth(date);
  const end = endOfMonth(date);
  return eachDayOfInterval({ start, end });
};

export const getPreviousMonthDays = (date: Date): number[] => {
  const firstDay = startOfMonth(date);
  const startDayOfWeek = getDay(firstDay);
  const prevMonth = subMonths(date, 1);
  const prevMonthLastDay = getDate(endOfMonth(prevMonth));

  const days: number[] = [];
  for (let i = startDayOfWeek - 1; i >= 0; i--) {
    days.push(prevMonthLastDay - i);
  }
  return days;
};

export const isSameMonth = (date1: Date, date2: Date): boolean => {
  return date1.getMonth() === date2.getMonth() && date1.getFullYear() === date2.getFullYear();
};

export const getWeekDates = (date: Date): Date[] => {
  const start = new Date(date);
  start.setDate(date.getDate() - date.getDay());
  const dates: Date[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    dates.push(d);
  }
  return dates;
};

export const addDays = (date: Date, days: number): Date => {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
};

export const getDayEvents = (events: any[], dateStr: string, visibleCalendars: string[]): any[] => {
  return events.filter(event =>
    event.date === dateStr && visibleCalendars.includes(event.calendar)
  );
};
