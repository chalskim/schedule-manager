import React, { createContext, useContext, useState, useCallback, ReactNode, useEffect } from 'react';
import { AppState, Event, Calendar, Contact, Location, WorkflowTemplate, Notification, ExternalCalendar, CalendarView, User } from '../types';
import { subMonths, addMonths } from 'date-fns';
import { dbService } from '../utils/database';

interface AppContextType extends AppState {
  login: (email: string, password: string) => Promise<boolean>;
  register: (name: string, email: string, password: string, position?: string) => Promise<boolean>;
  logout: () => void;
  setCurrentDate: (date: Date) => void;
  navigateMonth: (direction: number) => void;
  setSelectedView: (view: CalendarView) => void;
  toggleCalendar: (calendarId: string) => void;
  addEvent: (event: Event) => void;
  updateEvent: (event: Event) => void;
  deleteEvent: (eventId: string) => void;
  addContact: (contact: Contact) => void;
  updateContact: (contact: Contact) => void;
  deleteContact: (contactId: string) => void;
  addLocation: (location: Location) => void;
  deleteLocation: (locationId: string) => void;
  addWorkflowTemplate: (template: WorkflowTemplate) => void;
  updateWorkflowTemplate: (template: WorkflowTemplate) => void;
  deleteWorkflowTemplate: (templateId: string) => void;
  addNotification: (notification: Notification) => void;
  markNotificationRead: (notificationId: string) => void;
  markAllNotificationsRead: () => void;
  openRightPanel: () => void;
  closeRightPanel: () => void;
  openModal: (modalId: string) => void;
  closeModal: () => void;
  setEditingEvent: (event?: Event) => void;
  setSelectedDate: (date?: string) => void;
  toggleExternalCalendar: (calendarId: string) => void;
  refreshData: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const initialExternalCalendars: ExternalCalendar[] = [
  { id: 'google-1', type: 'google', name: 'Google Calendar', connected: true },
  { id: 'outlook-1', type: 'outlook', name: 'Outlook', connected: false },
  { id: 'naver-1', type: 'naver', name: 'Naver Calendar', connected: true },
];

interface AppProviderProps {
  children: ReactNode;
}

export const AppProvider: React.FC<AppProviderProps> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    try {
      const savedUser = localStorage.getItem('schedule-manager-user');
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [selectedView, setSelectedView] = useState<CalendarView>('month');
  const [calendars, setCalendars] = useState<Calendar[]>([]);
  const [externalCalendars, setExternalCalendars] = useState<ExternalCalendar[]>(initialExternalCalendars);
  const [events, setEvents] = useState<Event[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [workflowTemplates, setWorkflowTemplates] = useState<WorkflowTemplate[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [selectedDate, setSelectedDate] = useState<string | undefined>();
  const [editingEvent, setEditingEvent] = useState<Event | undefined>();
  const [rightPanelOpen, setRightPanelOpen] = useState(false);
  const [activeModal, setActiveModal] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);

  // Load user data when user logs in
  const refreshData = useCallback(async () => {
    console.log('refreshData called, currentUser:', currentUser?.id);

    // Initialize DB if not already initialized (crucial for page reload)
    await dbService.init();

    if (!currentUser) {
      console.log('No current user, clearing all data');
      setCalendars([]);
      setEvents([]);
      setContacts([]);
      setLocations([]);
      setWorkflowTemplates([]);
      setNotifications([]);
      return;
    }

    setLoading(true);
    try {
      console.log('Loading data for user:', currentUser.id);
      const calendars = dbService.getCalendars(currentUser.id);
      const events = dbService.getEvents(currentUser.id);
      const contacts = dbService.getContacts(currentUser.id);
      const locations = dbService.getLocations(currentUser.id);
      const workflowTemplates = dbService.getWorkflowTemplates(currentUser.id);
      const notifications = dbService.getNotifications(currentUser.id);

      console.log('Loaded data:', { calendars: calendars.length, events: events.length, contacts: contacts.length, locations: locations.length, workflowTemplates: workflowTemplates.length, notifications: notifications.length });

      setCalendars(calendars);
      setEvents(events);
      setContacts(contacts);
      setLocations(locations);
      setWorkflowTemplates(workflowTemplates);
      setNotifications(notifications);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  }, [currentUser]);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  const login = useCallback(async (email: string, password: string): Promise<boolean> => {
    await dbService.init();
    const user = dbService.login(email, password);
    if (user) {
      setCurrentUser(user);
      localStorage.setItem('schedule-manager-user', JSON.stringify(user));
      return true;
    }
    return false;
  }, []);
  const register = useCallback(async (name: string, email: string, password: string, position?: string): Promise<boolean> => {
    await dbService.init();
    const user = dbService.register(name, email, password, position);
    if (user) {
      setCurrentUser(user);
      localStorage.setItem('schedule-manager-user', JSON.stringify(user));
      return true;
    }
    return false;
  }, []);

  const logout = useCallback(() => {
    setCurrentUser(null);
    localStorage.removeItem('schedule-manager-user');
    setCalendars([]);
    setEvents([]);
    setEditingEvent(undefined);
    setRightPanelOpen(false);
  }, []);

  const navigateMonth = useCallback((direction: number) => {
    setCurrentDate(prev => direction > 0 ? addMonths(prev, 1) : subMonths(prev, 1));
  }, []);

  const toggleCalendar = useCallback((calendarId: string) => {
    if (!currentUser) return;

    const calendar = calendars.find(c => c.id === calendarId);
    if (!calendar) return;

    const newVisible = !calendar.visible;
    dbService.toggleCalendar(calendarId, currentUser.id, newVisible);
    setCalendars(prev => prev.map(cal =>
      cal.id === calendarId ? { ...cal, visible: newVisible } : cal
    ));
  }, [currentUser, calendars]);

  const toggleExternalCalendar = useCallback((calendarId: string) => {
    setExternalCalendars(prev => prev.map(cal =>
      cal.id === calendarId ? { ...cal, connected: !cal.connected } : cal
    ));
  }, []);

  const addEvent = useCallback((event: Event) => {
    if (!currentUser) return;

    const success = dbService.addEvent(event);
    if (success) {
      setEvents(prev => [...prev, event]);
    }
  }, [currentUser]);

  const updateEvent = useCallback((event: Event) => {
    const success = dbService.updateEvent(event);
    if (success) {
      setEvents(prev => prev.map(e => e.id === event.id ? event : e));
    }
  }, []);

  const deleteEvent = useCallback((eventId: string) => {
    if (!currentUser) return;

    const success = dbService.deleteEvent(eventId, currentUser.id);
    if (success) {
      setEvents(prev => prev.filter(e => e.id !== eventId));
    }
  }, [currentUser]);

  const addContact = useCallback((contact: any) => {
    console.log('AppContext addContact called with:', contact);
    const success = dbService.addContact(contact);
    console.log('dbService.addContact returned:', success);
    if (success) {
      setContacts(prev => {
        const newContacts = [...prev, contact];
        console.log('Updated contacts state:', newContacts);
        return newContacts;
      });
    } else {
      console.error('Failed to add contact');
    }
  }, []);

  const updateContact = useCallback((contact: any) => {
    console.log('AppContext updateContact called with:', contact);
    const success = dbService.updateContact(contact);
    console.log('dbService.updateContact returned:', success);
    if (success) {
      setContacts(prev => prev.map(c => c.id === contact.id ? contact : c));
    } else {
      console.error('Failed to update contact');
    }
  }, []);

  const deleteContact = useCallback((contactId: string) => {
    console.log('AppContext deleteContact called with:', contactId);
    const success = dbService.deleteContact(contactId);
    console.log('dbService.deleteContact returned:', success);
    if (success) {
      setContacts(prev => prev.filter(c => c.id !== contactId));
    } else {
      console.error('Failed to delete contact');
    }
  }, []);

  const addLocation = useCallback((location: any) => {
    const success = dbService.addLocation(location);
    if (success) {
      setLocations(prev => [...prev, location]);
    }
  }, []);

  const deleteLocation = useCallback((locationId: string) => {
    const success = dbService.deleteLocation(locationId);
    if (success) {
      setLocations(prev => prev.filter(l => l.id !== locationId));
    }
  }, []);

  const addWorkflowTemplate = useCallback((template: WorkflowTemplate) => {
    if (!currentUser) return;
    const success = dbService.addWorkflowTemplate(template, currentUser.id);
    if (success) {
      setWorkflowTemplates(prev => [...prev, template]);
    }
  }, [currentUser]);

  const updateWorkflowTemplate = useCallback((template: WorkflowTemplate) => {
    if (!currentUser) return;
    const success = dbService.updateWorkflowTemplate(template, currentUser.id);
    if (success) {
      setWorkflowTemplates(prev => prev.map(t => t.id === template.id ? template : t));
    }
  }, [currentUser]);

  const deleteWorkflowTemplate = useCallback((templateId: string) => {
    const success = dbService.deleteWorkflowTemplate(templateId);
    if (success) {
      setWorkflowTemplates(prev => prev.filter(t => t.id !== templateId));
    }
  }, []);

  const addNotification = useCallback((notification: Notification) => {
    if (!currentUser) return;

    const success = dbService.addNotification(notification);
    if (success) {
      setNotifications(prev => [notification, ...prev]);
    }
  }, [currentUser]);

  const markNotificationRead = useCallback((notificationId: string) => {
    const success = dbService.markNotificationRead(notificationId);
    if (success) {
      setNotifications(prev => prev.map(n =>
        n.id === notificationId ? { ...n, read: true } : n
      ));
    }
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    if (!currentUser) return;

    const success = dbService.markAllNotificationsRead(currentUser.id);
    if (success) {
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    }
  }, []);

  const openRightPanel = useCallback(() => setRightPanelOpen(true), []);
  const closeRightPanel = useCallback(() => {
    setRightPanelOpen(false);
    setEditingEvent(undefined);
  }, []);
  const openModal = useCallback((modalId: string) => setActiveModal(modalId), []);
  const closeModal = useCallback(() => setActiveModal(undefined), []);

  const value: AppContextType = {
    currentUser,
    currentDate,
    selectedView,
    calendars,
    externalCalendars,
    events,
    contacts,
    locations,
    workflowTemplates,
    notifications,
    selectedDate,
    editingEvent,
    rightPanelOpen,
    activeModal,
    login,
    register,
    logout,
    setCurrentDate,
    navigateMonth,
    setSelectedView,
    toggleCalendar,
    addEvent,
    updateEvent,
    deleteEvent,
    addContact,
    updateContact,
    deleteContact,
    addLocation,
    deleteLocation,
    addWorkflowTemplate,
    deleteWorkflowTemplate,
    updateWorkflowTemplate,
    addNotification,
    markNotificationRead,
    markAllNotificationsRead,
    openRightPanel,
    closeRightPanel,
    openModal,
    closeModal,
    setEditingEvent,
    setSelectedDate,
    toggleExternalCalendar,
    refreshData,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
};
