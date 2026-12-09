import { Workspace } from '@/components/Workspace';
import { guideBySlug } from '@/lib/catalog';
export default async function Page({ searchParams }: { searchParams: Promise<{guide?: string}> }) {
  const slug = (await searchParams).guide;
  return <Workspace guide={typeof slug === 'string' ? guideBySlug(slug)?.slug : undefined}/>;
}
