import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parse } from '../../dsl';
import { computeFlowLayout, flowLines } from '../../layout/flow2d';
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

  it('turns no more than where they are judged straight, and crosses no more lines', () => {
    const iot = parse(
      readFileSync(resolve(__dirname, 'fixtures/08-iot-edge-cloud.dav'), 'utf8'),
    ).document;
    const lines = flowLines(iot)
      .filter((l) => l.kind === 'flow')
      .map((l) => [l.from, l.to] as const);
    const drawn = (round: number) =>
      measureRoutedRails(iot, computeFlowLayout(iot, { round }), lines);
    const [round, straight] = [drawn(1), drawn(0)];
    expect(round.railBends).toBeLessThanOrEqual(straight.railBends);
    expect(round.crossings).toBeLessThanOrEqual(straight.crossings);
  });

  it('finds the same picture with every kept cost worked out again', () => {
    expect(computeFlowLayout(document, {}, undefined, { verifyCaches: true })).toEqual(
      computeFlowLayout(document),
    );
  });
});
