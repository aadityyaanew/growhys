import { getCurrentPortalUser } from '@/lib/portal/auth';
import PortalShell from '@/components/portal/PortalShell';

export default async function InternalPortalLayout({ children }) {
  const user = await getCurrentPortalUser();
  if (!user) return <>{children}</>;
  return <PortalShell user={user}>{children}</PortalShell>;
}
