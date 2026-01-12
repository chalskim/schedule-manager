import React from 'react';
import { format } from 'date-fns';
import { ko } from 'date-fns/locale';
import { useApp } from '../../contexts/AppContext';
import { calculateEventProgress } from '../../utils/workflowUtils';
import { ColorDot } from '../common/ColorPicker';
import { format as fmt } from 'date-fns';

export const EventList: React.FC = () => {
  const { currentDate, events, calendars, contacts, setEditingEvent, openRightPanel } = useApp();

  const visibleCalendars = calendars.filter(c => c.visible).map(c => c.id);
  const monthEvents = events
    .filter(e => {
      const eventDate = new Date(e.date);
      return (
        eventDate.getMonth() === currentDate.getMonth() &&
        eventDate.getFullYear() === currentDate.getFullYear() &&
        visibleCalendars.includes(e.calendar)
      );
    })
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const getContactName = (id: string) => {
    return contacts.find(c => c.id === id)?.name || '';
  };

  const handleEventClick = (eventId: string) => {
    const event = events.find(e => e.id === eventId);
    if (event) {
      setEditingEvent(event);
      openRightPanel();
    }
  };

  return (
    <div className="flex flex-col gap-3">
      {monthEvents.length === 0 ? (
        <div className="text-center py-16">
          <svg className="w-16 h-16 mx-auto text-slate-700 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
          <h4 className="text-lg font-semibold text-slate-400 mb-2">일정이 없습니다</h4>
          <p className="text-sm text-slate-500">새 일정을 추가하여 시작해보세요</p>
        </div>
      ) : (
        monthEvents.map(event => {
          const progress = event.workflow ? calculateEventProgress(event) : null;
          const assigneeNames = event.assignees.map(id => getContactName(id)).filter(n => n).join(', ');
          const eventDate = new Date(event.date);
          const calendar = calendars.find(c => c.id === event.calendar);

          return (
            <div
              key={event.id}
              onClick={() => handleEventClick(event.id)}
              className="flex gap-4 p-4 bg-slate-800 border border-slate-700 rounded-xl cursor-pointer hover:border-blue-500 hover:translate-x-1 transition-all"
            >
              <div className="text-center min-w-[60px]">
                <div className="text-2xl font-bold text-slate-200">{format(eventDate, 'd')}</div>
                <div className="text-xs text-slate-500">{format(eventDate, 'EEE', { locale: ko })}</div>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <ColorDot color={event.color} />
                  <h4 className="font-semibold text-slate-200">{event.title}</h4>
                  {event.workflow && (
                    <span className="px-2 py-0.5 bg-purple-500/20 text-purple-400 text-[10px] rounded-full">
                      워크플로우
                    </span>
                  )}
                </div>
                {event.description && (
                  <p className="text-sm text-slate-400 mb-2 line-clamp-1">{event.description}</p>
                )}
                <div className="flex flex-wrap gap-4 text-xs text-slate-500">
                  {event.location && (
                    <span className="flex items-center gap-1">
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      {event.location}
                    </span>
                  )}
                  {assigneeNames && (
                    <span className="flex items-center gap-1">
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                      {assigneeNames}
                    </span>
                  )}
                </div>
                {progress !== null && (
                  <div className="mt-3">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs text-slate-400">진행률</span>
                      <span className="text-xs font-medium text-blue-400">{progress}%</span>
                    </div>
                    <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full transition-all"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                )}
                {event.workflow && event.workflowSteps && event.workflowSteps.length > 0 && (
                  <div className="mt-3 p-3 bg-slate-700/20 border border-slate-700 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-semibold text-slate-300">워크플로우 단계</span>
                      <span className="text-[11px] text-slate-500">
                        총 {event.workflowSteps.length}단계
                      </span>
                    </div>
                    <div className="flex flex-col gap-2">
                      {event.workflowSteps.map((step: any, idx: number) => {
                        const statusColor =
                          step.status === 'completed'
                            ? 'bg-green-500'
                            : step.status === 'in-progress'
                            ? 'bg-blue-500'
                            : 'bg-slate-500';
                        const statusLabel =
                          step.status === 'completed'
                            ? '완료'
                            : step.status === 'in-progress'
                            ? '진행중'
                            : '대기';
                        return (
                          <div key={step.id || idx} className="flex items-start gap-3">
                            <span className={`w-2 h-2 rounded-full ${statusColor} mt-1.5 flex-shrink-0`} />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between">
                                <div className="text-sm text-slate-200 truncate">{step.name}</div>
                                <div className="text-[11px] text-slate-500">
                                  {statusLabel}
                                </div>
                              </div>
                              <div className="h-1.5 bg-slate-700 rounded-full overflow-hidden mt-1">
                                <div
                                  className="h-full bg-blue-500 rounded-full transition-all"
                                  style={{ width: `${Math.min(Math.max(step.progress || 0, 0), 100)}%` }}
                                />
                              </div>
                              <div className="flex gap-3 text-[11px] text-slate-500 mt-1">
                                {step.assignee && (
                                  <span className="flex items-center gap-1">
                                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                    </svg>
                                    {getContactName(step.assignee)}
                                  </span>
                                )}
                                {step.duration && step.durationUnit && (
                                  <span>
                                    예상: {step.duration}{step.durationUnit === 'days' ? '일' : '시간'}
                                  </span>
                                )}
                                {step.dueDate && (
                                  <span>마감: {fmt(new Date(step.dueDate), 'M/d')}</span>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })
      )}
    </div>
  );
};
