import { redirect } from 'next/navigation';

export default function DashboardRoot() {
  // Redirect the root /dashboard directly to the main workspace
  redirect('/dashboard/posters');
}
