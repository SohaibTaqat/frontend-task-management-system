'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Task, TaskFormData } from '@/types';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';

interface TaskFormProps {
  task?: Task;
  mode: 'create' | 'edit';
}

export function TaskForm({ task, mode }: TaskFormProps) {
  const [title, setTitle] = useState(task?.title || '');
  const [description, setDescription] = useState(task?.description || '');
  const [status, setStatus] = useState<TaskFormData['status']>(task?.status || 'pending');
  const [dueDate, setDueDate] = useState(task?.due_date || '');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    const data: TaskFormData = {
      title,
      status,
      description: description || undefined,
      due_date: dueDate || undefined,
    };

    try {
      if (mode === 'create') {
        await api.createTask(data);
        toast.success('Task created successfully');
      } else if (task) {
        await api.updateTask(task.id, data);
        toast.success('Task updated successfully');
      }
      router.push('/tasks');
    } catch (error: unknown) {
      const err = error as { message?: string; errors?: Record<string, string[]> };
      if (err.errors) {
        const firstError = Object.values(err.errors)[0]?.[0];
        toast.error(firstError || err.message || 'Operation failed');
      } else {
        toast.error(err.message || 'Operation failed');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleStatusChange = async (newStatus: TaskFormData['status']) => {
    setStatus(newStatus);

    // If editing, also update on the server immediately
    if (mode === 'edit' && task) {
      try {
        await api.updateTaskStatus(task.id, newStatus);
        toast.success('Status updated');
      } catch (error: unknown) {
        const err = error as { message?: string };
        toast.error(err.message || 'Failed to update status');
        setStatus(task.status); // Revert on error
      }
    }
  };

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>{mode === 'create' ? 'Create New Task' : 'Edit Task'}</CardTitle>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Title *</Label>
            <Input
              id="title"
              type="text"
              placeholder="Enter task title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              maxLength={255}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <textarea
              id="description"
              className="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              placeholder="Enter task description (optional)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="status">Status *</Label>
              <Select value={status} onValueChange={handleStatusChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="due_date">Due Date</Label>
              <Input
                id="due_date"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
              />
            </div>
          </div>
        </CardContent>
        <CardFooter className="flex gap-4">
          <Button type="submit" disabled={isLoading}>
            {isLoading
              ? mode === 'create'
                ? 'Creating...'
                : 'Saving...'
              : mode === 'create'
              ? 'Create Task'
              : 'Save Changes'}
          </Button>
          <Button type="button" variant="outline" onClick={() => router.push('/tasks')}>
            Cancel
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
