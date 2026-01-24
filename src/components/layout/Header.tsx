import React, { useState } from 'react';
import { format } from 'date-fns';
import { ko } from 'date-fns/locale';
import { useApp } from '../../contexts/AppContext';
import { Button } from '../common/Button';
import { IconButton } from '../common/Button';
import { CalendarView } from '../../types';
import { formatDisplayDate, formatMonthYear } from '../../utils/dateUtils';

export const Header: React.FC = () => {
  const {
    currentDate,
    selectedView,
    setSelectedView,
    notifications,
    openRightPanel,
    openModal,
    markAllNotificationsRead,
  } = useApp();

  const [showNotifications, setShowNotifications] = useState(false);
  const unreadCount = notifications.filter(n => !n.read).length;

  const views: { key: CalendarView; label: string }[] = [
    { key: 'month', label: '월' },
    { key: 'week', label: '주' },
    { key: 'day', label: '일' },
    { key: 'list', label: '목록' },
  ];

  return (
    <header className="px-8 py-5 bg-slate-800 border-b border-slate-700 flex items-center justify-between sticky top-0 z-10">
      <div className="flex items-center gap-6">
        <h1 className="text-xl font-bold">스케줄 매니저 Pro v4</h1>
        <div>
          <h2 className="text-2xl font-bold">{formatMonthYear(currentDate)}</h2>
          <p className="text-sm text-slate-400">{formatDisplayDate(currentDate)}</p>
        </div>
        <div className="flex bg-slate-700/50 rounded-xl p-1 gap-1">
          {views.map(view => (
            <button
              key={view.key}
              onClick={() => setSelectedView(view.key)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                selectedView === view.key
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {view.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Search */}
        <div className="relative">
          <div className="flex items-center gap-2 px-4 py-2.5 bg-slate-700/50 border border-transparent rounded-xl focus-within:border-blue-500 transition-colors">
            <svg className="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="일정 검색..."
              className="bg-transparent text-slate-100 placeholder-slate-500 outline-none w-48 text-sm"
            />
          </div>
        </div>

        {/* Action Buttons */}
        <IconButton
          icon={<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.89 3.31.877 2.42 2.42a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.89 1.543-.877 3.31-2.42 2.42a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.89-3.31-.877-2.42-2.42a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.89-1.543.877-3.31 2.42-2.42.996.575 2.245.166 2.573-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>}
          onClick={() => openModal('env')}
          tooltip="설정"
        />
        <IconButton
          icon={<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>}
          onClick={() => openModal('contact')}
          tooltip="연락처 관리"
        />
        <IconButton
          icon={<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>}
          onClick={() => openModal('location')}
          tooltip="장소 관리"
        />

        {/* Notifications */}
        <div className="relative">
          <IconButton
            icon={<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>}
            badge={unreadCount}
            onClick={() => setShowNotifications(!showNotifications)}
            tooltip="알림"
          />
          {showNotifications && (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={() => setShowNotifications(false)}
              />
              <div className="absolute right-0 top-full mt-2 w-80 bg-slate-800 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden z-20">
                <div className="flex items-center justify-between p-4 border-b border-slate-700">
                  <h4 className="text-sm font-semibold">알림</h4>
                  <button
                    onClick={markAllNotificationsRead}
                    className="text-xs text-blue-400 hover:bg-blue-500/10 px-2 py-1 rounded-lg transition-colors"
                  >
                    모두 읽음
                  </button>
                </div>
                <div className="max-h-80 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <p className="p-8 text-center text-sm text-slate-500">알림이 없습니다</p>
                  ) : (
                    notifications.slice(0, 5).map(notification => (
                      <div
                        key={notification.id}
                        className={`p-4 border-b border-slate-700/50 cursor-pointer hover:bg-slate-700/30 transition-colors ${
                          !notification.read ? 'bg-blue-500/5' : ''
                        }`}
                      >
                        <div className="flex gap-3">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                            notification.type === 'success' ? 'bg-green-500/20 text-green-400' :
                            notification.type === 'warning' ? 'bg-amber-500/20 text-amber-400' :
                            notification.type === 'error' ? 'bg-red-500/20 text-red-400' :
                            'bg-blue-500/20 text-blue-400'
                          }`}>
                            {notification.type === 'success' && <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>}
                            {notification.type === 'warning' && <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>}
                            {notification.type === 'error' && <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>}
                            {notification.type === 'info' && <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h5 className="text-sm font-medium mb-1">{notification.title}</h5>
                            <p className="text-xs text-slate-400 mb-1">{notification.message}</p>
                            <p className="text-[10px] text-slate-500">
                              {format(new Date(notification.time), 'aa h:mm', { locale: ko })}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        {/* New Event Button */}
        <Button onClick={openRightPanel}>
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          새 일정
        </Button>
      </div>
    </header>
  );
};
