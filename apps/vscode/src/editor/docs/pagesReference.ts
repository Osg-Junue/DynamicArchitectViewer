import { COLOR_NAMES, ICON_NAMES } from '../../model/types';
import { html } from '../../runtime/dom';
import { HOLD_MS, SPEEDS } from '../../runtime/player';
import { MIN_PACKET_MS, PHASE_GAP_MS } from '../../scene';
import {
  attributeMatrix,
  type DocPage,
  diagnosticsTable,
  h2,
  key,
  note,
  p,
  table,
  timingBar,
} from './elements';
import { GRAMMAR_EBNF } from './snippets';

export const REFERENCE_PAGES: readonly DocPage[] = [
  {
    id: 'playback',
    group: 'reference',
    title: ['再生と操作', 'Playback & controls'],
    lead: [
      'ビュアーの再生の仕組みと、操作と書き出しの一覧です。',
      'How playback is timed, every viewer control, and the export formats.',
    ],
    render(ctx) {
      const { t } = ctx;
      return [
        h2(t('時間配分（1倍速）', 'Timing at 1x')),
        timingBar(t),
        p(
          t(
            `1フェーズの長さはパケットが画面上で動く距離で決まります(最短 ${MIN_PACKET_MS / 1000} 秒)。パケットが着いてから ${PHASE_GAP_MS / 1000} 秒おいて次のフェーズが始まり、最後のフェーズの後は ${HOLD_MS / 1000} 秒保持します。速度は ${SPEEDS[0]}x〜${SPEEDS[SPEEDS.length - 1]}x に変更できます。`,
            `A phase lasts at least ${MIN_PACKET_MS / 1000}s, and longer the further its packets travel on screen. The next phase starts ${PHASE_GAP_MS / 1000}s after they arrive, and a ${HOLD_MS / 1000}s hold follows the last one. Speed ranges from ${SPEEDS[0]}x to ${SPEEDS[SPEEDS.length - 1]}x.`,
          ),
        ),
        h2(t('操作', 'Controls')),
        table(
          [t('操作', 'Control'), t('動作', 'Action')],
          [
            [
              t('再生（▶）', 'Play (▶)'),
              t('現在のステップを繰り返し再生します。', 'Repeats the current step.'),
            ],
            [
              t('再生の横のメニュー（▾）', 'Menu beside Play (▾)'),
              t(
                '「このステップを再生」または「すべてのステップを再生」（全ステップを順に再生して先頭へ戻る）を選びます。',
                'Offers “Play this step” and “Play all steps” (plays every step in order and loops back to the first).',
              ),
            ],
            [
              t('一時停止', 'Pause'),
              t(
                '再生中に再生ボタンを押すと、その位置で止まります。もう一度押すと続きから再生します。',
                'Pressing Play while running freezes playback in place. Pressing it again continues from there.',
              ),
            ],
            [
              t('停止（■）', 'Stop (■)'),
              t(
                '動きを止め、そのステップの状態と使う線をまとめて表示します。ステップを移動しても止まったままで、もう一度押すか再生すると動きが戻ります。止まっている間にノードをクリックすると、そのフェーズのパケットと吹き出しを線の途中に止めて表示します。',
                'Stops all motion and shows the step’s state and every rail it uses. It stays stopped across steps; press it again, or play, to bring the motion back. While stopped, clicking a node parks that phase’s packet and callout on its rail.',
              ),
            ],
            [
              t('再生速度', 'Playback speed'),
              t(
                `再生の速さを ${SPEEDS[0]}x〜${SPEEDS[SPEEDS.length - 1]}x から選びます。`,
                `Sets playback speed from ${SPEEDS[0]}x to ${SPEEDS[SPEEDS.length - 1]}x.`,
              ),
            ],
            [
              t('ステップ選択 / 目盛り / ‹ ›', 'Step menu / ruler / ‹ ›'),
              t(
                '任意のステップや前後のステップへ移動します。',
                'Jumps to any step, or moves to the previous or next step.',
              ),
            ],
            [
              t('ノードをクリック', 'Click a node'),
              t(
                'そのノードが送信元のフェーズ（なければ送信先のフェーズ）を繰り返します。再度クリックで次のフェーズへ。',
                'Repeats a phase the node sends from (or receives in, if it sends none). Click again for the next one.',
              ),
            ],
            [
              t('ノードをダブルクリック', 'Double-click a node'),
              t('ソースの該当箇所へ移動します。', 'Reveals its source.'),
            ],
            [
              t('拡大 / 縮小（+ / −）', 'Zoom in / out (+ / −)'),
              t('表示倍率を段階的に変更します。', 'Steps the zoom level in or out.'),
            ],
            [t('ホイール / ドラッグ', 'Wheel / drag'), t('ズーム / 移動', 'Zoom / pan')],
            [t('フィット', 'Fit'), t('図全体を表示します。', 'Shows the whole diagram.')],
            [
              t('追従', 'Follow'),
              t(
                '再生中のパケットへカメラを追従させます。',
                'Keeps the camera on the running packets.',
              ),
            ],
            [
              t('ミニマップ', 'Minimap'),
              t(
                'ゾーンのある図で全体の縮小図を表示・非表示にします。クリックでその位置へ移動します。',
                'Shows or hides the overview map on diagrams with zones. Click it to pan there.',
              ),
            ],
            [
              t('接続ラベルを表示', 'Show edge labels'),
              t(
                '概観やステップ上で接続のラベルを表示・非表示にします。',
                'Shows or hides representative edge labels on the overview and steps.',
              ),
            ],
          ],
        ),
        h2(t('書き出し', 'Export')),
        p(
          t(
            'ツールバーの「書き出す」で、図をファイルに保存します。ステップを表示している間は、すべてのステップか、そのステップだけかを選べます（HTML には常にすべてのステップが入ります）。プレビューで「接続ラベルを表示」がオンのとき、単一 HTML と静止画 SVG には接続ラベルが引き継がれます（アニメーション SVG には含まれません）。構文エラーがある間は書き出せません。',
            'The Export button in the toolbar saves the diagram as a file. While a step is shown, the menu offers every step or only that step (an HTML file always holds every step). When "Show edge labels" is on in the preview, Standalone HTML and Still SVG exports carry edge labels (Animated SVG does not). Nothing is exported while the text has a syntax error.',
          ),
        ),
        table(
          [t('形式', 'Format'), t('内容', 'What it is')],
          [
            [
              t('単一 HTML', 'Standalone HTML'),
              t(
                '操作できる 1 ファイルです。オフラインで動き、元の `.dav` を取り出せます。',
                'One interactive file. It works offline, and the `.dav` source can be extracted from it again.',
              ),
            ],
            [
              t('アニメーション SVG', 'Animated SVG'),
              t(
                'カメラが流れを追いながら、繰り返し再生します。スクリプトを使わないので、GitHub や GitLab の README に画像としてそのまま載せられます。',
                'Plays in a loop with the camera following the flow. It runs no script, so GitHub and GitLab show it as an image in a README.',
              ),
            ],
            [
              t('アニメーション SVG（全体固定）', 'Animated SVG, whole diagram'),
              t('図全体を映したまま再生します。', 'Plays with the whole diagram in view.'),
            ],
            [
              t('静止画 SVG', 'Still SVG'),
              t(
                '全体図、または選んだステップを 1 枚の画像にします。',
                'One picture of the overview, or of the chosen step.',
              ),
            ],
          ],
        ),
        h2(t('キーボード', 'Keyboard')),
        table(
          [t('キー', 'Key'), t('動作', 'Action')],
          [
            [
              key('←'),
              t('前のステップ（先頭では Overview）', 'Previous step (Overview from the first)'),
            ],
            [key('→'), t('次のステップ', 'Next step')],
            [key('Space'), t('現在のステップを再生 / 一時停止', 'Play or pause the current step')],
            [key('Home'), 'Overview'],
          ],
        ),
        note(
          t(
            'OSの「視差効果を減らす」設定が有効な場合、アニメーションは常にオフになります。',
            'When the OS requests reduced motion, animation is always off.',
          ),
        ),
      ];
    },
  },
  {
    id: 'attributes',
    group: 'reference',
    title: ['属性一覧', 'Attribute matrix'],
    lead: [
      '各要素で使える属性と値の型です。',
      'Which attributes each element accepts, and their value types.',
    ],
    render(ctx) {
      const { t } = ctx;
      return [
        attributeMatrix(ctx),
        h2(t('矢印', 'Arrows')),
        table(
          [t('矢印', 'Arrow'), t('線', 'Line'), t('向き', 'Direction'), 'animate'],
          [
            [
              '`-->`',
              t('実線', 'Solid'),
              t('片方向', 'One way'),
              t('使用可（片道）', 'Yes (one way)'),
            ],
            [
              '`..>`',
              t('破線', 'Dashed'),
              t('片方向', 'One way'),
              t('使用可（片道）', 'Yes (one way)'),
            ],
            [
              '`<->`',
              t('実線', 'Solid'),
              t('双方向', 'Both'),
              t('使用可（往復）', 'Yes (round trip)'),
            ],
            [
              '`<.>`',
              t('破線', 'Dashed'),
              t('双方向', 'Both'),
              t('使用可（往復）', 'Yes (round trip)'),
            ],
            [
              '`<--`',
              t('実線', 'Solid'),
              t('2 つ目から 1 つ目へ（応答）', 'Second to first (a response)'),
              t('使用可（応答）', 'Yes (a response)'),
            ],
            [
              '`<..`',
              t('破線', 'Dashed'),
              t('2 つ目から 1 つ目へ（応答）', 'Second to first (a response)'),
              t('使用可（応答）', 'Yes (a response)'),
            ],
          ],
        ),
        h2(t('使える値', 'Allowed values')),
        p(
          t(
            `色: ${COLOR_NAMES.map((c) => `\`${c}\``).join(' ')}`,
            `Colors: ${COLOR_NAMES.map((c) => `\`${c}\``).join(' ')}`,
          ),
        ),
        p(
          t(
            `アイコン: ${ICON_NAMES.map((c) => `\`${c}\``).join(' ')}`,
            `Icons: ${ICON_NAMES.map((c) => `\`${c}\``).join(' ')}`,
          ),
        ),
      ];
    },
  },
  {
    id: 'grammar',
    group: 'reference',
    title: ['文法 (EBNF)', 'Grammar (EBNF)'],
    lead: [
      '`.dav` v2 の構文です。属性の値は、構文解析の後に診断で検証します。',
      'The syntax of `.dav` v2. Attribute values are checked after parsing, by diagnostics.',
    ],
    render: () => [html('pre', { class: 'doc-pre' }, GRAMMAR_EBNF)],
  },
  {
    id: 'diagnostics',
    group: 'reference',
    title: ['診断メッセージ', 'Diagnostics'],
    lead: [
      'エディタが報告するすべての診断です。例とメッセージは実際のパーサの出力です。',
      'Every diagnostic the editor reports. Examples and messages come from the real parser.',
    ],
    render: (ctx) => [diagnosticsTable(ctx)],
  },
];
