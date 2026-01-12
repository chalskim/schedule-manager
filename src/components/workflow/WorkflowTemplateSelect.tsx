import React from 'react';
import { useApp } from '../../contexts/AppContext';

interface WorkflowTemplateSelectProps {
  value: string;
  onChange: (templateId: string) => void;
}

export const WorkflowTemplateSelect: React.FC<WorkflowTemplateSelectProps> = ({ value, onChange }) => {
  const { workflowTemplates } = useApp();

  return (
    <div className="flex gap-2 mb-3">
      <select
        value={value}
        onChange={e => onChange(e.target.value)}
        className="flex-1 px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-sm text-slate-200 outline-none focus:border-blue-500 transition-colors appearance-none cursor-pointer"
      >
        <option value="">템플릿 선택...</option>
        {workflowTemplates.map(template => (
          <option key={template.id} value={template.id}>
            {template.name}
          </option>
        ))}
      </select>
      <button
        type="button"
        onClick={() => {}}
        className="px-3 py-2.5 bg-slate-700 border border-slate-700 rounded-xl text-slate-400 hover:bg-slate-600 hover:text-slate-200 transition-colors"
        title="현재 워크플로우를 템플릿으로 저장"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
        </svg>
      </button>
    </div>
  );
};
