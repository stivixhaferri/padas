import { EntryList } from "@/components/dashboard/entry-list";

export default async function Page({ params }: { params: Promise<{ type: string }> }) {
  const { type } = await params;
  return <EntryList key={type} type={type} />;
}
