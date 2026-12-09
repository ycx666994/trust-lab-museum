import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, Flame, KeyRound, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { GUIDE_PROFILES, GuideSelection, speakGuideLine, stopGuideSpeech } from '../data/guidesData';
import { museumAudio } from '../engines/audio';

interface PrologueViewProps {
  selectedGuide: GuideSelection;
  autoVoice: boolean;
  onToggleAutoVoice: () => void;
  onStartGuideRoute: () => void;
  onEnterAtrium: () => void;
  onStartJudgeTour: () => void;
  onBackToGuides: () => void;
}

interface NarrativeBeat {
  act: string;
  title: string;
  body: string;
  guideQuotes: Record<GuideSelection, string>;
  sealStamp: string;
}

const BEATS: NarrativeBeat[] = [
  {
    act: '序章 · 第一幕',
    title: '当“生成答案”接近零成本，“信错一次”的代价便无限放大',
    body: '从给披萨涂胶水的搜索置顶、到律师因引用 6 个假判例遭法庭处罚、再到 2500 万美元深度伪造高管视频诈骗——这些灾难从来不是因为 AI “不够流利”，而是因为人类没有看穿它自信表象背后的数学裂缝。',
    guideQuotes: {
      wu: '“别被我们 AI 流畅的语气骗啦！今天我以‘会犯错的标本’身份带你进馆，亲手戳破这些看似完美的谎言。”',
      ce: '“本馆只看三样硬指标：对照组、期望校准误差 ECE、以及可复核的一手统计阈值。准备好了吗？”',
      pi: '“与其听人干巴巴讲安全规范，不如跟我直接动手把 AI 逼到露馅——这才是最好玩的防骗课！”',
      dang: '“从 1975 年古德哈特定律至今，五十年间模型换了十代，人类轻信机器的剧本却一再重演。”',
      none: '“保持独立与审慎。移动鼠标，以一盏掌中烛光照亮这间沉默的事故档案馆。”',
    },
    sealStamp: 'ARCHIVE 01 · THE COST OF BLIND TRUST',
  },
  {
    act: '序章 · 第二幕',
    title: '十二件“事故证物”的校准印记正在褪色',
    body: '在这座博物馆的四大展翼里，封存着 12 件真实发生过的 AI 失效证物、24 篇顶会奠基文献、一座 3D 指标迷宫，以及两座地下自主科研实验室。每一馆都遵循「看证物 → 探细节 → 玩对抗 → 悟铁律」四步展陈。',
    guideQuotes: {
      wu: '“每盖下一枚展馆印章，全馆的「织识知识星图」就会为你亮起一颗星，慢慢织出你自己的防骗地图！”',
      ce: '“记住：所有互动装置均由浏览器内置白箱引擎离线驱动，零外部 API 黑箱，每一条曲线都经得起你亲自复核。”',
      pi: '“逛完展馆别忘了去左侧的「☁️ 云游戏专区」，3D 迷宫逮捕者和黑心 AI 模拟器正等着你呢！”',
      dang: '“每一件展品背后皆有史可查、有文可考。《文献知见录》与 50 年时间长河将为你补齐完整脉络。”',
      none: '“十二座展馆、两座地下实验室、二十四卷文献，皆静候你的独立检视与验证。”',
    },
    sealStamp: 'ARCHIVE 02 · TWELVE RELICS & TWIN LABS',
  },
  {
    act: '序章 · 终幕',
    title: '接过「可信之钥」，开启见习审计官之旅',
    body: '真正的 AI 素养，不是学会盲从或恐惧，而是从“被动使用者”成长为“清醒的监督者”。现在，推开三维大厅的大门，点亮属于你的 AI 可信审计护照吧。',
    guideQuotes: {
      wu: '“走吧见习审计官！我已经在大厅里为你标好了最适合新手破冰的第一站！”',
      ce: '“审计护照已就绪。让我们从 01 号馆「涌现与海市蜃楼」开始定量核验。”',
      pi: '“钥匙拿好！我敢打赌，你一定忍不住先去 04 号越狱攻防和 3D 迷宫大干一场！”',
      dang: '“请执此钥入馆。观今宜鉴古，愿你带着清醒的尺度走出这座博物馆。”',
      none: '“可信之钥已交予你手。前方即是三维室内全景大厅，祝你静心漫游。”',
    },
    sealStamp: 'KEY GRANTED · PROBATIONARY AUDITOR',
  },
];

/**
 * Interactive Candlelight Prologue Hall (致敬故宫《韩熙载夜宴图》指尖烛光 + 敦煌叙事开场)
 * Mouse cursor acts as a warm museum lantern illuminating faded calibration seals in the dark vault.
 */
export const PrologueView: React.FC<PrologueViewProps> = ({
  selectedGuide,
  autoVoice,
  onToggleAutoVoice,
  onStartGuideRoute,
  onEnterAtrium,
  onStartJudgeTour,
  onBackToGuides,
}) => {
  const [step, setStep] = useState(0);
  const [light, setLight] = useState({ x: 50, y: 46 });
  const [speaking, setSpeaking] = useState(false);

  const beat = BEATS[step];
  const guideProfile = selectedGuide === 'none' ? null : GUIDE_PROFILES[selectedGuide];

  // Automatically narrate each Prologue act when autoVoice is ON (default)
  useEffect(() => {
    stopGuideSpeech();
    if (!autoVoice || !guideProfile) {
      setSpeaking(false);
      return;
    }
    setSpeaking(true);
    speakGuideLine(beat.guideQuotes[selectedGuide], guideProfile, () => setSpeaking(false), `prologue_${step}`);
    return () => {
      stopGuideSpeech();
    };
  }, [step, selectedGuide, autoVoice]);

  const handleToggleNarrate = () => {
    if (!guideProfile) return;
    if (speaking) {
      stopGuideSpeech();
      setSpeaking(false);
      return;
    }
    museumAudio.click();
    setSpeaking(true);
    speakGuideLine(beat.guideQuotes[selectedGuide], guideProfile, () => setSpeaking(false), `prologue_${step}`);
  };

  return (
    <div
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        setLight({
          x: ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100,
          y: ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100,
        });
      }}
      style={{
        minHeight: '100vh',
        position: 'relative',
        overflow: 'hidden',
        background: '#14100d',
        color: '#f5ead8',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '18px 28px 26px',
        boxSizing: 'border-box',
      }}
    >
      {/* Subtle Archival Watermark Pattern revealed by mouse candlelight */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          opacity: 0.22,
          backgroundImage: `url('./art/bg-wing-b.jpg')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          filter: 'sepia(0.55) brightness(0.45)',
        }}
      />

      {/* Mouse-Following Warm Museum Candlelight Beam */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          background: `radial-gradient(circle 340px at ${light.x}% ${light.y}%, rgba(242, 198, 108, 0.24) 0%, rgba(125, 53, 43, 0.12) 38%, rgba(16, 11, 8, 0.92) 78%)`,
          transition: 'background 0.08s linear',
        }}
      />

      {/* Top Bar */}
      <header
        style={{
          position: 'relative',
          zIndex: 10,
          maxWidth: 1080,
          width: '100%',
          margin: '0 auto',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 10,
        }}
      >
        <button
          onClick={() => {
            museumAudio.click();
            onBackToGuides();
          }}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '7px 14px',
            borderRadius: 999,
            background: 'rgba(255, 245, 230, 0.08)',
            border: '1px solid rgba(242, 213, 126, 0.3)',
            color: '#f5e6d0',
            fontSize: 12.5,
            cursor: 'pointer',
          }}
        >
          <ArrowLeft size={14} /> 返回择伴前厅
        </button>

        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '5px 14px',
            borderRadius: 999,
            background: 'rgba(242, 213, 126, 0.1)',
            border: '1px solid rgba(242, 213, 126, 0.35)',
            color: '#f2d57e',
            fontSize: 11.5,
          }}
        >
          <Flame size={13} /> 移动鼠标，以掌中烛光照亮序厅档案
        </div>

        <button
          onClick={() => {
            museumAudio.click();
            onEnterAtrium();
          }}
          style={{
            padding: '7px 14px',
            borderRadius: 999,
            background: 'transparent',
            border: '1px solid rgba(255, 245, 230, 0.25)',
            color: 'rgba(245, 230, 208, 0.85)',
            fontSize: 12.5,
            cursor: 'pointer',
          }}
        >
          跳过序厅，直接进大厅 →
        </button>
      </header>

      {/* Center Ceremonial Narrative Card */}
      <main
        style={{
          position: 'relative',
          zIndex: 10,
          maxWidth: 780,
          width: '100%',
          margin: 'auto',
          textAlign: 'center',
        }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.35 }}
            style={{
              padding: '34px 36px',
              borderRadius: 22,
              background: 'rgba(26, 19, 15, 0.78)',
              border: '1.5px solid rgba(242, 213, 126, 0.42)',
              backdropFilter: 'blur(12px)',
              boxShadow: '0 28px 64px rgba(0, 0, 0, 0.55)',
            }}
          >
            <div className="font-mono" style={{ fontSize: 11.5, color: '#f2d57e', letterSpacing: '0.2em', marginBottom: 10 }}>
              {beat.act} · {beat.sealStamp}
            </div>

            <h1
              className="font-serif"
              style={{
                margin: '0 0 16px',
                fontSize: 'clamp(22px, 3vw, 31px)',
                lineHeight: 1.4,
                color: '#fff8ee',
              }}
            >
              {beat.title}
            </h1>

            <p
              style={{
                margin: '0 auto 22px',
                maxWidth: 640,
                fontSize: 15,
                lineHeight: 1.85,
                color: 'rgba(245, 232, 212, 0.88)',
              }}
            >
              {beat.body}
            </p>

            {/* Narrator Quote from the User's Chosen Guide */}
            <div
              style={{
                margin: '0 auto 26px',
                maxWidth: 600,
                padding: '13px 18px',
                borderRadius: 14,
                background: 'rgba(125, 53, 43, 0.24)',
                borderLeft: `3.5px solid ${guideProfile ? guideProfile.color : '#d4a853'}`,
                textAlign: 'left',
                fontSize: 13.8,
                lineHeight: 1.7,
                color: '#fde8c8',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 6 }}>
                <div style={{ fontSize: 11.5, fontWeight: 800, color: '#f2d57e' }}>
                  {guideProfile ? `${guideProfile.name} · ${guideProfile.title.split(' · ')[0]}` : '守馆人手记'}
                </div>
                {guideProfile && (
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <button
                      onClick={handleToggleNarrate}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 5,
                        padding: '3px 10px',
                        borderRadius: 999,
                        background: speaking ? guideProfile.color : 'rgba(255, 248, 238, 0.12)',
                        border: '1px solid rgba(242, 213, 126, 0.45)',
                        color: '#fff8ee',
                        fontSize: 11,
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      {speaking ? <VolumeX size={12} /> : <Volume2 size={12} />}
                      {speaking ? '正在播报 · 停止' : '重听旁白'}
                    </button>
                    <button
                      onClick={() => {
                        museumAudio.click();
                        onToggleAutoVoice();
                      }}
                      style={{
                        padding: '3px 9px',
                        borderRadius: 999,
                        background: 'rgba(255, 248, 238, 0.08)',
                        border: '1px solid rgba(242, 213, 126, 0.3)',
                        color: '#fde68a',
                        fontSize: 10.5,
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      {autoVoice ? '自动语音：开' : '自动语音：关'}
                    </button>
                  </div>
                )}
              </div>
              {beat.guideQuotes[selectedGuide]}
            </div>

            {/* Step Controls */}
            <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
              {step < BEATS.length - 1 ? (
                <button
                  className="btn-brass"
                  style={{ padding: '12px 28px', fontSize: 15 }}
                  onClick={() => {
                    museumAudio.chime();
                    setStep((s) => s + 1);
                  }}
                >
                  继续翻阅序卷 ({step + 1} / {BEATS.length}) <ArrowRight size={16} />
                </button>
              ) : (
                <>
                  <button
                    className="btn-brass"
                    style={{ padding: '12px 26px', fontSize: 15 }}
                    onClick={() => {
                      museumAudio.stamp();
                      if (guideProfile && selectedGuide !== 'none') {
                        onStartGuideRoute();
                      } else {
                        onEnterAtrium();
                      }
                    }}
                  >
                    <KeyRound size={16} />{' '}
                    {guideProfile
                      ? `携「${guideProfile.name}」步入三维博物馆大厅`
                      : '接过可信之钥 · 步入三维博物馆大厅'}{' '}
                    <ArrowRight size={16} />
                  </button>
                  <button
                    onClick={() => {
                      museumAudio.chime();
                      onStartJudgeTour();
                    }}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 7,
                      padding: '12px 20px',
                      borderRadius: 999,
                      background: 'rgba(255, 248, 238, 0.12)',
                      border: '1px solid rgba(242, 213, 126, 0.55)',
                      color: '#fde68a',
                      fontSize: 14,
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    <Sparkles size={15} /> 评委 3 分钟精华速览
                  </button>
                </>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Bottom Progress Dots */}
      <footer style={{ position: 'relative', zIndex: 10, display: 'flex', justifyContent: 'center', gap: 10 }}>
        {BEATS.map((_, idx) => (
          <button
            key={idx}
            onClick={() => {
              museumAudio.click();
              setStep(idx);
            }}
            aria-label={`序厅第 ${idx + 1} 幕`}
            style={{
              width: idx === step ? 28 : 9,
              height: 9,
              borderRadius: 999,
              border: 'none',
              background: idx === step ? '#f2d57e' : 'rgba(242, 213, 126, 0.3)',
              cursor: 'pointer',
              transition: 'all 0.25s ease',
            }}
          />
        ))}
      </footer>
    </div>
  );
};
