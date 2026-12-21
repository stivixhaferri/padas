import { EntryEditor } from "@/components/dashboard/entry-form";

export default async function Page({ params }: { params: Promise<{ type: string; id: string }> }) {
  const { type, id } = await params;
  return <EntryEditor key={id} type={type} id={id} />;
}
