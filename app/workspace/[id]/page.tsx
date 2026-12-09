import { ProjectDetail } from '@/components/ProjectDetail';
export default async function Page({ params, searchParams }: { params: Promise<{id:string}>; searchParams: Promise<{guide?:string;view?:string}> }) {
  const {id}=await params, q=await searchParams;
  return <ProjectDetail key={id} id={id} initialGuide={q.guide} log={q.view==='experiments'}/>;
}
