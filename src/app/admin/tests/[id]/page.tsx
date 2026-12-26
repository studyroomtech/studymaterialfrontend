'use client';

// Admin test editor route: `/admin/tests/{id}`. `TestEditor` owns the admin
// guard, the loading and error states, and the link back to the dashboard.

import { useParams } from 'next/navigation';

import TestEditor from '@/components/TestEditor/TestEditor';

function AdminTestPage() {
  const params = useParams();
  const testId = typeof params?.id === 'string' ? params.id : '';

  return <TestEditor testId={testId} />;
}

export default AdminTestPage;
