export const dynamic = 'force-dynamic';

import { IpmrTabs } from '@/components/reports/IpmrTabs';

export default async function IpmrProjectLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  return (
    <div>
      <div className="container mx-auto max-w-7xl px-4 pt-4">
        <IpmrTabs projectId={projectId} />
      </div>
      {children}
    </div>
  );
}