import Image from "next/image";
import type { DMMActress } from "@/types/dmmActress";
import {
  resolveActressPortraitUrl,
} from "@/lib/actress/resolveActressImageUrl";
import { buildActressProfileH1 } from "@/lib/seo/buildActressProfileH1";

type Props = {
  actress: DMMActress;
  workCount: number;
};

function StatPill({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-site-border bg-white/5 px-3 py-2 text-center">
      <p className="text-[10px] text-site-muted">{label}</p>
      <p className="text-sm font-semibold text-site-fg">{value}</p>
    </div>
  );
}

export default function ActressDetailHero({ actress, workCount }: Props) {
  const img = resolveActressPortraitUrl(
    actress.actress_id,
    actress.imageURL?.large || actress.imageURL?.small,
  );
  const stats: { label: string; value: string }[] = [];

  if (actress.height) stats.push({ label: "身長", value: `${actress.height}cm` });
  if (actress.prefectures) stats.push({ label: "出身", value: actress.prefectures });
  if (workCount > 0) stats.push({ label: "出演", value: `${workCount}本` });
  if (actress.blood_type) stats.push({ label: "血液型", value: actress.blood_type });

  return (
    <section className="relative mb-10 overflow-hidden rounded-2xl md:rounded-3xl">
      <div className="absolute inset-0 overflow-hidden" aria-hidden>
        <Image
          src={img}
          alt=""
          fill
          unoptimized
          referrerPolicy="no-referrer"
          sizes="100vw"
          className="scale-110 object-cover opacity-30 blur-2xl"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-site-bg via-site-bg/80 to-site-bg/50" />
      </div>

      <div className="relative z-10 flex flex-col items-center gap-6 p-6 md:flex-row md:items-end md:p-10">
        <div className="relative h-56 w-40 shrink-0 overflow-hidden rounded-2xl ring-2 ring-site-primary/30 shadow-2xl md:h-72 md:w-52">
          <Image
            src={img}
            alt={actress.name}
            fill
            unoptimized
            referrerPolicy="no-referrer"
            sizes="(max-width: 768px) 160px, 208px"
            className="object-cover"
            priority
          />
        </div>

        <div className="min-w-0 flex-1 text-center md:text-left">
          <h1 className="text-3xl font-bold text-neutral-50 md:text-5xl">
            {buildActressProfileH1(actress.name, workCount)}
          </h1>
          {actress.ruby && (
            <p className="mt-1 text-lg text-site-muted">（{actress.ruby}）</p>
          )}

          {stats.length > 0 && (
            <div className="mt-4 flex flex-wrap justify-center gap-2 md:justify-start">
              {stats.map((s) => (
                <StatPill key={s.label} label={s.label} value={s.value} />
              ))}
            </div>
          )}

          <div className="mt-5 flex flex-wrap justify-center gap-3 md:justify-start">
            <a
              href="#works"
              className="rounded-lg bg-site-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-site-primary-hover"
            >
              出演作品を見る
            </a>
            {actress.listURL?.digital && (
              <a
                href={actress.listURL.digital}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg border border-site-border bg-white/5 px-5 py-2.5 text-sm font-semibold text-site-fg transition hover:bg-white/10"
              >
                FANZAで検索
              </a>
            )}
          </div>
        </div>
      </div>

      {(actress.bust || actress.waist || actress.hip || actress.birthday || actress.hobby) && (
        <div className="relative z-10 border-t border-site-border bg-site-bg/60 px-6 py-4 md:px-10">
          <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-3 md:grid-cols-4">
            {actress.bust && (
              <div>
                <dt className="text-site-muted">バスト</dt>
                <dd className="font-medium text-site-fg">{actress.bust}cm</dd>
              </div>
            )}
            {actress.waist && (
              <div>
                <dt className="text-site-muted">ウエスト</dt>
                <dd className="font-medium text-site-fg">{actress.waist}cm</dd>
              </div>
            )}
            {actress.hip && (
              <div>
                <dt className="text-site-muted">ヒップ</dt>
                <dd className="font-medium text-site-fg">{actress.hip}cm</dd>
              </div>
            )}
            {actress.birthday && (
              <div>
                <dt className="text-site-muted">生年月日</dt>
                <dd className="font-medium text-site-fg">{actress.birthday}</dd>
              </div>
            )}
            {actress.hobby && (
              <div className="col-span-2">
                <dt className="text-site-muted">趣味</dt>
                <dd className="font-medium text-site-fg">{actress.hobby}</dd>
              </div>
            )}
          </dl>
        </div>
      )}
    </section>
  );
}
