// Core Types
export type CalendarView = 'month' | 'week' | 'day' | 'list';
export type RepeatOption = 'none' | 'daily' | 'weekly' | 'biweekly' | 'monthly' | 'yearly';
export type ReminderMethod = 'email' | 'push' | 'sms' | 'both';
export type ReminderUnit = 'minutes' | 'hours' | 'days';
export type LocationType = 'internal' | 'virtual' | 'external';
export type ContactGroup = 'team' | 'company' | 'external';
export type StepStatus = 'pending' | 'in-progress' | 'completed' | 'overdue';
export type ExternalCalendarType = 'google' | 'outlook' | 'apple' | 'naver';

// User
export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  position?: string;
}

// Calendar
export interface Calendar {
  id: string;
  userId: string;
  name: string;
  color: string;
  visible: boolean;
}

// External Calendar
export interface ExternalCalendar {
  id: string;
  type: ExternalCalendarType;
  name: string;
  connected: boolean;
}

// Contact
export interface Contact {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  organization?: string;
  group: ContactGroup;
}

// Location
export interface Location {
  id: string;
  userId: string;
  name: string;
  address?: string;
  color: string;
}

// Reminder
export interface Reminder {
  id: string;
  method: ReminderMethod;
  time: number;
  unit: ReminderUnit;
}

// Workflow Step
export interface WorkflowStep {
  id: string;
  name: string;
  description?: string;
  status: StepStatus;
  progress: number;
  duration: number;
  durationUnit: 'hours' | 'days';
  assignee?: string;
  dueDate?: string;
}

// Workflow Template
export interface WorkflowTemplate {
  id: string;
  name: string;
  description?: string;
  icon: string;
  color: string;
  steps: Omit<WorkflowStep, 'id' | 'status' | 'progress'>[];
}

// Event
export interface Event {
  id: string;
  userId: string;
  title: string;
  calendar: string;
  color: string;
  start: string;
  end: string;
  date: string;
  description?: string;
  location?: string;
  assignees: string[];
  reminders: Reminder[];
  workflow?: boolean;
  workflowSteps?: WorkflowStep[];
  repeat?: {
    enabled: boolean;
    type: RepeatOption;
    endDate?: string;
  };
  tags?: string[];
}

// Notification
export interface Notification {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  title: string;
  message: string;
  time: string;
  read: boolean;
}

// App State
export interface AppState {
  currentUser: User | null;
  currentDate: Date;
  selectedView: CalendarView;
  calendars: Calendar[];
  externalCalendars: ExternalCalendar[];
  events: Event[];
  contacts: Contact[];
  locations: Location[];
  workflowTemplates: WorkflowTemplate[];
  notifications: Notification[];
  selectedDate?: string;
  editingEvent?: Event;
  rightPanelOpen: boolean;
  activeModal?: string;
}

// UI Props
export interface ColorOption {
  value: string;
  label: string;
}

export interface IconOption {
  value: string;
  label: string;
}
