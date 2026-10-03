import { getProjectById } from '@/app/actions/projects';
import { getHSDBook } from '@/app/actions/project-hsd';
import { ProjectHSDBook } from '@/components/settings/ProjectHSDBook';
import { Button } from '@/components/ui/button';
import { ChevronLeft, BookOpen } from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function ProjectHSDBookPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [project, hsdBook] = await Promise.all([
    getProjectById(id),
    getHSDBook(id),
  ]);
  if (!project) notFound();

  return (
    <div className="container mx-auto py-6 px-4 space-y-6 max-w-7xl">
      <div className="flex items-start justify-between flex-wrap gap-2">
        <div>
          <Link
            href={`/settings/projects/${project.id}`}
            className="text-xs text-muted-foreground hover:text-foreground inline-flex items-center gap-1 mb-2"
          >
            <ChevronLeft className="h-3 w-3" /> Kembali ke {project.name}
          </Link>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <BookOpen className="h-6 w-6" /> HSD Book
          </h1>
          <p className="text-sm text-muted-foreground">
            Override harga HSD untuk proyek <strong>{project.code}</strong> — {project.name}
          </p>
        </div>
        <Link href={`/calculator?project=${project.id}`}>
          <Button variant="outline">Buka di Calculator</Button>
        </Link>
      </div>

      <ProjectHSDBook
        projectId={project.id}
        projectCode={project.code}
        initialData={(hsdBook as any) || []}
      />
    </div>
  );
}