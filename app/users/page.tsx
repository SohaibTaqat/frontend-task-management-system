'use client';

import { ProtectedRoute } from '@/components/layout/protected-route';
import { UserList } from '@/components/users/user-list';

export default function UsersPage() {
  return (
    <ProtectedRoute adminOnly>
      <UserList />
    </ProtectedRoute>
  );
}
