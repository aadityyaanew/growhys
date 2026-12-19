import { getCurrentAdmin } from '@/lib/auth';
import AdminShell from '@/components/admin/AdminShell';

export default async function AdminLayout({ children }) {
  const user = await getCurrentAdmin();
  if (!user) {
    return <>{children}</>;
  }
  return <AdminShell user={user}>{children}</AdminShell>;
}
