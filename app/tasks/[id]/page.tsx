'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Task } from '@/types';
import { api } from '@/lib/api';
import { useAuth } from '@/contexts/auth-context';
import { ProtectedRoute } from '@/components/layout/protected-route';
import { TaskForm } from '@/components/tasks/task-form';
import { toast } from 'sonner';

export default function EditTaskPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const [task, setTask] = useState<Task | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (params.id) {
      fetchTask(Number(params.id));
    }
  }, [params.id]);

  const fetchTask = async (id: number) => {
    try {
      const response = await api.getTask(id);
      setTask(response.data);

      // Check if user can modify this task
      if (user && user.role !== 'admin' && response.data.user_id !== user.id) {
        toast.error('You do not have permission to edit this task');
        router.push('/tasks');
      }
    } catch (error: unknown) {
      const err = error as { message?: string };
      toast.error(err.message || 'Failed to fetch task');
      router.push('/tasks');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <ProtectedRoute>
        <div className="flex items-center justify-center py-12">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-gray-900" />
        </div>
      </ProtectedRoute>
    );
  }

  if (!task) {
    return null;
  }

  return (
    <ProtectedRoute>
      <TaskForm task={task} mode="edit" />
    </ProtectedRoute>
  );
}
