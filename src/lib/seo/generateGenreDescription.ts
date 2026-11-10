export function generateGenreDescription(params: {
  genreName: string;
  categoryLabel: string;
  tendencies?: string[];
  targetUsers?: string;
}) {
  const {
    genreName,
    categoryLabel,
    tendencies = [],
    targetUsers = "幅広いユーザー",
  } = params;

  return `
「${genreName}」ジャンルは、${categoryLabel}作品の中でも特に人気の高いカテゴリのひとつです。
本ジャンルでは、${genreName}ならではの魅力を重視した作品が多く配信されており、
初めての方からコアなファンまで${targetUsers}に支持されています。

${tendencies.length > 0
  ? `主な特徴としては、${tendencies.join("、")}といった要素が挙げられます。`
  : `作品ごとに異なる演出やシチュエーションが楽しめる点も魅力です。`}

また、「${genreName}」ジャンルでは、
ストーリー性のある作品からシンプルにジャンル特化した内容まで幅広く揃っており、
その日の気分や好みに合わせて作品を選ぶことができます。

本ページでは、「${genreName}」ジャンルに該当する
人気作品や注目の${categoryLabel}を一覧で紹介しています。
気になる作品を見つけて、ぜひチェックしてみてください。
`;
}
