import type { ActressPickupItem } from "@/lib/actress/enrichActressesWithLatestWorks";
import HorizontalScrollRow from "@/components/common/HorizontalScrollRow";
import ActressPickupCard from "./ActressPickupCard";

type Props = {
  title: string;
  emoji?: string;
  actresses: ActressPickupItem[];
};

export default function ActressShelf({ title, emoji, actresses }: Props) {
  if (actresses.length === 0) return null;

  return (
    <section aria-label={title} className="mb-8 min-w-0">
      <h2 className="mb-3 text-base font-bold md:text-lg">
        {emoji && <span className="mr-1.5">{emoji}</span>}
        {title}
      </h2>

      <HorizontalScrollRow ariaLabel={title}>
        {actresses.map((actress) => (
          <ActressPickupCard key={actress.actress_id} actress={actress} />
        ))}
      </HorizontalScrollRow>
    </section>
  );
}
