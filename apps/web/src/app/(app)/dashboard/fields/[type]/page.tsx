import { FieldBuilder } from "@/components/dashboard/field-builder";

export default async function Page({ params }: { params: Promise<{ type: string }> }) {
  const { type } = await params;
  return <FieldBuilder key={type} type={type} />;
}
