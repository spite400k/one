import type { DMMActress } from "@/types/dmmActress";

type Section = {
  id: string;
  label: string;
  text: string;
};

function paragraphs(text: string) {
  return text
    .split("。")
    .map((s) => s.trim())
    .filter(Boolean)
    .map((line, i) => (
      <p key={i} className="mb-2 last:mb-0">
        {line}。
      </p>
    ));
}

type Props = {
  actress: DMMActress;
};

/**
 * AI 解説をタブ切替せずすべて SSR 出力する（クローラが全本文を読める）。
 */
export default function ActressAiSections({ actress }: Props) {
  const sections: Section[] = (
    [
      { id: "summary", label: "特徴", text: actress.ai_summary },
      { id: "career", label: "キャリア", text: actress.ai_career },
      { id: "appeal", label: "魅力", text: actress.ai_appeal },
    ] as const
  )
    .map((s) => ({
      id: s.id,
      label: s.label,
      text: (s.text ?? "").trim(),
    }))
    .filter((s) => s.text.length > 0);

  if (sections.length === 0) return null;

  return (
    <section className="elev-1 mb-8 space-y-6 p-6" aria-label="女優解説">
      <h2 className="text-xl font-bold text-neutral-100">女優解説</h2>
      {sections.map((section) => (
        <div key={section.id}>
          <h3 className="mb-2 text-base font-semibold text-site-accent">
            {actress.name}の{section.label}
          </h3>
          <div className="leading-relaxed text-neutral-300">
            {paragraphs(section.text)}
          </div>
        </div>
      ))}
    </section>
  );
}
