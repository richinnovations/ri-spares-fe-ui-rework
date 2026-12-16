/**
 * Admin Portal Root Page
 * 
 * Redirects to the dashboard page.
 */

'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminRootPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/admin/dashboard');
  }, [router]);

  return (
    <div style={{ 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center', 
      minHeight: '50vh' 
    }}>
      <p>Redirecting to dashboard...</p>
    </div>
  );
}
