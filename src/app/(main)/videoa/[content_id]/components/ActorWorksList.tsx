import { WorkCard } from "@/components/WorkCard";
import { supabaseServer as supabase } from "@/lib/supabaseServer";

export async function ActorWorksList({ actressName, excludeId }: { actressName: string; excludeId: string }) {


  const { data: works } = await supabase
    .from("trn_dmm_works")
    .select("content_id, title, image_url, price")
    .contains("actress_names", [actressName])
    .neq("content_id", excludeId)
    .limit(6);

  if (!works || works.length === 0) return null;

  return (
    <section className="mt-10">
      <h2 className="text-lg font-bold mb-4">🎬 {actressName} の他の出演作品</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
        {works.map((w) => (
          <WorkCard
            key={w.content_id}
            contentId={w.content_id}
            title={w.title}
            imageUrl={w.image_url}
            price={w.price}
          />
        ))}
      </div>
    </section>
  );
}
