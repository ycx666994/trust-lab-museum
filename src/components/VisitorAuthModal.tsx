import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Crown, LogIn, Sparkles, UserPlus, X } from 'lucide-react';
import {
  AVATAR_OPTIONS,
  AvatarBadge,
  VisitorAccount,
  computeVisitorPerks,
  loadAccounts,
  registerOrSwitchAccount,
  selectAccountById,
} from '../data/visitorProfile';
import { museumAudio } from '../engines/audio';

interface VisitorAuthModalProps {
  currentVisitor: VisitorAccount | null;
  promptReason?: string | null;
  onSelectVisitor: (acc: VisitorAccount) => void;
  onClose: () => void;
}

export const VisitorAuthModal: React.FC<VisitorAuthModalProps> = ({
  currentVisitor,
  promptReason,
  onSelectVisitor,
  onClose,
}) => {
  const [accounts, setAccounts] = useState<VisitorAccount[]>(() => loadAccounts());
  const [mode, setMode] = useState<'register' | 'login'>(accounts.length > 0 ? 'login' : 'register');
  const [nickname, setNickname] = useState<string>('');
  const [avatar, setAvatar] = useState<AvatarBadge>(currentVisitor?.avatar ?? '🔍');
  const [error, setError] = useState<string | null>(null);

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = nickname.trim();
    if (trimmed.length < 2) {
      museumAudio.alert();
      setError('昵称请至少输入 2 个字符（如：明镜、鉴伪小明）。');
      return;
    }
    museumAudio.stamp();
    const acc = registerOrSwitchAccount(trimmed, avatar);
    setAccounts(loadAccounts());
    onSelectVisitor(acc);
    onClose();
  };

  const handleSwitch = (id: string) => {
    museumAudio.chime();
    const found = selectAccountById(id);
    if (found) {
      onSelectVisitor(found);
      onClose();
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 120,
        background: 'rgba(16, 12, 9, 0.72)',
        backdropFilter: 'blur(8px)',
        display: 'grid',
        placeItems: 'center',
        padding: 20,
      }}
      onClick={onClose}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label="访客入场昵称牌登记"
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: 460,
          borderRadius: 16,
          background: 'linear-gradient(180deg, #251a14 0%, #18110d 100%)',
          border: '1px solid rgba(242, 213, 126, 0.5)',
          boxShadow: '0 24px 64px rgba(0,0,0,0.65)',
          color: '#fff8ee',
          overflow: 'hidden',
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: '18px 22px',
            borderBottom: '1px solid rgba(242, 213, 126, 0.22)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div>
            <div className="font-mono" style={{ fontSize: 10.5, color: '#f2d57e', letterSpacing: '0.16em' }}>
              VISITOR IDENTITY · 访客名牌登记
            </div>
            <h3 className="font-serif" style={{ margin: '4px 0 0', fontSize: 20, fontWeight: 900 }}>
              创建昵称或切换访客身份
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭访客登记弹窗"
            style={{
              width: 32,
              height: 32,
              borderRadius: '50%',
              background: 'rgba(255,255,255,0.08)',
              border: '1px solid rgba(255,255,255,0.18)',
              color: '#fff8ee',
              display: 'grid',
              placeItems: 'center',
              cursor: 'pointer',
            }}
          >
            <X size={16} />
          </button>
        </div>

        {/* Mode Tabs */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
          <button
            type="button"
            onClick={() => {
              museumAudio.click();
              setMode('register');
              setError(null);
            }}
            style={{
              padding: '11px 12px',
              background: mode === 'register' ? 'rgba(242,213,126,0.14)' : 'transparent',
              border: 'none',
              borderBottom: `2px solid ${mode === 'register' ? '#f2d57e' : 'transparent'}`,
              color: mode === 'register' ? '#fde68a' : 'rgba(255,248,238,0.6)',
              fontSize: 13.2,
              fontWeight: 800,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
            }}
          >
            <UserPlus size={14} /> 新建昵称注册
          </button>
          <button
            type="button"
            onClick={() => {
              museumAudio.click();
              setMode('login');
              setError(null);
            }}
            style={{
              padding: '11px 12px',
              background: mode === 'login' ? 'rgba(242,213,126,0.14)' : 'transparent',
              border: 'none',
              borderBottom: `2px solid ${mode === 'login' ? '#f2d57e' : 'transparent'}`,
              color: mode === 'login' ? '#fde68a' : 'rgba(255,248,238,0.6)',
              fontSize: 13.2,
              fontWeight: 800,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
            }}
          >
            <LogIn size={14} /> 已有昵称登录 ({accounts.length})
          </button>
        </div>

        <div style={{ padding: '20px 22px' }}>
          {promptReason && (
            <div
              style={{
                marginBottom: 14,
                padding: '9px 12px',
                borderRadius: 8,
                background: 'rgba(242, 213, 126, 0.14)',
                border: '1px solid rgba(242, 213, 126, 0.45)',
                color: '#fde68a',
                fontSize: 12.4,
                lineHeight: 1.55,
                fontWeight: 700,
              }}
            >
              {promptReason}
            </div>
          )}
          {mode === 'register' ? (
            <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: 15 }}>
              <div style={{ fontSize: 12.6, color: 'rgba(245,232,212,0.75)', lineHeight: 1.6 }}>
                无需密码与手机号，仅需创建专属昵称。入馆后将全程展示在页面固定名牌，并用于**殿试排行榜、状元卷轴与剧本杀档案**。
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 12, color: '#fde68a', fontWeight: 700, marginBottom: 6 }}>
                  选择你的馆内印章徽章
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                  {AVATAR_OPTIONS.map((opt) => {
                    const active = avatar === opt.icon;
                    return (
                      <button
                        key={opt.icon}
                        type="button"
                        onClick={() => {
                          museumAudio.click();
                          setAvatar(opt.icon);
                        }}
                        style={{
                          padding: '8px 6px',
                          borderRadius: 8,
                          background: active ? 'rgba(125, 53, 43, 0.72)' : 'rgba(255,255,255,0.05)',
                          border: `1px solid ${active ? '#f2d57e' : 'rgba(255,255,255,0.14)'}`,
                          color: '#fff8ee',
                          fontSize: 12.5,
                          fontWeight: 700,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: 5,
                        }}
                      >
                        <span>{opt.icon}</span> {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 12, color: '#fde68a', fontWeight: 700, marginBottom: 6 }}>
                  输入你的专属昵称（2–12 字）
                </label>
                <input
                  value={nickname}
                  onChange={(e) => {
                    setNickname(e.target.value);
                    setError(null);
                  }}
                  maxLength={14}
                  autoFocus
                  placeholder="例如：清风鉴伪官 / 小明 / RedTeam01"
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    padding: '11px 14px',
                    borderRadius: 9,
                    background: 'rgba(255,255,255,0.07)',
                    border: '1px solid rgba(242,213,126,0.45)',
                    color: '#fff8ee',
                    fontSize: 14.5,
                    fontWeight: 700,
                  }}
                />
              </div>

              {error && <div style={{ fontSize: 12.2, color: '#fca5a5' }}>{error}</div>}

              <button type="submit" className="btn-brass" style={{ padding: '11px 18px', fontSize: 14.5 }}>
                <Sparkles size={15} /> 注册并佩戴名牌入馆
              </button>
            </form>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {accounts.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '24px 10px', color: 'rgba(245,232,212,0.68)', fontSize: 13 }}>
                  本机还没有注册过的昵称，请先点击「新建昵称注册」创建一个吧！
                </div>
              ) : (
                accounts.map((acc) => {
                  const isCurr = currentVisitor?.id === acc.id;
                  const perks = computeVisitorPerks(acc.nickname);
                  return (
                    <button
                      key={acc.id}
                      type="button"
                      onClick={() => handleSwitch(acc.id)}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '11px 14px',
                        borderRadius: 10,
                        background: isCurr ? 'rgba(125,53,43,0.55)' : 'rgba(255,255,255,0.05)',
                        border: `1px solid ${isCurr ? '#f2d57e' : 'rgba(255,255,255,0.14)'}`,
                        color: '#fff8ee',
                        cursor: 'pointer',
                        textAlign: 'left',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <span style={{ fontSize: 20 }}>{acc.avatar}</span>
                        <div>
                          <div style={{ fontWeight: 800, fontSize: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
                            {acc.nickname}
                            {perks.titleLabel && (
                              <span
                                style={{
                                  fontSize: 11,
                                  padding: '1px 7px',
                                  borderRadius: 999,
                                  background: 'rgba(242,213,126,0.2)',
                                  border: '1px solid rgba(242,213,126,0.5)',
                                  color: '#fde68a',
                                }}
                              >
                                {perks.titleLabel}
                              </span>
                            )}
                          </div>
                          <div style={{ fontSize: 11.2, color: 'rgba(245,232,212,0.6)', marginTop: 2 }}>
                            登记于 {acc.createdAt}
                            {perks.bestScore > 0 ? ` · 殿试最高 ${perks.bestScore} 分` : ' · 尚未参加殿试'}
                          </div>
                        </div>
                      </div>
                      {isCurr ? (
                        <span style={{ fontSize: 11.5, color: '#6ee7b7', display: 'inline-flex', alignItems: 'center', gap: 4, fontWeight: 700 }}>
                          <Check size={14} /> 当前登录
                        </span>
                      ) : (
                        <span style={{ fontSize: 11.5, color: '#fde68a', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          <Crown size={13} /> 切换登录
                        </span>
                      )}
                    </button>
                  );
                })
              )}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};
