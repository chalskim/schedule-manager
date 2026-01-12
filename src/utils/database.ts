import initSqlJs, { Database, SqlJsStatic } from 'sql.js';

// SQL Schema
const createSchema = `
-- Users table
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  position TEXT
);

-- Calendars table
CREATE TABLE IF NOT EXISTS calendars (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  name TEXT NOT NULL,
  color TEXT NOT NULL,
  visible INTEGER DEFAULT 1,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Events table
CREATE TABLE IF NOT EXISTS events (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  title TEXT NOT NULL,
  calendar_id TEXT NOT NULL,
  color TEXT NOT NULL,
  start TEXT NOT NULL,
  end TEXT NOT NULL,
  date TEXT NOT NULL,
  description TEXT,
  location TEXT,
  workflow INTEGER DEFAULT 0,
  repeat_enabled INTEGER DEFAULT 0,
  repeat_type TEXT,
  repeat_end_date TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (calendar_id) REFERENCES calendars(id) ON DELETE CASCADE
);

-- Workflow steps table
CREATE TABLE IF NOT EXISTS workflow_steps (
  id TEXT PRIMARY KEY,
  event_id TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  status TEXT DEFAULT 'pending',
  progress INTEGER DEFAULT 0,
  duration INTEGER NOT NULL,
  duration_unit TEXT NOT NULL,
  assignee_id TEXT,
  due_date TEXT,
  step_order INTEGER NOT NULL,
  FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
);

-- Contacts table
CREATE TABLE IF NOT EXISTS contacts (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  organization TEXT,
  "group" TEXT NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Locations table
CREATE TABLE IF NOT EXISTS locations (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  name TEXT NOT NULL,
  address TEXT,
  color TEXT NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Event assignees table
CREATE TABLE IF NOT EXISTS event_assignees (
  event_id TEXT NOT NULL,
  contact_id TEXT NOT NULL,
  PRIMARY KEY (event_id, contact_id),
  FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
  FOREIGN KEY (contact_id) REFERENCES contacts(id) ON DELETE CASCADE
);

-- Reminders table
CREATE TABLE IF NOT EXISTS reminders (
  id TEXT PRIMARY KEY,
  event_id TEXT NOT NULL,
  method TEXT NOT NULL,
  time INTEGER NOT NULL,
  unit TEXT NOT NULL,
  FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
);

-- Workflow templates table
CREATE TABLE IF NOT EXISTS workflow_templates (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  icon TEXT NOT NULL,
  color TEXT NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Workflow template steps table
CREATE TABLE IF NOT EXISTS template_steps (
  id TEXT PRIMARY KEY,
  template_id TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  duration INTEGER NOT NULL,
  duration_unit TEXT NOT NULL,
  assignee_id TEXT,
  step_order INTEGER NOT NULL,
  FOREIGN KEY (template_id) REFERENCES workflow_templates(id) ON DELETE CASCADE
);

-- Notifications table
CREATE TABLE IF NOT EXISTS notifications (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  time TEXT NOT NULL,
  read INTEGER DEFAULT 0,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
`;

class DatabaseService {
  private db: Database | null = null;
  private SQL: SqlJsStatic | null = null;
  private initPromise: Promise<void> | null = null;
  private readonly STORAGE_KEY = 'schedule-manager-db';
  private readonly DB_VERSION = 2; // Increment to force reset

  async init(): Promise<void> {
    if (this.initPromise) return this.initPromise;

    this.initPromise = (async () => {
      try {
        this.SQL = await initSqlJs({
          locateFile: (file) => {
            return `https://sql.js.org/dist/${file}`;
          },
        });

        // Check if we need to reset (version mismatch or invalid DB)
        const savedData = this.loadFromStorage();
        const storedVersion = this.getStoredVersion();
        const needsReset = !savedData || storedVersion !== this.DB_VERSION;

        if (savedData && !needsReset) {
          try {
            this.db = new this.SQL.Database(savedData);
            // Test if database is valid by running a simple query
            this.db.exec('SELECT COUNT(*) FROM users');
            console.log('Database loaded from localStorage');
          } catch (error) {
            console.warn('Invalid database in localStorage, recreating...');
            this.clearStorage();
            this.createFreshDatabase();
          }
        } else {
          if (needsReset && savedData) {
            console.log('Database version mismatch, recreating...');
          }
          this.clearStorage();
          this.createFreshDatabase();
        }

        // Save database on changes
        this.setupAutoSave();
      } catch (error) {
        console.error('Failed to initialize database:', error);
        throw error;
      }
    })();

    return this.initPromise;
  }

  private createFreshDatabase(): void {
    if (!this.SQL) return;
    this.db = new this.SQL.Database();
    // Execute schema
    this.db.run(createSchema);
    // Insert default users if not exists
    this.insertDefaultUsers();
    // Save version
    this.saveToStorage();
    console.log('Database initialized successfully');
  }

  private loadFromStorage(): Uint8Array | null {
    try {
      const data = localStorage.getItem(this.STORAGE_KEY);
      if (!data) return null;
      const binaryString = atob(data);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }
      return bytes;
    } catch {
      return null;
    }
  }

  private getStoredVersion(): number {
    try {
      const version = localStorage.getItem(this.STORAGE_KEY + '-version');
      return version ? parseInt(version, 10) : 0;
    } catch {
      return 0;
    }
  }

  private saveToStorage(): void {
    if (!this.db) return;
    try {
      const data = this.db.export();
      const binaryString = btoa(String.fromCharCode(...data));
      localStorage.setItem(this.STORAGE_KEY, binaryString);
      localStorage.setItem(this.STORAGE_KEY + '-version', this.DB_VERSION.toString());
    } catch (error) {
      console.error('Failed to save database:', error);
    }
  }

  private setupAutoSave(): void {
    // Save database periodically and on page unload
    const saveInterval = setInterval(() => this.saveToStorage(), 5000);
    window.addEventListener('beforeunload', () => {
      clearInterval(saveInterval);
      this.saveToStorage();
    });
  }

  private clearStorage(): void {
    try {
      localStorage.removeItem(this.STORAGE_KEY);
      localStorage.removeItem(this.STORAGE_KEY + '-version');
    } catch (error) {
      console.error('Failed to clear storage:', error);
    }
  }

  private insertDefaultUsers() {
    if (!this.db) return;

    const users = this.db.exec('SELECT * FROM users');
    if (users.length === 0 || users[0].values.length === 0) {
      // Insert demo users (password: 'password' - should be hashed in production)
      this.db.run(`
        INSERT INTO users (id, name, email, password, position) VALUES
        ('user-1', '박진호', 'user@example.com', 'password', 'CSAP 평가팀장'),
        ('user-2', '김민수', 'kim@example.com', 'password', '개발팀')
      `);

      // Insert default calendars for user-1
      this.db.run(`
        INSERT INTO calendars (id, user_id, name, color, visible) VALUES
        ('1', 'user-1', '업무', '#2563eb', 1),
        ('2', 'user-1', '개인', '#10b981', 1),
        ('3', 'user-1', 'CSAP 평가', '#8b5cf6', 1),
        ('4', 'user-1', '팀 미팅', '#f59e0b', 1)
      `);

      // Insert default calendars for user-2
      this.db.run(`
        INSERT INTO calendars (id, user_id, name, color, visible) VALUES
        ('5', 'user-2', '개발', '#2563eb', 1),
        ('6', 'user-2', '개인', '#10b981', 1),
        ('7', 'user-2', '코드 리뷰', '#8b5cf6', 1)
      `);

      // Insert default contacts
      this.db.run(`
        INSERT INTO contacts (id, user_id, name, email, phone, organization, "group") VALUES
        ('1', 'user-1', '박진호', 'jinhou.park@example.com', '010-1234-5678', 'CSAP 평가팀', 'team'),
        ('2', 'user-1', '김민수', 'minsu.kim@example.com', NULL, '개발팀', 'team'),
        ('3', 'user-1', '이서연', 'seoyeon.lee@example.com', NULL, '기획팀', 'company'),
        ('4', 'user-1', '정현우', 'hyunwoo.jung@example.com', NULL, '외부 협업사', 'external')
      `);

      // Insert default locations
      this.db.run(`
        INSERT INTO locations (id, user_id, name, address, color) VALUES
        ('1', 'user-1', '회의실 A', '본사 3층', '#3b82f6'),
        ('2', 'user-1', '회의실 B', '본사 5층', '#3b82f6'),
        ('3', 'user-1', 'Google Meet', 'https://meet.google.com', '#10b981'),
        ('4', 'user-1', 'Zoom', 'https://zoom.us', '#10b981'),
        ('5', 'user-1', '코워킹 스페이스', '강남역 코워킹 센터', '#f59e0b')
      `);

      // Insert sample events for user-1
      this.db.run(`
        INSERT INTO events (id, user_id, title, calendar_id, color, start, end, date, description, location, workflow)
        VALUES
          ('1', 'user-1', 'CSAP 평가 킥오프', '3', '#8b5cf6', '2026-01-15T09:00', '2026-01-15T11:00', '2026-01-15', 'CSAP 평가 프로젝트 시작 미팅', '회의실 A', 1),
          ('2', 'user-1', '팀 주간 미팅', '4', '#f59e0b', '2026-01-08T10:00', '2026-01-08T11:00', '2026-01-08', '주간 진행상황 공유', '회의실 B', 0)
      `);

      // Insert workflow steps for event 1
      this.db.run(`
        INSERT INTO workflow_steps (id, event_id, name, description, status, progress, duration, duration_unit, assignee_id, step_order) VALUES
          ('s1', '1', '평가 계획 수립', '평가 범위 및 일정 정의', 'completed', 100, 3, 'days', '1', 1),
          ('s2', '1', '담당자 배정', '평가원 및 검토자 지정', 'in-progress', 60, 1, 'days', '1', 2),
          ('s3', '1', '사전 준비', '문서 및 자료 준비', 'pending', 0, 5, 'days', '2', 3)
      `);

      // Insert event assignees
      this.db.run(`
        INSERT INTO event_assignees (event_id, contact_id) VALUES
          ('1', '1'),
          ('2', '1')
      `);

      // Insert reminders
      this.db.run(`
        INSERT INTO reminders (id, event_id, method, time, unit) VALUES
          ('1', '1', 'email', 1, 'days'),
          ('2', '2', 'push', 30, 'minutes')
      `);

      // Insert workflow templates
      this.db.run(`
        INSERT INTO workflow_templates (id, user_id, name, description, icon, color) VALUES
          ('1', 'user-1', 'CSAP 평가 프로세스', 'CSAP 평가를 위한 표준 워크플로우', 'fa-shield-halved', '#8b5cf6'),
          ('2', 'user-1', '보안 점검', '정기 보안 점검 프로세스', 'fa-shield-halved', '#ef4444')
      `);

      // Insert template steps for template 1
      this.db.run(`
        INSERT INTO template_steps (id, template_id, name, description, duration, duration_unit, assignee_id, step_order) VALUES
          ('ts1', '1', '평가 계획 수립', '평가 범위 및 일정 정의', 3, 'days', '1', 1),
          ('ts2', '1', '담당자 배정', '평가원 및 검토자 지정', 1, 'days', '1', 2),
          ('ts3', '1', '사전 준비', '문서 및 자료 준비', 5, 'days', '2', 3),
          ('ts4', '1', '현장 평가', '실시간 평가 수행', 2, 'days', '1', 4),
          ('ts5', '1', '보고서 작성', '평가 결과 보고서 작성', 7, 'days', '1', 5)
      `);

      // Insert template steps for template 2
      this.db.run(`
        INSERT INTO template_steps (id, template_id, name, description, duration, duration_unit, step_order) VALUES
          ('ts6', '2', '취약점 스캔', '자동화 취약점 스캔 실행', 1, 'days', 1),
          ('ts7', '2', '수동 점검', '수동 보안 점검 수행', 3, 'days', 2),
          ('ts8', '2', '결과 분석', '취약점 분석 및 우선순위 지정', 2, 'days', 3),
          ('ts9', '2', '조치 및 재점검', '취약점 조치 및 검증', 5, 'days', 4)
      `);

      // Insert notifications for user-1
      this.db.run(`
        INSERT INTO notifications (id, user_id, type, title, message, time, read) VALUES
          ('1', 'user-1', 'info', '새 일정 알림', '내일 CSAP 평가 킥오프 미팅이 예정되어 있습니다.', datetime('now', '-30 minutes'), 0),
          ('2', 'user-1', 'warning', '마감 임박', '보안 점검 보고서 마감이 3일 남았습니다.', datetime('now', '-2 hours'), 0),
          ('3', 'user-1', 'success', '워크플로우 완료', 'CSAP 평가 프로세스가 모두 완료되었습니다.', datetime('now', '-24 hours'), 0)
      `);

      // Insert sample event for user-2
      this.db.run(`
        INSERT INTO events (id, user_id, title, calendar_id, color, start, end, date, description, location, workflow)
        VALUES ('3', 'user-2', '스프린트 회의', '5', '#2563eb', '2026-01-08T14:00', '2026-01-08T15:00', '2026-01-08', '2주차 스프린트 계획', '회의실 C', 0)
      `);
    }
  }

  // Auth
  login(email: string, password: string): any | null {
    if (!this.db) return null;

    try {
      const stmt = this.db.prepare('SELECT * FROM users WHERE email = :email AND password = :password');
      stmt.bind({ ':email': email, ':password': password });

      if (stmt.step()) {
        const user = stmt.getAsObject() as any;
        stmt.free();
        delete user.password; // Remove password from returned user object
        return user;
      }
      stmt.free();
      return null;
    } catch (error) {
      console.error('Login error:', error);
      return null;
    }
  }
  register(name: string, email: string, password: string, position?: string): any | null {
    if (!this.db) return null;
    try {
      const checkStmt = this.db.prepare('SELECT 1 FROM users WHERE email = :email');
      checkStmt.bind({ ':email': email });
      if (checkStmt.step()) {
        checkStmt.free();
        return null;
      }
      checkStmt.free();
      const id = `user-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      this.db.run(
        `
        INSERT INTO users (id, name, email, password, position)
        VALUES (:id, :name, :email, :password, :position)
      `,
        {
          ':id': id,
          ':name': name,
          ':email': email,
          ':password': password,
          ':position': position || null,
        }
      );
      const cal1 = `cal-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const cal2 = `cal-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      this.db.run(
        `
        INSERT INTO calendars (id, user_id, name, color, visible) VALUES
        (:c1, :userId, :n1, :col1, 1),
        (:c2, :userId, :n2, :col2, 1)
      `,
        {
          ':c1': cal1,
          ':c2': cal2,
          ':userId': id,
          ':n1': '업무',
          ':n2': '개인',
          ':col1': '#2563eb',
          ':col2': '#10b981',
        }
      );
      this.saveToStorage();
      return { id, name, email, position: position || undefined };
    } catch (error) {
      console.error('Register error:', error);
      return null;
    }
  }

  // Calendars
  getCalendars(userId: string): any[] {
    if (!this.db) return [];

    try {
      const stmt = this.db.prepare('SELECT * FROM calendars WHERE user_id = :userId');
      stmt.bind({ ':userId': userId });
      const calendars: any[] = [];
      while (stmt.step()) {
        const row = stmt.getAsObject() as any;
        calendars.push({
          ...row,
          visible: !!row.visible,
        });
      }
      stmt.free();
      return calendars;
    } catch (error) {
      console.error('Get calendars error:', error);
      return [];
    }
  }

  // Events with related data
  getEvents(userId: string): any[] {
    if (!this.db) return [];

    try {
      const stmt = this.db.prepare(`
        SELECT e.*,
          group_concat(ea.contact_id) as assignees
        FROM events e
        LEFT JOIN event_assignees ea ON e.id = ea.event_id
        WHERE e.user_id = :userId
        GROUP BY e.id
      `);
      stmt.bind({ ':userId': userId });
      const events: any[] = [];
      while (stmt.step()) {
        const row = stmt.getAsObject() as any;
        events.push({
          id: row.id,
          userId: row.user_id,
          title: row.title,
          calendar: row.calendar_id,
          color: row.color,
          start: row.start,
          end: row.end,
          date: row.date,
          description: row.description,
          location: row.location,
          assignees: row.assignees ? String(row.assignees).split(',').filter(Boolean) : [],
          reminders: this.getReminders(row.id),
          workflow: !!row.workflow,
          repeat: row.repeat_enabled ? {
            enabled: true,
            type: row.repeat_type,
            endDate: row.repeat_end_date,
          } : undefined,
          workflowSteps: row.workflow ? this.getWorkflowSteps(row.id) : undefined,
        });
      }
      stmt.free();
      return events;
    } catch (error) {
      console.error('Get events error:', error);
      return [];
    }
  }

  private getReminders(eventId: string): any[] {
    if (!this.db) return [];

    try {
      const stmt = this.db.prepare('SELECT * FROM reminders WHERE event_id = :eventId');
      stmt.bind({ ':eventId': eventId });
      const reminders: any[] = [];
      while (stmt.step()) {
        const row = stmt.getAsObject() as any;
        reminders.push({
          id: row.id,
          method: row.method,
          time: row.time,
          unit: row.unit,
        });
      }
      stmt.free();
      return reminders;
    } catch (error) {
      console.error('Get reminders error:', error);
      return [];
    }
  }

  private getWorkflowSteps(eventId: string): any[] {
    if (!this.db) return [];

    try {
      const stmt = this.db.prepare('SELECT * FROM workflow_steps WHERE event_id = :eventId ORDER BY step_order');
      stmt.bind({ ':eventId': eventId });
      const steps: any[] = [];
      while (stmt.step()) {
        const row = stmt.getAsObject() as any;
        steps.push({
          id: row.id,
          name: row.name,
          description: row.description,
          status: row.status,
          progress: row.progress,
          duration: row.duration,
          durationUnit: row.duration_unit,
          assignee: row.assignee_id,
          dueDate: row.due_date,
        });
      }
      stmt.free();
      return steps;
    } catch (error) {
      console.error('Get workflow steps error:', error);
      return [];
    }
  }

  // Contacts
  getContacts(userId: string): any[] {
    if (!this.db) return [];

    try {
      const stmt = this.db.prepare('SELECT * FROM contacts WHERE user_id = :userId');
      stmt.bind({ ':userId': userId });
      const contacts: any[] = [];
      while (stmt.step()) {
        const row = stmt.getAsObject() as any;
        contacts.push({
          id: row.id,
          name: row.name,
          email: row.email,
          phone: row.phone,
          organization: row.organization,
          group: row.group,
        });
      }
      stmt.free();
      console.log('Contacts loaded for user', userId, ':', contacts);
      return contacts;
    } catch (error) {
      console.error('Get contacts error:', error);
      return [];
    }
  }

  addContact(contact: any): boolean {
    console.log('dbService.addContact called, db exists:', !!this.db);
    console.log('Contact data:', contact);

    if (!this.db) {
      console.error('Database is null!');
      return false;
    }

    try {
      console.log('Executing INSERT command...');
      this.db.run(`
        INSERT INTO contacts (id, user_id, name, email, phone, organization, "group")
        VALUES (:id, :userId, :name, :email, :phone, :organization, :group)
      `, {
        ':id': contact.id,
        ':userId': contact.userId,
        ':name': contact.name,
        ':email': contact.email || null,
        ':phone': contact.phone || null,
        ':organization': contact.organization || null,
        ':group': contact.group || 'general',
      });
      console.log('Contact added successfully:', contact);
      this.saveToStorage();
      return true;
    } catch (error) {
      console.error('Add contact error:', error);
      console.error('Error details:', JSON.stringify(error));
      return false;
    }
  }

  updateContact(contact: any): boolean {
    if (!this.db) return false;

    try {
      this.db.run(`
        UPDATE contacts SET
          name = :name,
          email = :email,
          phone = :phone,
          organization = :organization,
          "group" = :group
        WHERE id = :id AND user_id = :userId
      `, {
        ':id': contact.id,
        ':userId': contact.userId,
        ':name': contact.name,
        ':email': contact.email || null,
        ':phone': contact.phone || null,
        ':organization': contact.organization || null,
        ':group': contact.group || 'general',
      });
      this.saveToStorage();
      return true;
    } catch (error) {
      console.error('Update contact error:', error);
      return false;
    }
  }

  deleteContact(contactId: string): boolean {
    if (!this.db) return false;

    try {
      this.db.run('DELETE FROM contacts WHERE id = :id', { ':id': contactId });
      this.saveToStorage();
      return true;
    } catch (error) {
      console.error('Delete contact error:', error);
      return false;
    }
  }

  // Locations
  getLocations(userId: string): any[] {
    if (!this.db) return [];

    try {
      const stmt = this.db.prepare('SELECT * FROM locations WHERE user_id = :userId');
      stmt.bind({ ':userId': userId });
      const locations: any[] = [];
      while (stmt.step()) {
        const row = stmt.getAsObject() as any;
        locations.push({
          id: row.id,
          userId: row.user_id,
          name: row.name,
          address: row.address,
          color: row.color,
        });
      }
      stmt.free();
      return locations;
    } catch (error) {
      console.error('Get locations error:', error);
      return [];
    }
  }

  addLocation(location: any): boolean {
    if (!this.db) return false;

    try {
      this.db.run(`
        INSERT INTO locations (id, user_id, name, address, color)
        VALUES (:id, :userId, :name, :address, :color)
      `, {
        ':id': location.id,
        ':userId': location.userId,
        ':name': location.name,
        ':address': location.address || null,
        ':color': location.color,
      });
      console.log('Location added:', location);
      this.saveToStorage();
      return true;
    } catch (error) {
      console.error('Add location error:', error);
      return false;
    }
  }

  deleteLocation(locationId: string): boolean {
    if (!this.db) return false;

    try {
      this.db.run('DELETE FROM locations WHERE id = :id', { ':id': locationId });
      this.saveToStorage();
      return true;
    } catch (error) {
      console.error('Delete location error:', error);
      return false;
    }
  }

  // Workflow templates
  getWorkflowTemplates(userId: string): any[] {
    if (!this.db) return [];

    try {
      const stmt = this.db.prepare('SELECT * FROM workflow_templates WHERE user_id = :userId');
      stmt.bind({ ':userId': userId });
      const templates: any[] = [];
      while (stmt.step()) {
        const row = stmt.getAsObject() as any;
        templates.push({
          id: row.id,
          name: row.name,
          description: row.description,
          icon: row.icon,
          color: row.color,
          steps: this.getTemplateSteps(row.id),
        });
      }
      stmt.free();
      return templates;
    } catch (error) {
      console.error('Get workflow templates error:', error);
      return [];
    }
  }

  addWorkflowTemplate(template: any, userId: string): boolean {
    if (!this.db) return false;
    try {
      this.db.run('BEGIN TRANSACTION');
      this.db.run(`
        INSERT INTO workflow_templates (id, user_id, name, description, icon, color)
        VALUES (:id, :userId, :name, :description, :icon, :color)
      `, {
        ':id': template.id,
        ':userId': userId,
        ':name': template.name,
        ':description': template.description || null,
        ':icon': template.icon || 'fa-project-diagram',
        ':color': template.color || '#8b5cf6',
      });
      if (template.steps && template.steps.length > 0) {
        template.steps.forEach((step: any, index: number) => {
          const stepId = step.id || `tpl-step-${template.id}-${index + 1}`;
          this.db.run(`
            INSERT INTO template_steps (id, template_id, name, description, duration, duration_unit, assignee_id, step_order)
            VALUES (:id, :templateId, :name, :description, :duration, :durationUnit, :assigneeId, :stepOrder)
          `, {
            ':id': stepId,
            ':templateId': template.id,
            ':name': step.name,
            ':description': step.description || null,
            ':duration': step.duration ?? 1,
            ':durationUnit': step.durationUnit ?? 'days',
            ':assigneeId': step.assignee || null,
            ':stepOrder': index + 1,
          });
        });
      }
      this.db.run('COMMIT');
      this.saveToStorage();
      return true;
    } catch (error) {
      console.error('Add workflow template error:', error);
      this.db.run('ROLLBACK');
      return false;
    }
  }

  updateWorkflowTemplate(template: any, userId: string): boolean {
    if (!this.db) return false;
    try {
      this.db.run('BEGIN TRANSACTION');
      this.db.run(`
        UPDATE workflow_templates SET
          name = :name,
          description = :description,
          icon = :icon,
          color = :color
        WHERE id = :id AND user_id = :userId
      `, {
        ':id': template.id,
        ':userId': userId,
        ':name': template.name,
        ':description': template.description || null,
        ':icon': template.icon || 'fa-project-diagram',
        ':color': template.color || '#8b5cf6',
      });
      this.db.run('DELETE FROM template_steps WHERE template_id = :templateId', { ':templateId': template.id });
      if (template.steps && template.steps.length > 0) {
        template.steps.forEach((step: any, index: number) => {
          const stepId = step.id || `tpl-step-${template.id}-${index + 1}`;
          this.db.run(`
            INSERT INTO template_steps (id, template_id, name, description, duration, duration_unit, assignee_id, step_order)
            VALUES (:id, :templateId, :name, :description, :duration, :durationUnit, :assigneeId, :stepOrder)
          `, {
            ':id': stepId,
            ':templateId': template.id,
            ':name': step.name,
            ':description': step.description || null,
            ':duration': step.duration ?? 1,
            ':durationUnit': step.durationUnit ?? 'days',
            ':assigneeId': step.assignee || null,
            ':stepOrder': index + 1,
          });
        });
      }
      this.db.run('COMMIT');
      this.saveToStorage();
      return true;
    } catch (error) {
      console.error('Update workflow template error:', error);
      this.db.run('ROLLBACK');
      return false;
    }
  }

  deleteWorkflowTemplate(templateId: string): boolean {
    if (!this.db) return false;
    try {
      this.db.run('DELETE FROM workflow_templates WHERE id = :id', { ':id': templateId });
      this.saveToStorage();
      return true;
    } catch (error) {
      console.error('Delete workflow template error:', error);
      return false;
    }
  }
  private getTemplateSteps(templateId: string): any[] {
    if (!this.db) return [];

    try {
      const stmt = this.db.prepare('SELECT * FROM template_steps WHERE template_id = :templateId ORDER BY step_order');
      stmt.bind({ ':templateId': templateId });
      const steps: any[] = [];
      while (stmt.step()) {
        const row = stmt.getAsObject() as any;
        steps.push({
          name: row.name,
          description: row.description,
          duration: row.duration,
          durationUnit: row.duration_unit,
          assignee: row.assignee_id,
        });
      }
      stmt.free();
      return steps;
    } catch (error) {
      console.error('Get template steps error:', error);
      return [];
    }
  }

  // Notifications
  getNotifications(userId: string): any[] {
    if (!this.db) return [];

    try {
      const stmt = this.db.prepare('SELECT * FROM notifications WHERE user_id = :userId ORDER BY time DESC');
      stmt.bind({ ':userId': userId });
      const notifications: any[] = [];
      while (stmt.step()) {
        const row = stmt.getAsObject() as any;
        notifications.push({
          id: row.id,
          type: row.type,
          title: row.title,
          message: row.message,
          time: row.time,
          read: !!row.read,
        });
      }
      stmt.free();
      return notifications;
    } catch (error) {
      console.error('Get notifications error:', error);
      return [];
    }
  }

  // Add event
  addEvent(event: any): boolean {
    if (!this.db) return false;

    try {
      this.db.run('BEGIN TRANSACTION');

      this.db.run(`
        INSERT INTO events (id, user_id, title, calendar_id, color, start, end, date, description, location, workflow, repeat_enabled, repeat_type, repeat_end_date)
        VALUES (:id, :userId, :title, :calendarId, :color, :start, :end, :date, :description, :location, :workflow, :repeatEnabled, :repeatType, :repeatEndDate)
      `, {
        ':id': event.id,
        ':userId': event.userId,
        ':title': event.title,
        ':calendarId': event.calendar,
        ':color': event.color,
        ':start': event.start,
        ':end': event.end,
        ':date': event.date,
        ':description': event.description || null,
        ':location': event.location || null,
        ':workflow': event.workflow ? 1 : 0,
        ':repeatEnabled': event.repeat?.enabled ? 1 : 0,
        ':repeatType': event.repeat?.type || null,
        ':repeatEndDate': event.repeat?.endDate || null,
      });

      // Insert assignees
      if (event.assignees && event.assignees.length > 0) {
        event.assignees.forEach((contactId: string) => {
          this.db.run('INSERT INTO event_assignees (event_id, contact_id) VALUES (:eventId, :contactId)', {
            ':eventId': event.id,
            ':contactId': contactId,
          });
        });
      }

      // Insert reminders
      if (event.reminders && event.reminders.length > 0) {
        event.reminders.forEach((reminder: any) => {
          this.db.run(`
            INSERT INTO reminders (id, event_id, method, time, unit)
            VALUES (:id, :eventId, :method, :time, :unit)
          `, {
            ':id': reminder.id,
            ':eventId': event.id,
            ':method': reminder.method,
            ':time': reminder.time,
            ':unit': reminder.unit,
          });
        });
      }

      // Insert workflow steps
      if (event.workflow && event.workflowSteps) {
        event.workflowSteps.forEach((step: any, index: number) => {
          this.db.run(`
            INSERT INTO workflow_steps (id, event_id, name, description, status, progress, duration, duration_unit, assignee_id, step_order)
            VALUES (:id, :eventId, :name, :description, :status, :progress, :duration, :durationUnit, :assigneeId, :stepOrder)
          `, {
            ':id': step.id,
            ':eventId': event.id,
            ':name': step.name,
            ':description': step.description || null,
            ':status': step.status,
            ':progress': step.progress,
            ':duration': step.duration,
            ':durationUnit': step.durationUnit,
            ':assigneeId': step.assignee || null,
            ':stepOrder': index + 1,
          });
        });
      }

      this.db.run('COMMIT');
      this.saveToStorage();
      return true;
    } catch (error) {
      console.error('Add event error:', error);
      this.db.run('ROLLBACK');
      return false;
    }
  }

  // Update event
  updateEvent(event: any): boolean {
    if (!this.db) return false;

    try {
      this.db.run('BEGIN TRANSACTION');

      // Delete existing related data
      this.db.run('DELETE FROM event_assignees WHERE event_id = :eventId', { ':eventId': event.id });
      this.db.run('DELETE FROM reminders WHERE event_id = :eventId', { ':eventId': event.id });
      this.db.run('DELETE FROM workflow_steps WHERE event_id = :eventId', { ':eventId': event.id });

      // Update event
      this.db.run(`
        UPDATE events SET
          title = :title,
          calendar_id = :calendarId,
          color = :color,
          start = :start,
          end = :end,
          date = :date,
          description = :description,
          location = :location,
          workflow = :workflow,
          repeat_enabled = :repeatEnabled,
          repeat_type = :repeatType,
          repeat_end_date = :repeatEndDate
        WHERE id = :id AND user_id = :userId
      `, {
        ':id': event.id,
        ':userId': event.userId,
        ':title': event.title,
        ':calendarId': event.calendar,
        ':color': event.color,
        ':start': event.start,
        ':end': event.end,
        ':date': event.date,
        ':description': event.description || null,
        ':location': event.location || null,
        ':workflow': event.workflow ? 1 : 0,
        ':repeatEnabled': event.repeat?.enabled ? 1 : 0,
        ':repeatType': event.repeat?.type || null,
        ':repeatEndDate': event.repeat?.endDate || null,
      });

      // Re-insert assignees
      if (event.assignees && event.assignees.length > 0) {
        event.assignees.forEach((contactId: string) => {
          this.db.run('INSERT INTO event_assignees (event_id, contact_id) VALUES (:eventId, :contactId)', {
            ':eventId': event.id,
            ':contactId': contactId,
          });
        });
      }

      // Re-insert reminders
      if (event.reminders && event.reminders.length > 0) {
        event.reminders.forEach((reminder: any) => {
          this.db.run(`
            INSERT INTO reminders (id, event_id, method, time, unit)
            VALUES (:id, :eventId, :method, :time, :unit)
          `, {
            ':id': reminder.id,
            ':eventId': event.id,
            ':method': reminder.method,
            ':time': reminder.time,
            ':unit': reminder.unit,
          });
        });
      }

      // Re-insert workflow steps
      if (event.workflow && event.workflowSteps) {
        event.workflowSteps.forEach((step: any, index: number) => {
          this.db.run(`
            INSERT INTO workflow_steps (id, event_id, name, description, status, progress, duration, duration_unit, assignee_id, step_order)
            VALUES (:id, :eventId, :name, :description, :status, :progress, :duration, :durationUnit, :assigneeId, :stepOrder)
          `, {
            ':id': step.id,
            ':eventId': event.id,
            ':name': step.name,
            ':description': step.description || null,
            ':status': step.status,
            ':progress': step.progress,
            ':duration': step.duration,
            ':durationUnit': step.durationUnit,
            ':assigneeId': step.assignee || null,
            ':stepOrder': index + 1,
          });
        });
      }

      this.db.run('COMMIT');
      this.saveToStorage();
      return true;
    } catch (error) {
      console.error('Update event error:', error);
      this.db.run('ROLLBACK');
      return false;
    }
  }

  // Delete event
  deleteEvent(eventId: string, userId: string): boolean {
    if (!this.db) return false;

    try {
      this.db.run('DELETE FROM events WHERE id = :id AND user_id = :userId', {
        ':id': eventId,
        ':userId': userId,
      });
      this.saveToStorage();
      return true;
    } catch (error) {
      console.error('Delete event error:', error);
      return false;
    }
  }

  // Toggle calendar visibility
  toggleCalendar(calendarId: string, userId: string, visible: boolean): boolean {
    if (!this.db) return false;

    try {
      this.db.run('UPDATE calendars SET visible = :visible WHERE id = :id AND user_id = :userId', {
        ':id': calendarId,
        ':userId': userId,
        ':visible': visible ? 1 : 0,
      });
      this.saveToStorage();
      return true;
    } catch (error) {
      console.error('Toggle calendar error:', error);
      return false;
    }
  }

  // Mark notification as read
  markNotificationRead(notificationId: string): boolean {
    if (!this.db) return false;

    try {
      this.db.run('UPDATE notifications SET read = 1 WHERE id = :id', { ':id': notificationId });
      this.saveToStorage();
      return true;
    } catch (error) {
      console.error('Mark notification read error:', error);
      return false;
    }
  }

  // Mark all notifications as read
  markAllNotificationsRead(userId: string): boolean {
    if (!this.db) return false;

    try {
      this.db.run('UPDATE notifications SET read = 1 WHERE user_id = :userId', { ':userId': userId });
      this.saveToStorage();
      return true;
    } catch (error) {
      console.error('Mark all notifications read error:', error);
      return false;
    }
  }

  // Add notification
  addNotification(notification: any): boolean {
    if (!this.db) return false;

    try {
      this.db.run(`
        INSERT INTO notifications (id, user_id, type, title, message, time, read)
        VALUES (:id, :userId, :type, :title, :message, :time, 0)
      `, {
        ':id': notification.id,
        ':userId': notification.userId,
        ':type': notification.type,
        ':title': notification.title,
        ':message': notification.message,
        ':time': notification.time,
      });
      this.saveToStorage();
      return true;
    } catch (error) {
      console.error('Add notification error:', error);
      return false;
    }
  }

  // Export database (for debugging/persistence)
  exportDatabase(): Uint8Array | null {
    if (!this.db) return null;
    return this.db.export();
  }

  // Import database
  importDatabase(data: Uint8Array): boolean {
    if (!this.SQL) return false;

    try {
      this.db = new this.SQL.Database(data);
      return true;
    } catch (error) {
      console.error('Import database error:', error);
      return false;
    }
  }
}

// Singleton instance
export const dbService = new DatabaseService();
