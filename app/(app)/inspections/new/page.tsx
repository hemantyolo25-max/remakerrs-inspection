import { supabaseServer } from "@/lib/supabase/server";
import InspectionForm from "@/components/InspectionForm";

export const dynamic = "force-dynamic";

export default async function NewInspection() {
  const sb = await supabaseServer();
  const { data: outlets } = await sb.from("outlets").select("id,name").eq("active", true).order("name");
  const { data: items } = await sb.from("inventory_items").select("id,name").eq("active", true).order("sort");
  return <InspectionForm outlets={outlets ?? []} items={items ?? []} />;
}
