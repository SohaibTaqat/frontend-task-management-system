'use client';

import { ProtectedRoute } from '@/components/layout/protected-route';
import { TaskList } from '@/components/tasks/task-list';

export default function TasksPage() {
  return (
    <ProtectedRoute>
      <TaskList />
    </ProtectedRoute>
  );
}
