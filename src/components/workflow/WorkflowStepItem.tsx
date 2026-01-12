import React from 'react';
import { WorkflowStep } from '../../types';
import { useApp } from '../../contexts/AppContext';
import { updateStepStatus } from '../../utils/workflowUtils';
import { PROGRESS_PRESETS } from '../../utils/constants';

interface WorkflowStepItemProps {
  step: WorkflowStep;
  index: number;
  onUpdate: (step: WorkflowStep) => void;
  onDelete: () => void;
  onEdit: () => void;
}

export const WorkflowStepItem: React.FC<WorkflowStepItemProps> = ({
  step,
  index,
  onUpdate,
  onDelete,
  onEdit,
}) => {
  const { contacts } = useApp();

  const getContactName = (id?: string) => {
    if (!id) return '';
    return contacts.find(c => c.id === id)?.name || '';
  };

  const getStatusBadgeClass = () => {
    switch (step.status) {
      case 'completed':
        return 'bg-green-500/20 text-green-400';
      case 'in-progress':
        return 'bg-blue-500/20 text-blue-400';
      case 'overdue':
        return 'bg-red-500/20 text-red-400';
      default:
        return 'bg-slate-700/50 text-slate-500';
    }
  };

  const getStatusLabel = () => {
    switch (step.status) {
      case 'completed':
        return '완료';
      case 'in-progress':
        return '진행중';
      case 'overdue':
        return '지연';
      default:
        return '대기';
    }
  };

  const getProgressColor = () => {
    if (step.progress < 25) return 'bg-red-500';
    if (step.progress < 75) return 'bg-amber-500';
    return 'bg-green-500';
  };

  const handleProgressChange = (newProgress: number) => {
    onUpdate(updateStepStatus(step, newProgress));
  };

  return (
    <div className={`flex items-start gap-3 p-3.5 rounded-xl border transition-all ${
      step.status === 'completed' ? 'border-green-500/50 bg-green-500/5' :
      step.status === 'in-progress' ? 'border-blue-500/50 bg-blue-500/5' :
      step.status === 'overdue' ? 'border-red-500/50 bg-red-500/5' :
      'border-slate-700 bg-slate-900'
    }`}>
      <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold flex-shrink-0 mt-0.5 ${
        step.status === 'completed' ? 'bg-green-500 text-white' :
        step.status === 'in-progress' ? 'bg-blue-500 text-white' :
        'bg-slate-700 text-slate-400'
      }`}>
        {index + 1}
      </div>

      <div className="flex-1 min-w-0">
        {/* Step Header */}
        <div className="flex items-center gap-2 mb-1.5">
          <h5 className="text-sm font-semibold text-slate-200 flex-1">{step.name}</h5>
          <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${getStatusBadgeClass()}`}>
            {getStatusLabel()}
          </span>
        </div>

        {step.description && (
          <p className="text-xs text-slate-500 mb-2">{step.description}</p>
        )}

        {/* Step Meta */}
        <div className="flex flex-wrap gap-3 text-[10px] text-slate-500 mb-2">
          <span className="flex items-center gap-1">
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {step.duration}{step.durationUnit === 'hours' ? '시간' : '일'}
          </span>
          {step.assignee && (
            <span className="flex items-center gap-1">
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              {getContactName(step.assignee)}
            </span>
          )}
          {step.dueDate && (
            <span className="flex items-center gap-1">
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              {new Date(step.dueDate).toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' })}
            </span>
          )}
        </div>

        {/* Progress Section */}
        <div className="bg-slate-800 rounded-lg p-2.5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-slate-400 font-medium">진행률</span>
            <span className="text-sm font-bold text-blue-400">{step.progress}%</span>
          </div>
          <div className="h-2 bg-slate-700 rounded-full overflow-hidden mb-2">
            <div
              className={`h-full ${getProgressColor()} rounded-full transition-all`}
              style={{ width: `${step.progress}%` }}
            />
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {PROGRESS_PRESETS.map(preset => (
              <button
                key={preset}
                type="button"
                onClick={() => handleProgressChange(preset)}
                className={`px-2 py-1 text-xs border rounded transition-all ${
                  step.progress === preset
                    ? 'border-blue-500 bg-blue-500 text-white'
                    : 'border-slate-700 text-slate-500 hover:border-blue-500 hover:text-blue-400'
                }`}
              >
                {preset}%
              </button>
            ))}
            <input
              type="number"
              min="0"
              max="100"
              value={step.progress}
              onChange={e => handleProgressChange(Math.min(100, Math.max(0, parseInt(e.target.value) || 0)))}
              className="w-14 px-2 py-1 text-xs bg-slate-700 border border-slate-700 rounded text-center text-slate-200 focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-1 flex-shrink-0 mt-2">
        <button
          type="button"
          onClick={onEdit}
          className="w-7 h-7 flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-700 hover:text-slate-200 transition-colors"
          title="편집"
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
        </button>
        <button
          type="button"
          onClick={onDelete}
          className="w-7 h-7 flex items-center justify-center rounded-lg text-slate-500 hover:bg-red-500/20 hover:text-red-400 transition-colors"
          title="삭제"
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>
    </div>
  );
};
