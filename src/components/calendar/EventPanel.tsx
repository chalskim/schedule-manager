import React, { useState, useEffect } from 'react';
import { format, addHours } from 'date-fns';
import { useApp } from '../../contexts/AppContext';
import { Event, WorkflowStep, Reminder, RepeatOption, ReminderMethod, ReminderUnit } from '../../types';
import { Button } from '../common/Button';
import { Input, Textarea, Select } from '../common/Input';
import { ColorPicker } from '../common/ColorPicker';
import { Toggle } from '../common/Toggle';
import { WorkflowSteps } from '../workflow/WorkflowSteps';
import { WorkflowTemplateSelect } from '../workflow/WorkflowTemplateSelect';
import { Tag, TagContainer } from '../common/Tag';
import { REPEAT_OPTIONS, REMINDER_METHODS, REMINDER_UNITS } from '../../utils/constants';

export const EventPanel: React.FC = () => {
  const {
    currentUser,
    editingEvent,
    selectedDate,
    calendars,
    contacts,
    locations,
    workflowTemplates,
    closeRightPanel,
    addEvent,
    updateEvent,
    deleteEvent,
  } = useApp();

  const [title, setTitle] = useState('');
  const [calendar, setCalendar] = useState(calendars[0]?.id || '');
  const [color, setColor] = useState(calendars[0]?.color || '#2563eb');
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [assignees, setAssignees] = useState<string[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [workflowEnabled, setWorkflowEnabled] = useState(false);
  const [workflowSteps, setWorkflowSteps] = useState<WorkflowStep[]>([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('');
  const [repeatEnabled, setRepeatEnabled] = useState(false);
  const [repeatType, setRepeatType] = useState<RepeatOption>('none');
  const [repeatEndDate, setRepeatEndDate] = useState('');

  useEffect(() => {
    if (editingEvent) {
      setTitle(editingEvent.title);
      setCalendar(editingEvent.calendar);
      setColor(editingEvent.color);
      setStart(editingEvent.start);
      setEnd(editingEvent.end);
      setDescription(editingEvent.description || '');
      setLocation(editingEvent.location || '');
      setAssignees(editingEvent.assignees || []);
      setReminders(editingEvent.reminders || []);
      setWorkflowEnabled(editingEvent.workflow || false);
      setWorkflowSteps(editingEvent.workflowSteps || []);
      setRepeatEnabled(editingEvent.repeat?.enabled || false);
      setRepeatType(editingEvent.repeat?.type || 'none');
      setRepeatEndDate(editingEvent.repeat?.endDate || '');
    } else {
      const now = new Date();
      const startTime = addHours(now, 1);
      const endTime = addHours(startTime, 1);
      setStart(format(startTime, "yyyy-MM-dd'T'HH:mm"));
      setEnd(format(endTime, "yyyy-MM-dd'T'HH:mm"));
      if (selectedDate) {
        const selDate = new Date(selectedDate);
        setStart(format(selDate, "yyyy-MM-dd'T'HH:mm"));
        setEnd(format(addHours(selDate, 1), "yyyy-MM-dd'T'HH:mm"));
      }
    }
  }, [editingEvent, selectedDate]);

  const handleSave = () => {
    if (!title.trim() || !currentUser) return;

    const eventData: Event = {
      id: editingEvent?.id || `event-${Date.now()}`,
      userId: currentUser.id,
      title,
      calendar,
      color,
      start,
      end,
      date: start.split('T')[0],
      description: description || undefined,
      location: location || undefined,
      assignees,
      reminders,
      workflow: workflowEnabled,
      workflowSteps: workflowEnabled ? workflowSteps : undefined,
      repeat: repeatEnabled ? {
        enabled: true,
        type: repeatType,
        endDate: repeatEndDate || undefined,
      } : undefined,
    };

    if (editingEvent) {
      updateEvent(eventData);
    } else {
      addEvent(eventData);
    }
    closeRightPanel();
  };

  const handleDelete = () => {
    if (editingEvent) {
      deleteEvent(editingEvent.id);
      closeRightPanel();
    }
  };

  const handleAddReminder = () => {
    const newReminder: Reminder = {
      id: `reminder-${Date.now()}`,
      method: 'email',
      time: 1,
      unit: 'days',
    };
    setReminders([...reminders, newReminder]);
  };

  const handleRemoveReminder = (id: string) => {
    setReminders(reminders.filter(r => r.id !== id));
  };

  return (
    <div className="fixed right-0 top-0 w-[520px] h-full bg-slate-800 border-l border-slate-700 z-30 flex flex-col transition-transform duration-300">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-5 border-b border-slate-700">
        <h3 className="text-lg font-semibold text-slate-100">
          {editingEvent ? '일정 편집' : '새 일정 만들기'}
        </h3>
        <button
          onClick={closeRightPanel}
          className="w-8 h-8 flex items-center justify-center rounded-lg bg-slate-700 text-slate-400 hover:bg-red-500 hover:text-white transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-6 space-y-5">
        <Input
          label="일정 제목"
          required
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder="일정 제목을 입력하세요"
        />

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-sm font-medium text-slate-400 mb-2 block">캘린더</label>
            <Select
              value={calendar}
              onChange={e => {
                setCalendar(e.target.value);
                const cal = calendars.find(c => c.id === e.target.value);
                if (cal) setColor(cal.color);
              }}
              options={calendars.map(c => ({ value: c.id, label: c.name }))}
            />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-400 mb-2 block">색상</label>
            <ColorPicker selected={color} onChange={setColor} />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Input
            label="시작"
            type="datetime-local"
            value={start}
            onChange={e => setStart(e.target.value)}
          />
          <Input
            label="종료"
            type="datetime-local"
            value={end}
            onChange={e => setEnd(e.target.value)}
          />
        </div>

        {/* Repeat Section */}
        <div className="bg-slate-900 rounded-xl p-4">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-semibold flex items-center gap-2 text-slate-300">
              <svg className="w-4 h-4 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              반복 설정
            </h4>
            <Toggle checked={repeatEnabled} onChange={setRepeatEnabled} />
          </div>
          {repeatEnabled && (
            <div className="space-y-3">
              <TagContainer>
                {REPEAT_OPTIONS.map(option => (
                  <Tag
                    key={option.value}
                    selected={repeatType === option.value}
                    onClick={() => setRepeatType(option.value)}
                  >
                    {option.label}
                  </Tag>
                ))}
              </TagContainer>
              <Input
                type="date"
                value={repeatEndDate}
                onChange={e => setRepeatEndDate(e.target.value)}
                placeholder="반복 종료일"
              />
            </div>
          )}
        </div>

        {/* Workflow Section */}
        <div className="bg-slate-900 rounded-xl p-4">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-semibold flex items-center gap-2 text-slate-300">
              <svg className="w-4 h-4 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7" />
              </svg>
              워크플로우
            </h4>
            <Toggle checked={workflowEnabled} onChange={setWorkflowEnabled} />
          </div>
          {workflowEnabled && (
            <div className="space-y-4">
              <WorkflowTemplateSelect
                value={selectedTemplateId}
                onChange={(templateId) => {
                  setSelectedTemplateId(templateId);
                  const tpl = workflowTemplates.find(t => t.id === templateId);
                  if (tpl) {
                    const steps: WorkflowStep[] = tpl.steps.map((s, idx) => ({
                      id: `step-${Date.now()}-${idx + 1}`,
                      name: s.name,
                      description: s.description,
                      status: 'pending',
                      progress: 0,
                      duration: s.duration,
                      durationUnit: s.durationUnit,
                      assignee: s.assignee,
                    }));
                    setWorkflowSteps(steps);
                  } else {
                    setWorkflowSteps([]);
                  }
                }}
              />
              <WorkflowSteps
                steps={workflowSteps}
                onChange={setWorkflowSteps}
              />
            </div>
          )}
        </div>

        {/* Location */}
        <div>
          <label className="text-sm font-medium text-slate-400 mb-2 block">장소</label>
          <Input
            value={location}
            onChange={e => setLocation(e.target.value)}
            placeholder="장소를 입력하세요"
            icon={<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>}
          />
          {locations.length > 0 && (
            <div className="mt-2">
              <TagContainer>
                {locations.slice(0, 5).map(loc => (
                  <Tag
                    key={loc.id}
                    selected={location === loc.name}
                    onClick={() => setLocation(loc.name)}
                  >
                    {loc.name}
                  </Tag>
                ))}
              </TagContainer>
            </div>
          )}
        </div>

        {/* Assignees */}
        <div>
          <label className="text-sm font-medium text-slate-400 mb-2 block">담당자</label>
          {contacts.length > 0 ? (
            <TagContainer>
              {contacts.map(contact => (
                <Tag
                  key={contact.id}
                  selected={assignees.includes(contact.id)}
                  onClick={() => {
                    setAssignees(prev =>
                      prev.includes(contact.id)
                        ? prev.filter(id => id !== contact.id)
                        : [...prev, contact.id]
                    );
                  }}
                >
                  {contact.name}
                </Tag>
              ))}
            </TagContainer>
          ) : (
            <p className="text-sm text-slate-500">연락처가 없습니다</p>
          )}
        </div>

        {/* Reminders */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-medium text-slate-400">알림</label>
            <button
              type="button"
              onClick={handleAddReminder}
              className="text-xs text-blue-400 hover:bg-blue-500/10 px-2 py-1 rounded-lg transition-colors"
            >
              <svg className="w-3 h-3 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              추가
            </button>
          </div>
          {reminders.length === 0 ? (
            <p className="text-sm text-slate-500">알림이 없습니다</p>
          ) : (
            <div className="space-y-2">
              {reminders.map(reminder => (
                <div
                  key={reminder.id}
                  className="flex items-center gap-2 p-3 bg-slate-900 rounded-lg"
                >
                  <Select
                    value={reminder.method}
                    onChange={e => {
                      setReminders(prev => prev.map(r =>
                        r.id === reminder.id ? { ...r, method: e.target.value as ReminderMethod } : r
                      ));
                    }}
                    options={REMINDER_METHODS}
                    className="flex-1"
                  />
                  <Input
                    type="number"
                    value={reminder.time}
                    onChange={e => {
                      setReminders(prev => prev.map(r =>
                        r.id === reminder.id ? { ...r, time: parseInt(e.target.value) || 0 } : r
                      ));
                    }}
                    className="w-20"
                  />
                  <Select
                    value={reminder.unit}
                    onChange={e => {
                      setReminders(prev => prev.map(r =>
                        r.id === reminder.id ? { ...r, unit: e.target.value as ReminderUnit } : r
                      ));
                    }}
                    options={REMINDER_UNITS}
                    className="w-24"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveReminder(reminder.id)}
                    className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-500 hover:bg-red-500/20 hover:text-red-400 transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Description */}
        <Textarea
          label="설명"
          value={description}
          onChange={e => setDescription(e.target.value)}
          placeholder="일정에 대한 설명을 입력하세요"
          rows={4}
        />
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between px-6 py-4 border-t border-slate-700 bg-slate-800/50">
        <div>
          {editingEvent && (
            <Button variant="danger" size="sm" onClick={handleDelete}>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              삭제
            </Button>
          )}
        </div>
        <div className="flex gap-3">
          <Button variant="secondary" onClick={closeRightPanel}>취소</Button>
          <Button onClick={handleSave}>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            저장
          </Button>
        </div>
      </div>
    </div>
  );
};
