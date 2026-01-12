import React from 'react';
import { useApp } from '../../contexts/AppContext';
import { calculateEventProgress } from '../../utils/workflowUtils';
import { StatsCard } from './StatsCard';

export const StatsRow: React.FC = () => {
  const { currentDate, events, calendars } = useApp();

  const visibleCalendars = calendars.filter(c => c.visible).map(c => c.id);

  const monthEvents = events.filter(e => {
    const eventDate = new Date(e.date);
    return (
      eventDate.getMonth() === currentDate.getMonth() &&
      eventDate.getFullYear() === currentDate.getFullYear() &&
      visibleCalendars.includes(e.calendar)
    );
  });

  const workflowEvents = monthEvents.filter(e => e.workflow);

  let totalProgress = 0;
  workflowEvents.forEach(e => {
    totalProgress += calculateEventProgress(e);
  });
  const avgProgress = workflowEvents.length > 0 ? Math.round(totalProgress / workflowEvents.length) : 0;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const upcoming = events.filter(e => {
    const eventDate = new Date(e.date);
    const weekFromNow = new Date(today);
    weekFromNow.setDate(weekFromNow.getDate() + 7);
    return eventDate >= today && eventDate <= weekFromNow && visibleCalendars.includes(e.calendar);
  });

  return (
    <div className="grid grid-cols-4 gap-4">
      <StatsCard
        icon={<svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>}
        value={monthEvents.length}
        label="이번 달 일정"
        color="bg-blue-500/20 text-blue-500"
      />
      <StatsCard
        icon={<svg className="w-5 h-5 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2" /></svg>}
        value={workflowEvents.length}
        label="워크플로우 일정"
        color="bg-purple-500/20 text-purple-500"
      />
      <StatsCard
        icon={<svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
        value={`${avgProgress}%`}
        label="평균 진행률"
        color="bg-green-500/20 text-green-500"
      />
      <StatsCard
        icon={<svg className="w-5 h-5 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
        value={upcoming.length}
        label="다가오는 일정"
        color="bg-amber-500/20 text-amber-500"
      />
    </div>
  );
};
