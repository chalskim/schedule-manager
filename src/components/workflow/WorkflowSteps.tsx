import React, { useState } from 'react';
import { WorkflowStep } from '../../types';
import { WorkflowStepItem } from './WorkflowStepItem';
import { useApp } from '../../contexts/AppContext';
import { getWorkflowStats } from '../../utils/workflowUtils';
import { Input, Select, Textarea } from '../common/Input';
import { Modal } from '../common/Modal';

interface WorkflowStepsProps {
  steps: WorkflowStep[];
  onChange: (steps: WorkflowStep[]) => void;
}

export const WorkflowSteps: React.FC<WorkflowStepsProps> = ({ steps, onChange }) => {
  const { contacts } = useApp();

  const { completed, inProgress, pending, totalProgress } = getWorkflowStats(steps);

  const handleUpdateStep = (index: number, updatedStep: WorkflowStep) => {
    const newSteps = [...steps];
    newSteps[index] = updatedStep;
    onChange(newSteps);
  };

  const handleDeleteStep = (index: number) => {
    onChange(steps.filter((_, i) => i !== index));
  };

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [form, setForm] = useState<{
    name: string;
    description?: string;
    duration: number;
    durationUnit: 'hours' | 'days';
    assignee?: string;
    dueDate?: string;
  }>({
    name: '',
    description: '',
    duration: 1,
    durationUnit: 'days',
    assignee: undefined,
    dueDate: undefined,
  });

  const openAddModal = () => {
    setEditingIndex(null);
    setForm({
      name: '',
      description: '',
      duration: 1,
      durationUnit: 'days',
      assignee: undefined,
      dueDate: undefined,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (index: number) => {
    const s = steps[index];
    setEditingIndex(index);
    setForm({
      name: s.name,
      description: s.description,
      duration: s.duration,
      durationUnit: s.durationUnit,
      assignee: s.assignee,
      dueDate: s.dueDate,
    });
    setIsModalOpen(true);
  };

  const closeModal = () => setIsModalOpen(false);

  const saveStep = () => {
    if (!form.name.trim()) return;
    if (editingIndex === null) {
      const newStep: WorkflowStep = {
        id: `step-${Date.now()}`,
        name: form.name,
        description: form.description || '',
        status: 'pending',
        progress: 0,
        duration: form.duration,
        durationUnit: form.durationUnit,
        assignee: form.assignee,
        dueDate: form.dueDate,
      };
      onChange([...steps, newStep]);
    } else {
      const updated: WorkflowStep = {
        ...steps[editingIndex],
        name: form.name,
        description: form.description || '',
        duration: form.duration,
        durationUnit: form.durationUnit,
        assignee: form.assignee,
        dueDate: form.dueDate,
      };
      const newSteps = [...steps];
      newSteps[editingIndex] = updated;
      onChange(newSteps);
    }
    setIsModalOpen(false);
  };

  return (
    <div>
      {/* Workflow Summary */}
      {steps.length > 0 && (
        <div className="bg-gradient-to-br from-blue-500/10 to-purple-500/10 border border-blue-500/30 rounded-xl p-4 mb-4">
          <div className="flex items-center justify-between mb-3">
            <h5 className="text-sm font-semibold flex items-center gap-2 text-slate-200">
              <svg className="w-4 h-4 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              전체 진행률
            </h5>
            <span className="text-2xl font-bold text-blue-400">{totalProgress}%</span>
          </div>
          <div className="h-2.5 bg-slate-900 rounded-full overflow-hidden mb-2">
            <div
              className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full transition-all duration-500"
              style={{ width: `${totalProgress}%` }}
            />
          </div>
          <div className="flex gap-4 text-xs text-slate-500">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-green-500" />
              완료: <strong className="text-slate-300">{completed}</strong>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-blue-500" />
              진행중: <strong className="text-slate-300">{inProgress}</strong>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-slate-500" />
              대기: <strong className="text-slate-300">{pending}</strong>
            </span>
          </div>
        </div>
      )}

      {/* Steps List */}
      <div className="flex flex-col gap-2.5">
        {steps.map((step, index) => (
          <WorkflowStepItem
            key={step.id}
            step={step}
            index={index}
            onUpdate={(updatedStep) => handleUpdateStep(index, updatedStep)}
            onDelete={() => handleDeleteStep(index)}
            onEdit={() => openEditModal(index)}
          />
        ))}
      </div>

      {/* Add Step Button */}
      <button
        type="button"
        onClick={openAddModal}
        className="w-full mt-3 px-4 py-3 border-2 border-dashed border-slate-700 rounded-xl text-slate-500 hover:border-blue-500 hover:text-blue-400 hover:bg-blue-500/5 transition-all flex items-center justify-center gap-2 text-sm"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
        단계 추가
      </button>

      {/* Step Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={closeModal}
        title={editingIndex === null ? '워크플로우 단계 추가' : '워크플로우 단계 수정'}
        size="md"
        footer={
          <>
            <button
              type="button"
              onClick={closeModal}
              className="px-3 py-2 rounded-lg text-slate-400 hover:bg-slate-700 transition-colors"
            >
              취소
            </button>
            <button
              type="button"
              onClick={saveStep}
              className="px-3 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-500 transition-colors"
            >
              저장
            </button>
          </>
        }
      >
        <div className="space-y-3">
          <Input
            label="단계명"
            value={form.name}
            onChange={e => setForm({ ...form, name: e.target.value })}
            placeholder="단계명을 입력하세요"
            required
          />
          <Textarea
            label="설명"
            value={form.description || ''}
            onChange={e => setForm({ ...form, description: e.target.value })}
            placeholder="단계 설명을 입력하세요"
            rows={3}
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="기간"
              type="number"
              value={form.duration}
              onChange={e => setForm({ ...form, duration: Math.max(1, parseInt(e.target.value) || 1) })}
            />
            <Select
              label="단위"
              value={form.durationUnit}
              onChange={e => setForm({ ...form, durationUnit: e.target.value as 'hours' | 'days' })}
              options={[
                { value: 'hours', label: '시간' },
                { value: 'days', label: '일' },
              ]}
            />
          </div>
          <Select
            label="담당자"
            value={form.assignee || ''}
            onChange={e => setForm({ ...form, assignee: e.target.value || undefined })}
            options={[
              { value: '', label: '선택 없음' },
              ...contacts.map(c => ({ value: c.id, label: c.name })),
            ]}
          />
          <Input
            label="마감일"
            type="date"
            value={form.dueDate || ''}
            onChange={e => setForm({ ...form, dueDate: e.target.value || undefined })}
          />
        </div>
      </Modal>
    </div>
  );
};
