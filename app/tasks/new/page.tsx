'use client';

import { ProtectedRoute } from '@/components/layout/protected-route';
import { TaskForm } from '@/components/tasks/task-form';

export default function NewTaskPage() {
  return (
    <ProtectedRoute>
      <TaskForm mode="create" />
    </ProtectedRoute>
  );
}
