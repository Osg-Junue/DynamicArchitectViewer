import { describe, expect, it } from 'vitest';
import { parse } from '../../dsl';
import { computeFlowLayout, type FlowLayoutStats, flowLines } from '../../layout/flow2d';
import { measureRoutedRails } from '../layoutRouter';
// The layout compares pictures on their drawn lines, as it does in the product.
import '../registerLayoutEvaluator';

/**
 * Lines back (responses, and lines that close a loop) are drawn round the boxes of the work, and
 * the layout judges them that way (`Engine.roundabout`).
 */
describe('the layout of lines that lead back', () => {
  // A delivery pipeline whose results go back to the developers: four responses over several stages.
  const cicd = `
title "CI/CD: 結果は開発者に返る"
group dev "開発" [color: teal] {
  node engineer "開発者" [icon: user, sub: "チーム"]
  node git "リポジトリ" [icon: file, sub: "GitHub"]
}
group ci "CI" [color: purple] {
  node runner "ランナー" [icon: runtime, sub: "GitHub Actions"]
  node unit "単体テスト" [icon: function, sub: "Vitest"]
  node build "ビルド" [icon: logic, sub: "Docker"]
  node scan "脆弱性検査" [icon: search, sub: "Trivy"]
}
group stg "検証環境" [color: blue] {
  node registry "レジストリ" [icon: storage, sub: "ECR"]
  node stgk "検証クラスタ" [icon: container, sub: "EKS"]
  node e2e "E2E テスト" [icon: browser, sub: "Playwright"]
}
group prod "本番環境" [color: green] {
  node argo "GitOps" [icon: runtime, sub: "Argo CD"]
  node prodk "本番クラスタ" [icon: container, sub: "EKS"]
  node metrics "メトリクス" [icon: monitor, sub: "Prometheus"]
  node alert "アラート" [icon: chat, sub: "Slack"]
}
step "変更を出す" {
  animate engineer --> git : "push"
  animate git --> runner : "Webhook"
  animate runner --> unit : "ジョブ"
  animate runner --> build : "ジョブ" [parallel: true]
  animate git <-- unit : "テストの結果"
}
step "検証する" {
  animate build --> scan : "イメージ"
  animate git <-- scan : "検査の結果"
  animate build --> registry : "push"
  animate registry --> stgk : "デプロイ"
  animate stgk --> e2e : "テスト対象"
}
step "本番に出す" {
  animate e2e --> argo : "合格"
  animate argo <-> registry : "イメージを取得"
  animate argo --> prodk : "同期"
}
step "結果を返す" {
  animate metrics <-> prodk : "スクレイプ"
  animate metrics --> alert : "エラー率の上昇"
  animate engineer <-- alert : "呼び出し"
}
`;
  const { document } = parse(cicd);
  const flow = flowLines(document)
    .filter((l) => l.kind === 'flow')
    .map((l) => [l.from, l.to] as const);

  // Without the rule of the arrows (`ahead`): with it, this diagram has the same picture either way.
  it('crosses fewer lines than where they are judged straight', () => {
    const round = measureRoutedRails(document, computeFlowLayout(document, { ahead: 0 }), flow);
    const straight = measureRoutedRails(
      document,
      computeFlowLayout(document, { ahead: 0, round: 0 }),
      flow,
    );
    expect(round.crossings).toBe(0);
    expect(straight.crossings).toBeGreaterThan(0);
  });

  it('is also tried with those lines judged straight, where there are any', () => {
    const tried = (text: string) => {
      const stats: FlowLayoutStats = {};
      computeFlowLayout(parse(text).document, { ahead: 0 }, stats);
      return (stats.judged?.tried ?? []).map((t) => t.what);
    };
    expect(tried(cicd)).toContain('straight');
    expect(tried(cicd.replaceAll(/^.*<--.*$/gm, ''))).not.toContain('straight');
  });

  it('finds the same picture with every kept cost worked out again', () => {
    expect(computeFlowLayout(document, {}, undefined, { verifyCaches: true })).toEqual(
      computeFlowLayout(document),
    );
  });
});
