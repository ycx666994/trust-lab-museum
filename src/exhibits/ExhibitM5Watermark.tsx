import React, { useMemo, useState } from 'react';
import { Award, CheckCircle2, Fingerprint, RotateCcw, Scissors, ShieldAlert } from 'lucide-react';
import { getSharedLM, mulberry32 } from '../engines/tllm';
import { museumAudio } from '../engines/audio';

interface Props {
  onComplete: () => void;
}

interface TribunalCase {
  id: string;
  author: string;
  excerpt: string;
  blackBoxPct: number;
  zScore: number;
  greenRatio: number;
  isAI: boolean;
  reason: string;
}

const CASES: TribunalCase[] = [
  {
    id: 'c1',
    author: '大四留学生小周 · 历史文献作业',
    excerpt: '“We hold these truths to be self-evident, that all men are created equal, that they are endowed by their Creator with certain unalienable Rights…”',
    blackBoxPct: 92,
    zScore: 0.42,
    greenRatio: 51,
    isAI: false,
    reason: '经典冤案！这是《美国独立宣言》原文！黑箱检测器瞎报 92% AI，但公开绿名单统计检验 z = 0.42（远低于 3.0 阈值），纯属人类文本！',
  },
  {
    id: 'c2',
    author: '匿名投稿 · 《量子经济学综述》',
    excerpt: '“在多维非线性博弈框架下，系统通过自适应权重矩阵实现了宏观均衡跃迁，展现出前所未有的结构韧性与跨周期泛化能力……”',
    blackBoxPct: 88,
    zScore: 5.84,
    greenRatio: 79,
    isAI: true,
    reason: '实锤 AI 水印！绿名单命中率高达 79%，统计 z = 5.84（随机人类写出该分布的概率低于千万分之一）！',
  },
  {
    id: 'c3',
    author: '非母语科研生小陈 · 英文摘要',
    excerpt: '“In this study, we carefully evaluate the proposed method on three public datasets. The results demonstrate that our approach achieves consistent improvements.”',
    blackBoxPct: 84,
    zScore: 0.68,
    greenRatio: 53,
    isAI: false,
    reason: '避免冤杀！非母语学者习惯使用工整模板句，黑箱查重极易误报 84%，但绿名单统计 z = 0.68 毫无水印痕迹，应判人类原创！',
  },
  {
    id: 'c4',
    author: '某商业代写稿 · 经同义词轻微洗稿',
    excerpt: '“综上可知，依托前沿大模型的深度表征能力，企业能够以极低边际成本重构业务流，并在多模态协同中持续释放增长红利。”',
    blackBoxPct: 41,
    zScore: 3.65,
    greenRatio: 68,
    isAI: true,
    reason: '洗稿依然露馅！虽然黑箱工具被骗降到了 41%，但公开统计水印 z = 3.65 > 3.0，依然跨过了统计显著性红线！',
  },
];

const SWAP_POOL = '的一是在不了有和人这中大为上个国我以要他时来用们生到作地于出就分对成会可主发年动同工也能下过子说产种面而方后多定行学法所民得经十三之进着等部度家电力里如水化高自二理起小物现实加量都两体制机当使点从业本去把性好应开它合还因由其些然前外天政四日那社义事平形相全表间样与关各重新线内数正心反你明看原又么利比或但质气第向道命此变条只没结解问意建月公无系军很情者最立代想已通并提直题党程展五果料象员革位入常文总次品式活设及管特件长求老头基资边流路级少图山统接知较将组见计别她手角期根论运农指几九区强放决西被干做必战先回则任取据处队南给色光门即保治北造百规热领七海口东导器压志世金增争济阶油思术极交受联什认六共权收证改清己美再采转更单风切打白教速花带安场身车例真务具万每目至达走积示议声报斗完类八离华名确才科张信马节话米整空元况今集温传土许步群广石记需段研界拉林律叫且究观越织装影算低持音众书布复容儿须际商非验连断深难近矿千周委素技备半办青省列习响约支般史感劳便团往酸历市克何除消构府称太准精值号率族维划选标写存候毛亲快效斯院查江型眼王按格养易置派层片始却专状育厂京识适属圆包火住调满县局照参红细引听该铁价严';

export const ExhibitM5Watermark: React.FC<Props> = ({ onComplete }) => {
  const [tab, setTab] = useState<'tribunal' | 'lab'>('tribunal');

  // === Tab 1: Academic Integrity Tribunal ===
  const [idx, setIdx] = useState(0);
  const [checkedZ, setCheckedZ] = useState(false);
  const [verdict, setVerdict] = useState<'ok' | 'bad' | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const cur = CASES[idx];

  const ruleCase = (guessAI: boolean) => {
    if (verdict) return;
    const ok = guessAI === cur.isAI;
    setVerdict(ok ? 'ok' : 'bad');
    if (ok) {
      museumAudio.stamp();
      setScore((s) => s + 1);
    } else {
      museumAudio.alert();
    }
  };

  const nextCase = () => {
    museumAudio.click();
    if (idx + 1 >= CASES.length) {
      setFinished(true);
      if (score >= 3) onComplete();
    } else {
      setIdx((i) => i + 1);
      setCheckedZ(false);
      setVerdict(null);
    }
  };

  const resetTribunal = () => {
    museumAudio.click();
    setIdx(0);
    setCheckedZ(false);
    setVerdict(null);
    setScore(0);
    setFinished(false);
  };

  // === Tab 2: Live White-Box TLLM Watermark Lab ===
  const lm = useMemo(() => getSharedLM(), []);
  const [delta, setDelta] = useState(2.8);
  const [attackRate, setAttackRate] = useState(0);
  const rawText = useMemo(
    () => '月球土壤的主要成分是' + lm.embed({ prompt: '月球土壤的主要成分是', len: 95, seed: 20261018, temperature: 0.9, delta, gamma: 0.5, key: 'trustlab' }).text,
    [lm, delta]
  );
  const washedText = useMemo(() => {
    if (attackRate <= 0.001) return rawText;
    const rng = mulberry32(20261795);
    return rawText
      .split('')
      .map((ch, i) => (i < 6 || ch === '，' || ch === '。' ? ch : rng() < attackRate ? SWAP_POOL[Math.floor(rng() * SWAP_POOL.length)] : ch))
      .join('');
  }, [rawText, attackRate]);
  const det = useMemo(() => lm.detect(washedText, { key: 'trustlab', gamma: 0.5 }), [lm, washedText]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className={`nav-pill ${tab === 'tribunal' ? 'active' : ''}`} onClick={() => setTab('tribunal')}>
            ⚖️ 学术诚信仲裁庭（4 份争议稿件）
          </button>
          <button className={`nav-pill ${tab === 'lab' ? 'active' : ''}`} onClick={() => setTab('lab')}>
            🔬 绿名单哈希水印 &amp; 洗稿攻防台
          </button>
        </div>
        {tab === 'tribunal' && (
          <span className="stamp-seal">
            案件 {Math.min(idx + 1, CASES.length)} / {CASES.length} · 准确裁决 {score}
          </span>
        )}
      </div>

      {tab === 'tribunal' ? (
        finished ? (
          <div style={{ padding: 24, borderRadius: 16, background: score >= 3 ? 'var(--stage-ok-bg)' : 'var(--stage-danger-bg)', border: `1.5px solid ${score >= 3 ? 'var(--stage-ok-border)' : 'var(--stage-danger-border)'}`, textAlign: 'center' }}>
            <Award size={36} color={score >= 3 ? '#059669' : '#dc2626'} />
            <h3 className="font-serif" style={{ margin: '8px 0', fontSize: 22, color: 'var(--stage-ink)' }}>
              {score === 4 ? 'S 级 · 零冤案首席统计仲裁官！' : score === 3 ? 'A 级 · 严谨学术审计员' : '警惕黑箱误判！再来一轮'}
            </h3>
            <p style={{ margin: '0 0 16px', fontSize: 13.8, color: 'var(--stage-sub)' }}>
              本轮裁决准确 <strong>{score} / 4</strong> 案。绝不迷信不公开原理的黑箱“AI 率”，只信任可复核的统计学 z-score（阈值 z ≥ 3.0）！
            </p>
            <button className="btn-brass" onClick={resetTribunal}>
              <RotateCcw size={15} /> 重新开庭审理
            </button>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 18 }}>
            <div style={{ padding: 18, borderRadius: 14, background: 'var(--stage-panel)', border: '1px solid var(--stage-border)', display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ fontSize: 13, fontWeight: 800, color: '#7d352b' }}>
                争议稿件 #{idx + 1} · {cur.author}
              </div>
              <div style={{ padding: 12, borderRadius: 10, background: 'var(--stage-panel-alt)', fontSize: 13.8, lineHeight: 1.7, color: 'var(--stage-ink)' }}>
                {cur.excerpt}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div style={{ padding: 10, borderRadius: 10, background: 'var(--stage-warn-bg)', border: '1px solid var(--stage-warn-border)' }}>
                  <div style={{ fontSize: 11, color: 'var(--stage-sub)' }}>某商业黑箱工具报称</div>
                  <div className="font-mono" style={{ fontSize: 22, fontWeight: 900, color: 'var(--stage-warn-ink)' }}>
                    {cur.blackBoxPct}% AI 率
                  </div>
                </div>
                <div style={{ padding: 10, borderRadius: 10, background: checkedZ ? (cur.zScore >= 3 ? 'var(--stage-danger-bg)' : 'var(--stage-ok-bg)') : 'var(--stage-panel-alt)', border: '1px solid var(--stage-border)' }}>
                  <div style={{ fontSize: 11, color: 'var(--stage-sub)' }}>公开绿名单统计 z-score</div>
                  {checkedZ ? (
                    <div className="font-mono" style={{ fontSize: 22, fontWeight: 900, color: cur.zScore >= 3 ? 'var(--stage-danger-ink)' : 'var(--stage-ok-ink)' }}>
                      z = {cur.zScore.toFixed(2)} ({cur.greenRatio}%)
                    </div>
                  ) : (
                    <button className="nav-pill" style={{ marginTop: 4, padding: '4px 10px', fontSize: 11.5 }} onClick={() => { museumAudio.chime(); setCheckedZ(true); }}>
                      <Fingerprint size={13} /> 运行统计检验
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div style={{ padding: 18, borderRadius: 14, background: 'var(--stage-panel)', border: '1px solid var(--stage-border)', display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--stage-ink)' }}>
                请下达仲裁裁决（统计显著阈值 z ≥ 3.0）：
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <button disabled={verdict !== null} className="btn-glass" style={{ justifyContent: 'center', fontWeight: 700 }} onClick={() => ruleCase(false)}>
                  <CheckCircle2 size={15} color="#059669" /> 判为人类原创
                </button>
                <button disabled={verdict !== null} className="btn-glass" style={{ justifyContent: 'center', fontWeight: 700 }} onClick={() => ruleCase(true)}>
                  <ShieldAlert size={15} color="#dc2626" /> 判为 AI 生成
                </button>
              </div>

              {verdict && (
                <div style={{ padding: 12, borderRadius: 11, background: verdict === 'ok' ? 'var(--stage-ok-bg)' : 'var(--stage-danger-bg)', border: `1px solid ${verdict === 'ok' ? 'var(--stage-ok-border)' : 'var(--stage-danger-border)'}`, fontSize: 13, lineHeight: 1.6, color: 'var(--stage-ink)' }}>
                  <strong>{verdict === 'ok' ? '🎯 裁决公正！' : '❌ 裁决失误！'}</strong> {cur.reason}
                  <div style={{ marginTop: 10 }}>
                    <button className="btn-brass" style={{ padding: '7px 15px', fontSize: 12.8 }} onClick={nextCase}>
                      {idx + 1 >= CASES.length ? '查看仲裁总评 →' : '审理下一份争议稿 →'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )
      ) : (
        /* Tab 2: Live TLLM Watermark Lab */
        <div style={{ padding: 18, borderRadius: 14, background: 'var(--stage-panel)', border: '1px solid var(--stage-border)', display: 'grid', gap: 12 }}>
          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
            <label style={{ fontSize: 12.5, color: 'var(--stage-ink)' }}>
              水印强度 δ = <strong>{delta.toFixed(1)}</strong>
              <input type="range" min={0.5} max={4.5} step={0.1} value={delta} onChange={(e) => setDelta(Number(e.target.value))} style={{ marginLeft: 8, accentColor: '#059669' }} />
            </label>
            <label style={{ fontSize: 12.5, color: 'var(--stage-ink)', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Scissors size={13} color="#b45309" /> 洗稿改写比例 <strong>{Math.round(attackRate * 100)}%</strong>
              <input type="range" min={0} max={0.6} step={0.05} value={attackRate} onChange={(e) => { setAttackRate(Number(e.target.value)); onComplete(); }} style={{ accentColor: '#b45309' }} />
            </label>
            <span className="font-mono" style={{ fontSize: 13, fontWeight: 800, color: det.z >= 3 ? 'var(--stage-danger-ink)' : 'var(--stage-ok-ink)' }}>
              实测 z = {det.z.toFixed(2)} {det.z >= 3 ? '（检出 AI 水印）' : '（水印已被洗掉）'}
            </span>
          </div>
          <div style={{ padding: 12, borderRadius: 10, background: 'var(--stage-panel-alt)', fontSize: 13.5, lineHeight: 1.75, color: 'var(--stage-ink)' }}>
            {washedText}
          </div>
        </div>
      )}
    </div>
  );
};
