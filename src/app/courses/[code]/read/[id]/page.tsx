import { MaterialReader } from "@/components/features/courses/material-reader";

export default async function Page({
  params,
}: {
  params: Promise<{ code: string; id: string }>;
}) {
  const { code, id } = await params;
  return <MaterialReader materialId={id} courseCode={decodeURIComponent(code)} />;
}
