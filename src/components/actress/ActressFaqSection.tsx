import type { ActressFaqItem } from "@/lib/actress/buildActressFaq";

type Props = {
  faq: ActressFaqItem[];
  actressName: string;
};

export default function ActressFaqSection({ faq, actressName }: Props) {
  if (faq.length === 0) return null;

  return (
    <section id="faq" className="elev-1 space-y-4 p-6">
      <h2 className="text-xl font-bold text-neutral-100">
        {actressName}についてよくある質問
      </h2>
      <div className="space-y-3">
        {faq.map((item) => (
          <details
            key={item.question}
            className="group rounded-xl border border-white/10 bg-neutral-900/50 px-4 py-3 open:bg-neutral-900/80"
          >
            <summary className="cursor-pointer list-none font-medium text-neutral-100 marker:content-none [&::-webkit-details-marker]:hidden">
              <span className="text-site-accent">Q.</span> {item.question}
            </summary>
            <p className="mt-3 border-t border-white/10 pt-3 text-sm leading-relaxed text-neutral-300">
              <span className="font-medium text-neutral-400">A.</span> {item.answer}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
