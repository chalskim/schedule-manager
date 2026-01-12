import { RepeatOption, ReminderMethod, ReminderUnit, LocationType, ContactGroup, ExternalCalendarType } from '../types';

export const APP_COLORS = [
  '#2563eb', // blue
  '#10b981', // green
  '#8b5cf6', // purple
  '#f59e0b', // amber
  '#ef4444', // red
  '#ec4899', // pink
  '#06b6d4', // cyan
  '#84cc16', // lime
];

export const REPEAT_OPTIONS: { value: RepeatOption; label: string }[] = [
  { value: 'none', label: '반복 안함' },
  { value: 'daily', label: '매일' },
  { value: 'weekly', label: '매주' },
  { value: 'biweekly', label: '격주' },
  { value: 'monthly', label: '매월' },
  { value: 'yearly', label: '매년' },
];

export const REMINDER_METHODS: { value: ReminderMethod; label: string }[] = [
  { value: 'email', label: '이메일' },
  { value: 'push', label: '푸시 알림' },
  { value: 'sms', label: 'SMS' },
  { value: 'both', label: '이메일 + 푸시' },
];

export const REMINDER_UNITS: { value: ReminderUnit; label: string }[] = [
  { value: 'minutes', label: '분 전' },
  { value: 'hours', label: '시간 전' },
  { value: 'days', label: '일 전' },
];

export const LOCATION_TYPES: { value: LocationType; label: string; icon: string }[] = [
  { value: 'internal', label: '내부', icon: 'building' },
  { value: 'virtual', label: '온라인', icon: 'video' },
  { value: 'external', label: '외부', icon: 'map-marker-alt' },
];

export const CONTACT_GROUPS: { value: ContactGroup; label: string }[] = [
  { value: 'team', label: '팀원' },
  { value: 'company', label: '회사' },
  { value: 'external', label: '외부' },
];

export const EXTERNAL_CALENDARS: { type: ExternalCalendarType; name: string; icon: string; color: string }[] = [
  { type: 'google', name: 'Google Calendar', icon: 'google', color: '#ea4335' },
  { type: 'outlook', name: 'Outlook', icon: 'microsoft', color: '#0078d4' },
  { type: 'apple', name: 'Apple Calendar', icon: 'apple', color: '#555' },
  { type: 'naver', name: 'Naver Calendar', icon: 'naver', color: '#03c75a' },
];

export const WORKFLOW_ICONS = [
  'fa-project-diagram',
  'fa-tasks',
  'fa-shield-halved',
  'fa-user-shield',
  'fa-chalkboard-teacher',
  'fa-file-alt',
  'fa-check-circle',
  'fa-clipboard-list',
  'fa-cogs',
  'fa-code',
  'fa-database',
  'fa-server',
  'fa-cloud',
  'fa-lock',
  'fa-key',
  'fa-bug',
  'fa-chart-line',
  'fa-chart-bar',
  'fa-chart-pie',
  'fa-bullseye',
  'fa-rocket',
  'fa-lightbulb',
  'fa-flag',
  'fa-star',
  'fa-briefcase',
];

export const PROGRESS_PRESETS = [0, 25, 50, 75, 100];

export const DAY_HEADERS = ['일', '월', '화', '수', '목', '금', '토'];
