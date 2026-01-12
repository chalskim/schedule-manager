import { WorkflowStep, Event } from '../types';

export const calculateStepProgress = (step: WorkflowStep): number => {
  return step.progress;
};

export const calculateEventProgress = (event: Event): number => {
  if (!event.workflowSteps || event.workflowSteps.length === 0) return 0;

  const totalProgress = event.workflowSteps.reduce((sum, step) => sum + step.progress, 0);
  return Math.round(totalProgress / event.workflowSteps.length);
};

export const getStepStatus = (step: WorkflowStep): WorkflowStep['status'] => {
  if (step.progress === 100) return 'completed';
  if (step.progress > 0) return 'in-progress';

  if (step.dueDate) {
    const dueDate = new Date(step.dueDate);
    const today = new Date();
    if (dueDate < today) return 'overdue';
  }

  return 'pending';
};

export const getWorkflowStats = (steps: WorkflowStep[]) => {
  const completed = steps.filter(s => s.status === 'completed').length;
  const inProgress = steps.filter(s => s.status === 'in-progress').length;
  const pending = steps.filter(s => s.status === 'pending' || s.status === 'overdue').length;
  const totalProgress = steps.length > 0
    ? Math.round(steps.reduce((sum, s) => sum + s.progress, 0) / steps.length)
    : 0;

  return { completed, inProgress, pending, totalProgress };
};

export const updateStepStatus = (step: WorkflowStep, progress: number): WorkflowStep => {
  const updated = { ...step, progress };
  updated.status = getStepStatus(updated);
  return updated;
};
