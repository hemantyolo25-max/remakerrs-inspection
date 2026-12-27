import { supabaseServer } from "@/lib/supabase/server";
import InspectionForm from "@/components/InspectionForm";
import { todayIN } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function NewInspection({ searchParams }: { searchParams: Promise<{ outlet?: string }> }) {
  const { outlet } = await searchParams;
  const sb = await supabaseServer();
  const [{ data: outlets }, { data: items }] = await Promise.all([
    sb.from("outlets").select("*").eq("active", true).order("name"),
    sb.from("inventory_items").select("id,name").eq("active", true).order("sort"),
  ]);
  const list = (outlets ?? []).map((o: any) => ({ id: o.id, name: o.name, address: o.address ?? null }));
  return <InspectionForm outlets={list} items={items ?? []} today={todayIN()} initialOutlet={list.some((o) => o.id === outlet) ? outlet! : ""} />;
}
