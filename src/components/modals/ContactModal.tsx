import React, { useState, useEffect } from 'react';
import { useApp } from '../../contexts/AppContext';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { Modal } from '../common/Modal';

export const ContactModal: React.FC = () => {
  const { activeModal, closeModal, addContact, updateContact, deleteContact, contacts, currentUser, refreshData } = useApp();
  const isOpen = activeModal === 'contact';

  const [activeTab, setActiveTab] = useState<'list' | 'add'>('list');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    organization: '',
    group: 'general',
  });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [existingContacts, setExistingContacts] = useState(contacts);

  useEffect(() => {
    if (isOpen) {
      setExistingContacts(contacts);
      setFormData({ name: '', email: '', phone: '', organization: '', group: 'general' });
      setEditingId(null);
      setActiveTab('list');
    }
  }, [isOpen, contacts]);

  const handleSubmit = async () => {
    console.log('handleSubmit called', { formData, currentUser });

    if (!formData.name.trim()) {
      console.log('Name is empty, returning');
      return;
    }

    if (!currentUser) {
      console.log('No current user, returning');
      return;
    }

    const contactData = {
      id: editingId || `contact-${Date.now()}`,
      userId: currentUser.id,
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      organization: formData.organization,
      group: formData.group,
    };

    console.log('Contact data to save:', contactData);

    if (editingId) {
      console.log('Updating existing contact:', editingId);
      updateContact(contactData);
    } else {
      console.log('Adding new contact');
      addContact(contactData);
    }

    // Refresh data from database to get the latest list
    console.log('Refreshing data...');
    await refreshData();
    console.log('Data refreshed');

    setFormData({ name: '', email: '', phone: '', organization: '', group: 'general' });
    setEditingId(null);
    setActiveTab('list');
  };

  const handleEdit = (contact: any) => {
    setEditingId(contact.id);
    setFormData({
      name: contact.name,
      email: contact.email || '',
      phone: contact.phone || '',
      organization: contact.organization || '',
      group: contact.group || 'general',
    });
    setActiveTab('add');
  };

  const handleDelete = async (contactId: string) => {
    if (window.confirm('정말 이 연락처를 삭제하시겠습니까?')) {
      deleteContact(contactId);
      await refreshData();
    }
  };

  const handleAddNew = () => {
    setEditingId(null);
    setFormData({ name: '', email: '', phone: '', organization: '', group: 'general' });
    setActiveTab('add');
  };

  return (
    <Modal isOpen={isOpen} onClose={closeModal} title="연락처 관리">
      <div className="space-y-4">
        {/* Tabs */}
        <div className="flex border-b border-slate-700">
          <button
            onClick={() => setActiveTab('list')}
            className={`flex-1 py-3 text-sm font-medium transition-colors ${
              activeTab === 'list'
                ? 'text-blue-400 border-b-2 border-blue-400'
                : 'text-slate-400 hover:text-slate-300'
            }`}
          >
            연락처 목록 ({existingContacts.length})
          </button>
          <button
            onClick={() => setActiveTab('add')}
            className={`flex-1 py-3 text-sm font-medium transition-colors ${
              activeTab === 'add'
                ? 'text-blue-400 border-b-2 border-blue-400'
                : 'text-slate-400 hover:text-slate-300'
            }`}
          >
            {editingId ? '연락처 수정' : '연락처 추가'}
          </button>
        </div>

        {/* List Tab */}
        {activeTab === 'list' && (
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-medium text-slate-300">저장된 연락처</h3>
              <Button onClick={handleAddNew} size="sm">
                + 새 연락처
              </Button>
            </div>
            {existingContacts.length === 0 ? (
              <div className="text-center py-12 text-slate-500">
                <svg className="w-16 h-16 mx-auto mb-4 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                <p>저장된 연락처가 없습니다</p>
                <p className="text-sm mt-2">새 연락처를 추가해보세요!</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {existingContacts.map(contact => (
                  <div
                    key={contact.id}
                    className="p-4 bg-slate-700/30 rounded-lg hover:bg-slate-700/50 transition-colors"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="font-medium text-slate-200 text-lg">{contact.name}</div>
                        <div className="text-sm text-slate-400 mt-2 space-y-1">
                          {contact.email && <div className="flex items-center gap-2">📧 {contact.email}</div>}
                          {contact.phone && <div className="flex items-center gap-2">📱 {contact.phone}</div>}
                          {(contact.organization || contact.group) && (
                            <div className="flex items-center gap-2">
                              🏢 {contact.organization && <span>{contact.organization}</span>}
                              {contact.group && <span className="text-xs px-2 py-0.5 bg-slate-600 rounded text-slate-300">{contact.group}</span>}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEdit(contact)}
                          className="p-2 text-slate-400 hover:text-blue-400 hover:bg-slate-600/50 rounded-lg transition-colors"
                          title="수정"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </button>
                        <button
                          onClick={() => handleDelete(contact.id)}
                          className="p-2 text-slate-400 hover:text-red-400 hover:bg-slate-600/50 rounded-lg transition-colors"
                          title="삭제"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Add/Edit Tab */}
        {activeTab === 'add' && (
          <div className="space-y-4">
            <div className="p-4 bg-slate-700/50 rounded-lg space-y-4">
              <h3 className="text-sm font-medium text-slate-300">
                {editingId ? '연락처 수정' : '새 연락처 추가'}
              </h3>
              <Input
                label="이름 *"
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                placeholder="이름 입력"
              />
              <Input
                label="이메일"
                type="email"
                value={formData.email}
                onChange={e => setFormData({ ...formData, email: e.target.value })}
                placeholder="example@email.com"
              />
              <Input
                label="전화번호"
                value={formData.phone}
                onChange={e => setFormData({ ...formData, phone: e.target.value })}
                placeholder="010-0000-0000"
              />
              <Input
                label="소속/조직"
                value={formData.organization}
                onChange={e => setFormData({ ...formData, organization: e.target.value })}
                placeholder="회사명, 부서명 등"
              />
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">그룹</label>
                <select
                  value={formData.group}
                  onChange={e => setFormData({ ...formData, group: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-slate-200 focus:border-blue-500 focus:outline-none"
                >
                  <option value="general">일반</option>
                  <option value="team">팀</option>
                  <option value="company">회사</option>
                  <option value="external">외부</option>
                </select>
              </div>
              <div className="flex gap-2">
                <Button onClick={handleSubmit} className="flex-1">
                  {editingId ? '수정 완료' : '추가 완료'}
                </Button>
                <Button
                  onClick={() => {
                    setActiveTab('list');
                    setEditingId(null);
                    setFormData({ name: '', email: '', phone: '', organization: '', group: 'general' });
                  }}
                  variant="secondary"
                >
                  취소
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
};
