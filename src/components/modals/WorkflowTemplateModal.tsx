import React, { useState, useEffect } from 'react';
import { useApp } from '../../contexts/AppContext';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { Textarea } from '../common/Textarea';
import { Modal } from '../common/Modal';
import { WorkflowTemplate, WorkflowStep } from '../../types';

export const WorkflowTemplateModal: React.FC = () => {
  const {
    activeModal,
    closeModal,
    addWorkflowTemplate,
    updateWorkflowTemplate,
    deleteWorkflowTemplate,
    workflowTemplates
  } = useApp();
  const isOpen = activeModal === 'workflow-template';

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    steps: [] as Omit<WorkflowStep, 'id' | 'status' | 'progress'>[],
  });
  const [existingTemplates, setExistingTemplates] = useState<WorkflowTemplate[]>([]);
  const [newStepName, setNewStepName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setExistingTemplates(workflowTemplates);
      setFormData({ name: '', description: '', steps: [] });
      setNewStepName('');
      setEditingId(null);
    }
  }, [isOpen, workflowTemplates]);

  const handleAddStep = () => {
    if (newStepName.trim()) {
      setFormData({
        ...formData,
        steps: [...formData.steps, { name: newStepName, description: '', duration: 1, durationUnit: 'days' }],
      });
      setNewStepName('');
    }
  };

  const handleRemoveStep = (index: number) => {
    setFormData({
      ...formData,
      steps: formData.steps.filter((_, i) => i !== index),
    });
  };

  const handleSubmit = () => {
    if (!formData.name.trim() || formData.steps.length === 0) return;

    const template: WorkflowTemplate = {
      id: `workflow-template-${Date.now()}`,
      name: formData.name,
      description: formData.description,
      icon: 'fa-project-diagram',
      color: '#8b5cf6',
      steps: formData.steps,
    };

    if (editingId) {
      const updated = { ...template, id: editingId };
      updateWorkflowTemplate(updated);
    } else {
      addWorkflowTemplate(template);
    }
    setFormData({ name: '', description: '', steps: [] });
    setEditingId(null);
  };

  const handleDelete = (templateId: string) => {
    if (window.confirm('정말 이 워크플로우 템플릿을 삭제하시겠습니까?')) {
      deleteWorkflowTemplate(templateId);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={closeModal} title="워크플로우 템플릿 관리">
      <div className="space-y-4">
        {/* Add Form */}
        <div className="p-4 bg-slate-700/50 rounded-lg space-y-3">
          <h3 className="text-sm font-medium text-slate-300">새 템플릿 추가</h3>
          <Input
            label="템플릿명"
            value={formData.name}
            onChange={e => setFormData({ ...formData, name: e.target.value })}
            placeholder="예: 회의 준비, 프로젝트 시작 등"
          />
          <Textarea
            label="설명"
            value={formData.description}
            onChange={e => setFormData({ ...formData, description: e.target.value })}
            placeholder="템플릿에 대한 설명"
            rows={2}
          />

          {/* Steps */}
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-2">단계 추가</label>
            <div className="flex gap-2 mb-2">
              <Input
                value={newStepName}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewStepName(e.target.value)}
                placeholder="단계명 입력"
                onKeyDown={e => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddStep();
                  }
                }}
              />
              <Button onClick={handleAddStep} size="sm">
                추가
              </Button>
            </div>
            {formData.steps.length > 0 && (
              <div className="space-y-2">
                {formData.steps.map((step, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-2 p-2 bg-slate-600/50 rounded-lg"
                  >
                    <span className="text-slate-400 text-sm font-medium">{index + 1}.</span>
                    <span className="flex-1 text-slate-200 text-sm">{step.name}</span>
                    <button
                      onClick={() => handleRemoveStep(index)}
                      className="p-1 text-slate-400 hover:text-red-400 transition-colors"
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

          <Button
            onClick={handleSubmit}
            size="sm"
            className="w-full"
            disabled={!formData.name.trim() || formData.steps.length === 0}
          >
            {editingId ? '템플릿 수정' : '템플릿 저장'}
          </Button>
        </div>

        {/* Template List */}
        <div className="space-y-2 max-h-96 overflow-y-auto">
          <h3 className="text-sm font-medium text-slate-300">
            저장된 템플릿 ({existingTemplates.length})
          </h3>
          {existingTemplates.length === 0 ? (
            <div className="text-center py-8 text-slate-500">
              저장된 템플릿이 없습니다
            </div>
          ) : (
            existingTemplates.map(template => (
              <div
                key={template.id}
                className="p-3 bg-slate-700/30 rounded-lg hover:bg-slate-700/50 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="font-medium text-slate-200">{template.name}</div>
                    {template.description && (
                      <div className="text-sm text-slate-400 mt-1">{template.description}</div>
                    )}
                    <div className="text-xs text-slate-500 mt-2">
                      {template.steps.length}개 단계
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => {
                        setFormData({
                          name: template.name,
                          description: template.description || '',
                          steps: template.steps.map(s => ({
                            name: s.name,
                            description: s.description || '',
                            duration: s.duration ?? 1,
                            durationUnit: s.durationUnit ?? 'days',
                            assignee: s.assignee || undefined,
                          })),
                        });
                        setEditingId(template.id);
                      }}
                      className="p-1.5 text-slate-400 hover:text-blue-400 hover:bg-slate-600/50 rounded transition-colors"
                      title="편집"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5h2m-2 14h2m7-7H4" />
                      </svg>
                    </button>
                    <button
                      onClick={() => handleDelete(template.id)}
                      className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-slate-600/50 rounded transition-colors"
                      title="삭제"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </Modal>
  );
};
