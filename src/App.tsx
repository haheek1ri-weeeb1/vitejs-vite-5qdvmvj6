import { useState, useEffect, useMemo, useRef } from 'react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, onAuthStateChanged } from 'firebase/auth';
import { 
  getFirestore, collection, doc, setDoc, updateDoc, onSnapshot, deleteDoc, writeBatch, addDoc, getDoc
} from 'firebase/firestore';
import { 
  Trophy, Coins, TrendingUp, ListOrdered, Flame, AlertCircle, Clock, 
  CheckCircle2, Lock, ShieldAlert, Store, 
  ChevronDown, ChevronUp, User, Award, Trash2, Crown, X,
  Heart, Sparkles, Zap, Music, Star, Backpack, Users, UserPlus, Activity, UserMinus,
  Gem, Shield, Rocket, Trophy as TrophyIcon, Coins as CoinsIcon, Feather, Flower2, Clover, Dices, Gift, PackageOpen, BadgeDollarSign,
  ShoppingCart, ArrowRightLeft, ShoppingBag
} from 'lucide-react';

// ==========================================
// 1. Firebase 初始化
// ==========================================
const firebaseConfig = {
  apiKey: "AIzaSyBicDPj1jkZwvKKvAplzg5-1ofkkayFkm8",
  authDomain: "third-kdc.firebaseapp.com",
  projectId: "third-kdc",
  storageBucket: "third-kdc.firebasestorage.app",
  messagingSenderId: "666674117289",
  appId: "1:666674117289:web:185d9d6d92f1a8743c47b8"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = 'idol-betting-pro-v5-final';

// ==========================================
// 👑 聖堂霸主：專屬圖片邊框網址設定區
// 在這裡換上您想要的三種聖堂框去背圖片網址！
// ==========================================
const SANCTUARY_FRAME_URL_RED = "https://cdn.discordapp.com/attachments/1530937345837371505/1532392640337936584/9TSJdrAAAABklEQVQDADR7ou3TBcOHAAAAAElFTkSuQmCC.png?ex=6a6caf5b&is=6a6b5ddb&hm=5d980a051c05d4a22e7e8fe42e4e54798e51d3114ee3dbe60e98072bae15add8&"; 
const SANCTUARY_FRAME_URL_INDIGO = "https://cdn.discordapp.com/attachments/1530937345837371505/1532430040195666020/03Jd7gAAAAGSURBVAMATIi3tO8OiTkAAAAASUVORK5CYII.png?ex=6a6cd230&is=6a6b80b0&hm=945b764adb0cd0744672e609beacbdaef884158d516ce0084686d7b448758fbd&"; // <--- 請換成紫靛色圖片網址
const SANCTUARY_FRAME_URL_WHITE = "https://media.discordapp.net/attachments/1530937345837371505/1532425659601915904/Tziw0AAAAASUVORK5CYII.png?ex=6a6cce1c&is=6a6b7c9c&hm=685985b302727162e2d257f7d496bb3bc9db84ed33c3ac37a98c3ca6bf1e96ad&=&format=webp&quality=lossless"; // <--- 請換成白色圖片網址

const INITIAL_BALANCE = 10000;
const MAX_BETS_PER_MARKET = 3;
const MAX_REGISTRATIONS = 1000;

// ==========================================
// 玩法預設模板庫
// ==========================================
const generateVoteExactOptions = () => {
    const opts = [];
    for (let i = 90; i >= 10; i -= 10) {
        opts.push({ id: `opt_${Date.now()}_${i}`, label: `${i}% : ${100-i}%`, odds: 5.0 });
    }
    return opts;
};

const PLAYTYPE_PRESETS = [
    { id: 'blank', name: '空白自訂玩法', options: [{id: `opt_${Date.now()}_1`, label: '選項A', odds: 1.85}, {id: `opt_${Date.now()}_2`, label: '選項B', odds: 1.85}] },
    { id: 'moneyline', name: '獨贏', options: [{id: `opt_${Date.now()}_1`, label: 'A 勝', odds: 1.85}, {id: `opt_${Date.now()}_2`, label: 'B 勝', odds: 1.85}] },
    { id: 'handicap', name: '讓分', options: [{id: `opt_${Date.now()}_1`, label: 'A讓(+1.5)', odds: 1.85}, {id: `opt_${Date.now()}_2`, label: 'B受讓(-1.5)', odds: 1.85}] },
    { id: 'champ', name: '冠軍/亞軍預測 (待選人)', options: [] },
    { id: 'top_16_8_4', name: '16/8/4強預測 (待選人)', options: [] },
    { id: 'vote_exact', name: '得票率波膽', options: generateVoteExactOptions() },
    { id: 'vote_over', name: '某方超過60-90%得票率', options: [{id: `opt_${Date.now()}_1`, label: '超過 60%', odds: 2.0}, {id: `opt_${Date.now()}_2`, label: '超過 70%', odds: 3.5}, {id: `opt_${Date.now()}_3`, label: '超過 80%', odds: 6.0}, {id: `opt_${Date.now()}_4`, label: '超過 90%', odds: 10.0}] },
    { id: 'total_votes', name: '本場總票數', options: [
        {id: `opt_${Date.now()}_1`, label: '0-1000', odds: 2.0}, {id: `opt_${Date.now()}_2`, label: '1001-2000', odds: 2.0}, {id: `opt_${Date.now()}_3`, label: '2001-3000', odds: 2.0},
        {id: `opt_${Date.now()}_4`, label: '3001-4000', odds: 2.0}, {id: `opt_${Date.now()}_5`, label: '4001-5000', odds: 2.0}, {id: `opt_${Date.now()}_6`, label: '5001-6000', odds: 2.0},
        {id: `opt_${Date.now()}_7`, label: '6001-7000', odds: 2.0}, {id: `opt_${Date.now()}_8`, label: '7000up', odds: 2.0}
    ]},
    { id: 'indiv_votes', name: '個人總得票數', options: [
        {id: `opt_${Date.now()}_1`, label: '0-1000', odds: 2.0}, {id: `opt_${Date.now()}_2`, label: '1001-2000', odds: 2.0}, {id: `opt_${Date.now()}_3`, label: '2001-3000', odds: 2.0},
        {id: `opt_${Date.now()}_4`, label: '3001-4000', odds: 2.0}, {id: `opt_${Date.now()}_5`, label: '4001-5000', odds: 2.0}, {id: `opt_${Date.now()}_6`, label: '5000up', odds: 2.0}
    ]}
];

const TAG_COLORS: Record<string, any> = {
  blue: { bg: 'bg-blue-900/80', border: 'border-blue-400/50', text: 'text-blue-200' },
  pink: { bg: 'bg-pink-900/80', border: 'border-pink-400/50', text: 'text-pink-200' },
  purple: { bg: 'bg-purple-900/80', border: 'border-purple-400/50', text: 'text-purple-200' },
  red: { bg: 'bg-red-900/80', border: 'border-red-400/50', text: 'text-red-200' },
  yellow: { bg: 'bg-yellow-900/80', border: 'border-yellow-400/50', text: 'text-yellow-200' },
  green: { bg: 'bg-green-900/80', border: 'border-green-400/50', text: 'text-green-200' },
  orange: { bg: 'bg-orange-900/80', border: 'border-orange-400/50', text: 'text-orange-200' },
  indigo: { bg: 'bg-indigo-900/80', border: 'border-indigo-400/50', text: 'text-indigo-200' },
  teal: { bg: 'bg-teal-900/80', border: 'border-teal-400/50', text: 'text-teal-200' },
  cyan: { bg: 'bg-cyan-900/80', border: 'border-cyan-400/50', text: 'text-cyan-200' },
  emerald: { bg: 'bg-emerald-900/80', border: 'border-emerald-400/50', text: 'text-emerald-200' },
  rose: { bg: 'bg-rose-900/80', border: 'border-rose-400/50', text: 'text-rose-200' },
  amber: { bg: 'bg-amber-900/80', border: 'border-amber-400/50', text: 'text-amber-200' },
  violet: { bg: 'bg-violet-900/80', border: 'border-violet-400/50', text: 'text-violet-200' },
  fuchsia: { bg: 'bg-fuchsia-900/80', border: 'border-fuchsia-400/50', text: 'text-fuchsia-200' },
  epic_diamond: { bg: 'bg-[linear-gradient(45deg,#93c5fd,#c4b5fd,#f9a8d4)] bg-[length:200%_200%] animate-[gradient_3s_ease_infinite]', border: 'border-white shadow-[0_0_10px_rgba(255,255,255,0.8)]', text: 'text-slate-900 drop-shadow-sm font-black' },
  epic_gold: { bg: 'bg-gradient-to-r from-yellow-200 via-yellow-400 to-yellow-200', border: 'border-yellow-100 shadow-[0_0_12px_rgba(250,204,21,0.8)]', text: 'text-yellow-950 font-black' },
  sanctuary_hellfire: { bg: 'bg-red-950', border: 'border-transparent', text: 'text-red-100' },
  sanctuary_indigo: { bg: 'bg-indigo-950', border: 'border-transparent', text: 'text-indigo-100' }
};

const TAG_ICONS: Record<string, any> = {
  star: Star, heart: Heart, sparkles: Sparkles, zap: Zap, flame: Flame, crown: Crown, music: Music,
  gem: Gem, shield: Shield, rocket: Rocket, trophy: TrophyIcon, coins: CoinsIcon, feather: Feather,
  flower: Flower2, clover: Clover
};

const getItemTierInfo = (type?: string | null) => {
    if (!type) return { label: '普通', color: 'text-slate-400', level: 1 };
    if (type.includes('sanctuary')) return { label: '聖堂', color: 'text-red-500 font-black drop-shadow-[0_0_5px_rgba(220,38,38,0.8)]', level: 4 };
    if (type.includes('legendary')) return { label: '傳奇', color: 'text-yellow-400 font-bold', level: 3 };
    if (type.includes('epic')) return { label: '史詩', color: 'text-purple-400 font-bold', level: 2 };
    if (type.includes('rare')) return { label: '稀有', color: 'text-blue-400 font-bold', level: 1 };
    return { label: '普通', color: 'text-slate-400', level: 0 };
};

// 🌟 終極頭像組件
const UserAvatar = ({ p, size = 'w-10 h-10' }: { p: any, size?: string }) => {
    if (!p) return null;
    const frameType = p.equippedAvatarFrame;
    const innerAvatarClass = frameType?.startsWith('sanctuary_challenger') 
        ? 'absolute inset-[4%]' 
        : frameType ? 'absolute inset-[3px]' : 'w-full h-full border-2 border-slate-600';

    return (
      <div className={`relative ${size} shrink-0 flex items-center justify-center group`}>
          {frameType === 'gold_flow' && (
              <div className="absolute inset-0 z-0 pointer-events-none">
                  <div className="absolute inset-[-4px] rounded-full bg-[conic-gradient(from_0deg,transparent_0_160deg,#fef08a_320deg,#b45309_360deg)] animate-[spin_2s_linear_infinite]"></div>
                  <div className="absolute inset-[-4px] rounded-full bg-[conic-gradient(from_180deg,transparent_0_160deg,#fef08a_320deg,#b45309_360deg)] animate-[spin_2s_linear_infinite]"></div>
                  <div className="absolute inset-[-2px] rounded-full shadow-[0_0_20px_#eab308] opacity-60 animate-pulse border border-yellow-400"></div>
              </div>
          )}
          {frameType === 'purple_neon' && (
              <div className="absolute inset-0 z-0 pointer-events-none">
                  <div className="absolute inset-[-4px] rounded-full bg-[conic-gradient(from_0deg,#d946ef,#8b5cf6,#ec4899,#d946ef)] animate-[spin_3s_linear_infinite]"></div>
                  <div className="absolute inset-[-4px] rounded-full bg-[conic-gradient(from_0deg,#d946ef,#8b5cf6,#ec4899,#d946ef)] blur-md opacity-80 animate-[spin_3s_linear_infinite_reverse]"></div>
              </div>
          )}
          {frameType === 'cyan_glitch' && (
              <div className="absolute inset-0 z-0 pointer-events-none flex items-center justify-center">
                  <div className="absolute inset-[-3px] rounded-full border-4 border-cyan-400 border-l-transparent border-r-transparent animate-[spin_1.5s_linear_infinite] shadow-[0_0_15px_#22d3ee]"></div>
                  <div className="absolute inset-[-6px] rounded-full border-2 border-blue-500 border-t-transparent border-b-transparent animate-[spin_2.5s_linear_infinite_reverse] shadow-[0_0_15px_#3b82f6]"></div>
                  <div className="absolute inset-0 rounded-full shadow-[0_0_20px_#22d3ee] opacity-50 animate-pulse bg-cyan-900/20"></div>
              </div>
          )}

          {/* 🌟 聖堂級專屬邊框 (支援三種顏色切換) */}
          {frameType?.startsWith('sanctuary_challenger') && (() => {
              const variant = frameType === 'sanctuary_challenger' ? 'red' : frameType.replace('sanctuary_challenger_', '');
              const config = {
                  red: { glow: 'animate-[demonic-glow-red_1.5s_ease-in-out_infinite]', flicker: 'animate-[intense-flicker-red_1.5s_ease-in-out_infinite]', bg: 'bg-red-600/20', bottomBg: 'bg-red-600/80', url: SANCTUARY_FRAME_URL_RED, shadow: 'rgba(220,38,38,0.6)' },
                  indigo: { glow: 'animate-[demonic-glow-indigo_1.5s_ease-in-out_infinite]', flicker: 'animate-[intense-flicker-indigo_1.5s_ease-in-out_infinite]', bg: 'bg-indigo-600/20', bottomBg: 'bg-indigo-600/80', url: SANCTUARY_FRAME_URL_INDIGO, shadow: 'rgba(79,70,229,0.6)' },
                  white: { glow: 'animate-[demonic-glow-white_1.5s_ease-in-out_infinite]', flicker: 'animate-[intense-flicker-white_1.5s_ease-in-out_infinite]', bg: 'bg-white/20', bottomBg: 'bg-white/80', url: SANCTUARY_FRAME_URL_WHITE, shadow: 'rgba(255,255,255,0.6)' },
              }[variant] || { glow: 'animate-[demonic-glow-red_1.5s_ease-in-out_infinite]', flicker: 'animate-[intense-flicker-red_1.5s_ease-in-out_infinite]', bg: 'bg-red-600/20', bottomBg: 'bg-red-600/80', url: SANCTUARY_FRAME_URL_RED, shadow: 'rgba(220,38,38,0.6)' };

              return (
                  <>
                      <div className={`absolute inset-[5%] rounded-full z-0 pointer-events-none ${config.bg} ${config.flicker}`}></div>
                      <div className={`absolute -bottom-[5%] left-[15%] right-[15%] h-[30%] z-20 pointer-events-none rounded-[100%] ${config.bottomBg} blur-xl animate-[pulse_1.5s_ease-in-out_infinite]`}></div>
                      <div className="absolute inset-[-20%] z-30 pointer-events-none flex items-center justify-center">
                          <img src={config.url} alt="Sanctuary Frame" className={`w-full h-full object-contain ${config.glow}`} style={{ filter: `drop-shadow(0 0 10px ${config.shadow})` }} onError={(e) => { e.currentTarget.style.display = 'none'; }} />
                      </div>
                  </>
              );
          })()}

          <div className={`${innerAvatarClass} z-10 rounded-full overflow-hidden bg-slate-800 shadow-inner flex items-center justify-center`}>
              {p.equippedAvatar ? (
                <img src={p.equippedAvatar} alt="avatar" className="w-full h-full object-cover object-center" style={{ imageRendering: '-webkit-optimize-contrast', WebkitTransform: 'translateZ(0)' }} />
              ) : (
                <span className="bg-gradient-to-br from-indigo-500 to-purple-600 w-full h-full flex items-center justify-center font-bold text-white text-[60%]">
                  {String(p.nickname || '?').charAt(0)}
                </span>
              )}
          </div>
      </div>
    );
};

const FanTag = ({ tag, className = "", noTooltip = false }: { tag: any, className?: string, noTooltip?: boolean }) => {
  if (!tag) return null;
  if (typeof tag === 'string') {
     return <span className={`bg-blue-900/80 text-blue-200 border border-blue-400/50 px-1.5 py-0.5 rounded-sm text-[10px] font-bold shadow-sm whitespace-nowrap ${className}`}>{tag}</span>;
  }
  
  const Icon = TAG_ICONS[tag.icon];
  const colorStyle = TAG_COLORS[tag.color || 'blue'] || TAG_COLORS.blue;
  const isEpic = typeof tag.color === 'string' && tag.color.includes('epic');
  const isSanctuaryHellfire = typeof tag.color === 'string' && tag.color.includes('sanctuary_hellfire');
  const isSanctuaryIndigo = typeof tag.color === 'string' && tag.color.includes('sanctuary_indigo');
  const isSanctuary = isSanctuaryHellfire || isSanctuaryIndigo;

  return (
      <span className="relative group inline-flex items-center justify-center cursor-default">
          <span className={`${colorStyle.bg} ${colorStyle.text} ${colorStyle.border} border px-2 py-0.5 rounded-sm text-[10px] font-bold shadow-sm whitespace-nowrap inline-flex items-center gap-1.5 ${isEpic ? 'bling-tag bling-epic' : ''} ${isSanctuaryHellfire ? 'sanctuary-tag sanctuary-bling' : ''} ${isSanctuaryIndigo ? 'sanctuary-tag-indigo sanctuary-bling' : ''} ${className}`}>
              {(isEpic || isSanctuary) && (
                  <span className="absolute inset-0 overflow-hidden rounded-sm pointer-events-none z-0" style={isSanctuary ? { clipPath: 'polygon(8px 0, 100% 0, calc(100% - 8px) 100%, 0 100%)' } : {}}>
                      {isEpic && <span className="bling-effect"></span>}
                  </span>
              )}
              {/* 渲染內建 Icon 或自訂文字符號 */}
              {Icon ? <Icon className="w-3 h-3 relative z-10" /> : <span className="relative z-10 text-[12px] leading-none drop-shadow-md">{tag.icon}</span>}
              <span className="relative z-10">{tag.name || '標籤'}</span>
          </span>

          {!noTooltip && (
             <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block w-48 bg-slate-900 p-3 rounded-lg shadow-2xl border border-slate-600 z-[9999] whitespace-normal text-center pointer-events-none before:content-[''] before:absolute before:top-full before:left-1/2 before:-translate-x-1/2 before:border-4 before:border-transparent before:border-t-slate-600">
                 <div className="text-white font-bold text-xs mb-1">{tag.name}</div>
                 <div className="text-slate-300 text-[10px] leading-relaxed">{tag.description || '專屬粉絲標籤 (無特殊描述)'}</div>
             </div>
          )}
      </span>
  );
};

const MarketItemVisual = ({ item, sizeClass = 'w-12 h-12' }: { item: any, sizeClass?: string }) => {
    if (!item) return null;
    if (typeof item.type === 'string' && item.type.includes('avatar')) {
        return (
            <div className="flex justify-center shrink-0">
                <UserAvatar p={{ nickname: item.name, equippedAvatar: item.imageUrl, equippedAvatarFrame: item.frameStyle }} size={sizeClass} />
            </div>
        );
    }
    if (typeof item.type === 'string' && item.type.includes('background')) {
        return (
            <div className={`flex justify-center shrink-0 ${sizeClass} p-1`}>
                <div className="w-full h-full rounded border border-slate-500 shadow-inner bg-cover bg-center" style={{ backgroundImage: `url(${item.imageUrl})` }}></div>
            </div>
        );
    }
    return (
        <div className="flex justify-center shrink-0">
            <FanTag tag={item} noTooltip={true} className="scale-110" />
        </div>
    );
};

const IdolLabelRenderer = ({ label }: { label?: string }) => {
    if (!label || typeof label !== 'string') return <span>{String(label || '未命名')}</span>;
    if (label.includes('|')) {
        const [name, group] = label.split('|');
        return (
            <div className="flex items-center flex-wrap justify-center gap-1">
                <span>{name}</span>
                {group && group !== '未分類' && <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-slate-800 text-slate-300 border border-slate-600 leading-none shadow-sm whitespace-nowrap">{group}</span>}
            </div>
        );
    }
    return <span>{label}</span>;
};

// ==========================================
// 成就資料庫設定
// ==========================================
const ACHIEVEMENT_DATA: Record<string, any> = {
  streak: { name: '連勝大師', flavor: '「勝利？那不過是吾之日常。」— 命運的輪盤早已被吾鎖死，無人能阻擋這連綿不絕的星光狂潮！', condition: '連續下注皆無任何未中獎注。銅牌5場>銀牌7場>金牌10場' },
  allin: { name: 'ALL IN', flavor: '「將靈魂放上天平吧！」— 恐懼是凡人的枷鎖，吾將一切獻祭，只為換取那至高無上的奇蹟！', condition: '高額注單並正確中獎。銅牌1次>銀牌2次>金牌3次' },
  believer: { name: '死忠信仰者', flavor: '「哪怕世界毀滅，吾亦追隨於汝。」— 狂熱的信徒不問代價，這份執念將化為貫穿混沌的利刃！', condition: '重壓同一選項並獲勝。銅牌3次>銀牌5次>金牌7次' },
  efficiency: { name: '高效能', flavor: '「資本的煉金術士，參上。」— 將塵土化為黃金，將微光聚成驕陽，財富於吾指尖不過是數字的遊戲。', condition: '贏得原始資產的巨額倍數。銅200%>銀300%>金500%' },
  darkhorse: { name: '暗影黑馬', flavor: '「潛伏於深淵，只為吞噬黎明。」— 那些嘲笑吾等蟄伏之人，準備迎接來自暗影的狂嘯吧！', condition: '下注總場次極少，但資產暴增。(金牌限定)' },
  prophet: { name: '預言家', flavor: '「未來，吾早已看透。」— 命運之線在吾眼底交織，一切變數皆是必然，爾等的掙扎毫無意義！', condition: '總下注超過10場，並維持高勝率。銅60%>銀70%>金80%' },
  risktaker: { name: '富貴險中求', flavor: '「在刀尖上起舞，方能品嚐最極致的甜美。」— 平庸者安於現狀，而吾，將在狂風暴雨中掠奪王冠！', condition: '贏得賠率超過5以上的賽事。銅牌5場>銀牌7場>金牌10場' },
  king: { name: '至高王者', flavor: '「王座之上，唯吾獨尊。」— 俯視眾生，萬物皆為螻蟻。這璀璨的星空，早已刻下吾之真名！', condition: '資產超越 100,000 KD 幣且勝率穩定。(金牌限定)' },
  resurrection: { name: '起死回生', flavor: '「死亡，不過是重生的前奏。」— 從地獄爬回的修羅，將帶著焚燒一切的業火，向這個世界復仇！', condition: '曾有單筆超過2000的巨大虧損，後續仍贏回一萬初始本金。(金牌限定)' },
  dabbler: { name: '蜻蜓點水', flavor: '「萬花叢中過，片葉不沾身。」— 吾之足跡遍佈星海，每一個宇宙都留下了吾之幻影，卻無人能捕捉吾之真身。', condition: '參與多場不同賽事的投注。銅牌5場>銀牌10場>金牌15場' },
  daizai: { name: '刀仔', flavor: '「刀仔曾用20元贏下數千萬，這次我也行！」— 浴血奮戰的賭徒，永遠相信自己是下一個傳奇。', condition: '使用 5 次「高進的祝福」自動解鎖。' }
};

export default function IdolOnlineBetting() {
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [isGM, setIsGM] = useState(false);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [isDbReady, setIsDbReady] = useState(false);
  const [manualLoggedOut, setManualLoggedOut] = useState(false);
  
  const [markets, setMarkets] = useState<any[]>([]);
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [allBets, setAllBets] = useState<any[]>([]);
  const [shopItems, setShopItems] = useState<any[]>([]);
  const [gachaPool, setGachaPool] = useState<any[]>([]); 
  const [idolRoster, setIdolRoster] = useState<any[]>([]);
  
  const [marketListings, setMarketListings] = useState<any[]>([]);
  const [marketOffers, setMarketOffers] = useState<any[]>([]);
  const [showMarketListModal, setShowMarketListModal] = useState<any>(null); 
  const [selectingTargetItem, setSelectingTargetItem] = useState<boolean>(false); 
  const [showOfferModal, setShowOfferModal] = useState<any>(null); 
  const [viewingOffersFor, setViewingOffersFor] = useState<any>(null); 
  const [marketTab, setMarketTab] = useState<'sell' | 'trade' | 'my' | 'escrow'>('sell');
  const [adminSubTab, setAdminSubTab] = useState<'markets' | 'shop' | 'users'>('markets'); 

  const [activeTab, setActiveTab] = useState('markets'); 
  const [expandedMarkets, setExpandedMarkets] = useState<Record<string, boolean>>({});
  const [toastMsg, setToastMsg] = useState('');

  const [authMode, setAuthMode] = useState<'register'|'login'>('register');
  const [regNickname, setRegNickname] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [loginId, setLoginId] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [authError, setAuthError] = useState('');

  const [selectedMarket, setSelectedMarket] = useState<any>(null);
  const [selectedPlayType, setSelectedPlayType] = useState<any>(null);
  const [selectedOption, setSelectedOption] = useState<any>(null);
  const [betAmount, setBetAmount] = useState('');
  const [betErrorMsg, setBetErrorMsg] = useState('');
  
  const [viewedUserStats, setViewedUserStats] = useState<any>(null);
  const [selectedAchievement, setSelectedAchievement] = useState<any>(null);

  const [newMarketTitle, setNewMarketTitle] = useState('');
  const [newMarketIsDynamic, setNewMarketIsDynamic] = useState(true); 
  const [newMarketPlayTypes, setNewMarketPlayTypes] = useState([{ id: `pt_${Date.now()}`, name: '勝負競猜', options: [{id: `opt_${Date.now()}_1`, label: '選項A', odds: 1.85}, {id: `opt_${Date.now()}_2`, label: '選項B', odds: 1.85}] }]);
  const [resolvingMarket, setResolvingMarket] = useState<any>(null);
  const [winningOptions, setWinningOptions] = useState<string[]>([]);
  const [editingOddsMarket, setEditingOddsMarket] = useState<any>(null);
  const [editedPlayTypes, setEditedPlayTypes] = useState<any[]>([]);
  const [selectingRosterFor, setSelectingRosterFor] = useState<{ptIdx: number} | null>(null);

  const [newIdolName, setNewIdolName] = useState('');
  const [newIdolGroup, setNewIdolGroup] = useState('');

  const [showShopModal, setShowShopModal] = useState(false);
  const [shopItemType, setShopItemType] = useState('tag');
  const [shopItemName, setShopItemName] = useState('');
  const [shopItemDesc, setShopItemDesc] = useState('');
  const [shopItemPrice, setShopItemPrice] = useState('');
  const [shopItemUrl, setShopItemUrl] = useState('');
  const [shopItemIcon, setShopItemIcon] = useState('star');
  const [customIconInput, setCustomIconInput] = useState(''); 
  const [shopItemColor, setShopItemColor] = useState('blue');
  const [shopItemFrame, setShopItemFrame] = useState('gold_flow');
  const [isGachaItem, setIsGachaItem] = useState(false); 

  const [buyingItem, setBuyingItem] = useState<any>(null); 
  const [confirmDialog, setConfirmDialog] = useState<any>(null);
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successModal, setSuccessModal] = useState<{title: string, message: string} | null>(null);
  const [blessingResultModal, setBlessingResultModal] = useState<number | null>(null);
  const [newUnlockedTitle, setNewUnlockedTitle] = useState<any>(null);
  
  const [isGachaSpinning, setIsGachaSpinning] = useState(false);
  const [gachaResult, setGachaResult] = useState<{msg: string, item: any, type: string} | null>(null);

  const isInitialLoadRef = useRef(true);

  const hasSanctuaryBonus = profile?.equippedAvatarFrame?.startsWith('sanctuary_challenger') || (typeof profile?.equippedTag?.color === 'string' && profile?.equippedTag?.color.includes('sanctuary'));

  useEffect(() => {
    let isMounted = true;
    const setupAuth = async () => {
      try {
        await signInAnonymously(auth);
      } catch (err) {
        if (isMounted) setAuthError("連線認證失敗，請重新整理頁面。");
      }
    };
    setupAuth();

    const unsubscribeAuth = onAuthStateChanged(auth, (firebaseUser) => {
      if (isMounted) {
        setUser(firebaseUser);
        if (firebaseUser) setIsDbReady(true);
        else setIsAuthLoading(false);
      }
    });
    return () => { isMounted = false; unsubscribeAuth(); };
  }, []);

  useEffect(() => {
    if (!user || !isDbReady) return;

    const unsubMarkets = onSnapshot(collection(db, 'artifacts', appId, 'public', 'data', 'game_markets'), (snap) => {
      setMarkets(snap.docs.map(d => ({ id: d.id, ...(d.data() as any) })).sort((a: any, b: any) => (b.createdAt || 0) - (a.createdAt || 0)));
    }, (err) => console.error(err));

    const unsubUsers = onSnapshot(collection(db, 'artifacts', appId, 'public', 'data', 'game_profiles'), (snap) => {
      const usersData = snap.docs.map(d => d.data());
      setAllUsers(usersData);
      
      if (!manualLoggedOut) {
          const myProfile = usersData.find(u => u.uid === user.uid);
          if (myProfile) {
            setProfile(myProfile);
            setIsGM(myProfile.role === 'admin' || myProfile.accountId === '88888');
          } else {
            setProfile(null);
            setIsGM(false);
          }
      }
      setIsAuthLoading(false); 
    }, (err) => { console.error(err); setIsAuthLoading(false); });

    const unsubBets = onSnapshot(collection(db, 'artifacts', appId, 'public', 'data', 'game_bets'), (snap) => {
      setAllBets(snap.docs.map(d => ({ id: d.id, ...(d.data() as any) })).sort((a: any, b: any) => (b.createdAt || 0) - (a.createdAt || 0)));
    }, (err) => console.error(err));

    const unsubShop = onSnapshot(collection(db, 'artifacts', appId, 'public', 'data', 'game_shop'), (snap) => {
      setShopItems(snap.docs.map(d => ({ id: d.id, ...(d.data() as any) })).sort((a: any, b: any) => (b.createdAt || 0) - (a.createdAt || 0)));
    }, (err) => console.error(err));

    const unsubGacha = onSnapshot(collection(db, 'artifacts', appId, 'public', 'data', 'game_gacha_pool'), (snap) => {
        setGachaPool(snap.docs.map(d => ({ id: d.id, ...(d.data() as any) })).sort((a: any, b: any) => (b.createdAt || 0) - (a.createdAt || 0)));
    }, (err) => console.error(err));

    const unsubRoster = onSnapshot(collection(db, 'artifacts', appId, 'public', 'data', 'game_roster'), (snap) => {
        setIdolRoster(snap.docs.map(d => ({ id: d.id, ...(d.data() as any) })).sort((a: any, b: any) => (b.createdAt || 0) - (a.createdAt || 0)));
    }, (err) => console.error(err));

    const unsubMarketListings = onSnapshot(collection(db, 'artifacts', appId, 'public', 'data', 'game_market_listings'), (snap) => {
      setMarketListings(snap.docs.map(d => ({ id: d.id, ...(d.data() as any) })).sort((a: any, b: any) => (b.createdAt || 0) - (a.createdAt || 0)));
    }, (err) => console.error(err));

    const unsubMarketOffers = onSnapshot(collection(db, 'artifacts', appId, 'public', 'data', 'game_market_offers'), (snap) => {
      setMarketOffers(snap.docs.map(d => ({ id: d.id, ...(d.data() as any) })).sort((a: any, b: any) => (b.createdAt || 0) - (a.createdAt || 0)));
    }, (err) => console.error(err));

    return () => { unsubMarkets(); unsubUsers(); unsubBets(); unsubShop(); unsubRoster(); unsubGacha(); unsubMarketListings(); unsubMarketOffers(); };
  }, [user, isDbReady, manualLoggedOut]);

  const handleLogout = () => {
    setManualLoggedOut(true);
    setProfile(null);
    setIsGM(false);
    setAuthMode('login');
    setLoginId('');
    setLoginPassword('');
    isInitialLoadRef.current = true;
    
    if (profile && profile.accountId) {
      updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'game_profiles', profile.accountId), { uid: null }).catch(() => {});
    }
    showToast('已成功登出');
  };

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3000);
  };

  const calculatedMarkets = useMemo(() => {
    return markets.map(market => {
        if (!market.isDynamic || !market.playTypes) return market;

        const VIRTUAL_POOL = 1000000; 
        const marketBets = allBets.filter(b => b.marketId === market.id);

        const newPlayTypes = market.playTypes.map((pt: any) => {
            if (!pt.options) return pt;

            const ptBets = marketBets.filter(b => b.playTypeName === pt.name);
            const totalRealPtBet = ptBets.reduce((sum, b) => sum + (Number(b.amount) || 0), 0);

            const totalVirtualPtPool = VIRTUAL_POOL;
            const virtualOptBets: Record<string, number> = {};

            pt.options.forEach((opt: any) => {
                const odds = Math.max(0.01, Number(opt.odds) || 1.01); 
                const vBet = VIRTUAL_POOL / odds; 
                virtualOptBets[opt.id] = vBet;
            });

            const totalPool = totalVirtualPtPool + totalRealPtBet;

            const newOptions = pt.options.map((opt: any) => {
                const realOptBet = ptBets.filter(b => b.optionId === opt.id).reduce((sum, b) => sum + (Number(b.amount) || 0), 0);
                const optPool = (virtualOptBets[opt.id] || 0) + realOptBet;
                
                const currentOdds = optPool > 0 ? (totalPool / optPool) : (Number(opt.odds) || 1.01);
                
                return { ...opt, currentOdds: Math.max(1.01, Math.round(currentOdds * 100) / 100) };
            });

            return { ...pt, options: newOptions };
        });

        return { ...market, playTypes: newPlayTypes };
    });
  }, [markets, allBets]);

  const userStats = useMemo(() => {
    if (!profile) return { total: 0, resolved: 0, won: 0, winRate: 0, maxStreak: 0, currentStreak: 0, favoriteType: '尚未分析', biggestWin: 0 };
    const myBetsList = allBets.filter(b => b.userId === profile.accountId);
    const total = myBetsList.length;
    const resolved = myBetsList.filter(b => b.status !== 'pending');
    const won = resolved.filter(b => b.status === 'won');
    const winRate = resolved.length > 0 ? Math.round((won.length / resolved.length) * 100) : 0;

    const biggestWin = won.length > 0 ? Math.max(...won.map(b => b.potentialWin || 0)) : 0;

    const typeCounts: Record<string, number> = {};
    myBetsList.forEach(b => { typeCounts[b.playTypeName] = (typeCounts[b.playTypeName] || 0) + 1; });
    let favoriteType = '尚未分析';
    let maxCount = 0;
    for (const [type, count] of Object.entries(typeCounts)) {
        if (count > maxCount) { maxCount = count; favoriteType = type; }
    }

    const chronologicalResolved = [...resolved].sort((a: any, b: any) => (a.createdAt || 0) - (b.createdAt || 0));
    let currentStreak = 0; let maxStreak = 0;
    for (const bet of chronologicalResolved) {
        if (bet.status === 'won') { currentStreak++; if (currentStreak > maxStreak) maxStreak = currentStreak; }
        else if (bet.status === 'lost') { currentStreak = 0; }
    }

    return { total, resolved: resolved.length, won: won.length, winRate, maxStreak, currentStreak, favoriteType, biggestWin };
  }, [allBets, profile]);

  const calculatedAchievements = useMemo(() => {
    if (!profile) return {};
    const myBetsList = allBets.filter(b => b.userId === profile.accountId);
    const total = myBetsList.length;
    const resolved = myBetsList.filter(b => b.status !== 'pending');
    const won = resolved.filter(b => b.status === 'won');
    const winRate = resolved.length > 0 ? Math.round((won.length / resolved.length) * 100) : 0;

    const unlocked: Record<string, string> = {};
    const checkAndSet = (baseId: string, level: string) => { unlocked[baseId] = level; };

    if ((profile.blessingCount || 0) >= 5) checkAndSet('daizai', 'gold');

    if ((profile.balance || 0) >= 60000) checkAndSet('efficiency', 'gold');
    else if ((profile.balance || 0) >= 40000) checkAndSet('efficiency', 'silver');
    else if ((profile.balance || 0) >= 30000) checkAndSet('efficiency', 'bronze');

    if (total >= 10) {
      if (winRate >= 80) checkAndSet('prophet', 'gold');
      else if (winRate >= 70) checkAndSet('prophet', 'silver');
      else if (winRate >= 60) checkAndSet('prophet', 'bronze');
    }

    const highOddsWon = won.filter(b => (b.lockedOdds || 1) >= 5).length;
    if (highOddsWon >= 10) checkAndSet('risktaker', 'gold');
    else if (highOddsWon >= 7) checkAndSet('risktaker', 'silver');
    else if (highOddsWon >= 5) checkAndSet('risktaker', 'bronze');

    const sortedResolved = [...resolved].sort((a: any, b: any) => (b.createdAt || 0) - (a.createdAt || 0));
    let streak = 0;
    for (let b of sortedResolved) {
      if (b.status === 'won') streak++;
      else break;
    }
    if (streak >= 10) checkAndSet('streak', 'gold');
    else if (streak >= 7) checkAndSet('streak', 'silver');
    else if (streak >= 5) checkAndSet('streak', 'bronze');

    const allInWins = won.filter(b => (b.amount || 0) >= 10000).length;
    if (allInWins >= 3) checkAndSet('allin', 'gold');
    else if (allInWins >= 2) checkAndSet('allin', 'silver');
    else if (allInWins >= 1) checkAndSet('allin', 'bronze');

    const uniqueMarkets = new Set(myBetsList.map(b => b.marketId)).size;
    if (uniqueMarkets >= 15) checkAndSet('dabbler', 'gold');
    else if (uniqueMarkets >= 10) checkAndSet('dabbler', 'silver');
    else if (uniqueMarkets >= 5) checkAndSet('dabbler', 'bronze');

    const optionCounts: Record<string, number> = {};
    won.forEach(b => { optionCounts[b.optionLabel] = (optionCounts[b.optionLabel] || 0) + 1; });
    const maxSameOption = Object.values(optionCounts).reduce((a,b) => Math.max(a,b), 0) || 0;
    if (maxSameOption >= 7) checkAndSet('believer', 'gold');
    else if (maxSameOption >= 5) checkAndSet('believer', 'silver');
    else if (maxSameOption >= 3) checkAndSet('believer', 'bronze');

    const everDropped = resolved.some(b => b.status === 'lost' && (b.amount || 0) >= 2000);
    if (everDropped && (profile.balance || 0) >= 10000 && won.length > 0) checkAndSet('resurrection', 'gold');

    if (total > 0 && total <= 5 && (profile.balance || 0) >= 30000) checkAndSet('darkhorse', 'gold');

    if ((profile.balance || 0) >= 100000 && winRate >= 50 && total >= 5) checkAndSet('king', 'gold');

    return unlocked;
  }, [allBets, profile]);

  useEffect(() => {
    if (!profile || !calculatedAchievements) return;

    const currentSaved = profile.achievements || {};
    let hasNew = false;
    const updatedSaved = { ...currentSaved };
    const newlyUnlockedList: any[] = [];
    const weight: Record<string, number> = { bronze: 1, silver: 2, gold: 3 };

    Object.entries(calculatedAchievements).forEach(([baseId, level]) => {
        const savedLevel = currentSaved[baseId];
        const newWeight = weight[level as string] || 0;
        const oldWeight = weight[savedLevel as string] || 0;
        
        if (newWeight > oldWeight) {
            hasNew = true;
            updatedSaved[baseId] = level;
            newlyUnlockedList.push({ id: baseId, baseId, level, ...ACHIEVEMENT_DATA[baseId] });
        }
    });

    if (hasNew) {
        updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'game_profiles', profile.accountId), {
            achievements: updatedSaved
        }).catch(() => {});

        if (!isInitialLoadRef.current && newlyUnlockedList.length > 0) {
            setNewUnlockedTitle(newlyUnlockedList[0]);
        }
    }
    isInitialLoadRef.current = false;
  }, [calculatedAchievements, profile]);

  const savedAchievementsList = useMemo(() => {
    if (!profile || !profile.achievements) return [];
    return Object.entries(profile.achievements).map(([baseId, level]) => ({
        id: baseId,
        baseId,
        level: level as string,
        ...ACHIEVEMENT_DATA[baseId]
    }));
  }, [profile?.achievements]);

  const getLevelStyle = (level: string) => {
    switch(level) {
      case 'gold': return 'bg-gradient-to-br from-yellow-300 via-yellow-500 to-yellow-700 border-yellow-200 text-yellow-950 shadow-[0_0_15px_rgba(234,179,8,0.5)]';
      case 'silver': return 'bg-gradient-to-br from-slate-200 via-slate-400 to-slate-500 border-slate-100 text-slate-900 shadow-[0_0_10px_rgba(148,163,184,0.5)]';
      case 'bronze': return 'bg-gradient-to-br from-orange-300 via-orange-600 to-orange-800 border-orange-300 text-white shadow-[0_0_10px_rgba(249,115,22,0.4)]';
      default: return 'bg-slate-700 text-slate-300 border-slate-600';
    }
  };

  const leaderboard = useMemo(() => {
    return allUsers.filter(u => u.role !== 'admin' && u.accountId !== '88888').sort((a, b) => (b.balance || 0) - (a.balance || 0)).slice(0, 10);
  }, [allUsers]);

  const bankruptUsers = useMemo(() => {
    const THREE_DAYS_MS = 3 * 24 * 60 * 60 * 1000;
    const now = Date.now();
    return allUsers.filter(u => {
        if (u.role === 'admin' || u.accountId === '88888') return false;
        if ((u.balance || 0) > 0) return false;
        const lastActive = u.lastActiveAt || u.createdAt || 0;
        return (now - lastActive) > THREE_DAYS_MS;
    });
  }, [allUsers]);

  const myBets = useMemo(() => {
    return profile ? allBets.filter(b => b.userId === profile.accountId) : [];
  }, [profile, allBets]);

  const hasPendingBets = useMemo(() => {
      return myBets.some(b => b.status === 'pending');
  }, [myBets]);

  const getFullDisplayName = (u: any) => {
    if (!u) return '';
    return (
      <span className="inline-flex items-center gap-1.5 flex-wrap relative z-10">
        <span>{String(u.nickname || '')}</span>
        <span className="text-slate-500 text-[10px]">#{String(u.accountId || '')}</span>
        {u.equippedTag && <FanTag tag={u.equippedTag} />}
      </span>
    );
  };

  const handleRegister = async () => {
    if (!user) return;
    if (!regNickname.trim() || !regPassword.trim()) { setAuthError('請填寫暱稱與密碼'); return; }
    
    if (allUsers.filter(u => u.accountId !== '88888').length >= MAX_REGISTRATIONS) {
        setAuthError('本遊戲註冊人數已達 1000 人上限，請洽管理員清理長期未上線的破產帳號！');
        return;
    }

    setIsAuthLoading(true); setAuthError('');

    try {
      const batch = writeBatch(db);
      const oldBoundUsers = allUsers.filter(u => u.uid === user.uid);
      oldBoundUsers.forEach(u => {
          batch.update(doc(db, 'artifacts', appId, 'public', 'data', 'game_profiles', u.accountId), { uid: null });
      });

      let newId: string = ''; 
      let isUnique = false;
      while (!isUnique) {
        newId = Math.floor(100000 + Math.random() * 900000).toString();
        if (!allUsers.find(u => u.accountId === newId)) isUnique = true;
      }

      const newProfile = {
        accountId: newId, uid: user.uid, nickname: regNickname.trim().substring(0, 10), password: regPassword, 
        balance: INITIAL_BALANCE, role: 'player', equippedTag: null, equippedTitle: null, equippedAvatar: null, equippedBackground: null,
        purchasedItems: [], inventory: {}, escrow: [], tradeCooldowns: {}, createdAt: Date.now(), lastActiveAt: Date.now(), blessingCount: 0, achievements: {}
      };
      
      batch.set(doc(db, 'artifacts', appId, 'public', 'data', 'game_profiles', newId), newProfile);
      setManualLoggedOut(false);
      await batch.commit();

    } catch (err) { setAuthError('註冊失敗，請確認網路連線。'); setIsAuthLoading(false); }
  };

  const handleLogin = async () => {
    if (!user) return;
    if (!loginId.trim() || !loginPassword.trim()) { setAuthError('請填寫帳號與密碼'); return; }
    setIsAuthLoading(true); setAuthError('');

    try {
      const batch = writeBatch(db);
      const oldBoundUsers = allUsers.filter(u => u.uid === user.uid && u.accountId !== loginId);
      oldBoundUsers.forEach(u => {
          batch.update(doc(db, 'artifacts', appId, 'public', 'data', 'game_profiles', u.accountId), { uid: null });
      });

      if (loginId === '88888' && loginPassword === 'gugudan10401') {
        const gmRef = doc(db, 'artifacts', appId, 'public', 'data', 'game_profiles', '88888');
        const gmSnap = await getDoc(gmRef);

        if (!gmSnap.exists()) {
          const defaultGmProfile = {
            accountId: '88888', uid: user.uid, nickname: 'GM莊家', password: 'gugudan10401',
            balance: 100000000, role: 'admin', equippedTag: {name: '官方', icon: 'crown', color: 'red', description: '最高權限管理員'}, 
            equippedTitle: {name:'造物主', level:'gold', flavor:'權限的掌控者', condition:''}, equippedAvatar: null, equippedBackground: null, purchasedItems: [], inventory: {}, escrow: [], tradeCooldowns: {}, createdAt: Date.now(), lastActiveAt: Date.now(), blessingCount: 0, achievements: {}
          };
          batch.set(gmRef, defaultGmProfile);
        } else {
          batch.update(gmRef, { uid: user.uid, lastActiveAt: Date.now() });
        }
        setManualLoggedOut(false);
        await batch.commit();
        return; 
      }

      const targetUser = allUsers.find(u => u.accountId === loginId);
      if (targetUser && targetUser.password === loginPassword) {
        batch.update(doc(db, 'artifacts', appId, 'public', 'data', 'game_profiles', targetUser.accountId), { uid: user.uid, lastActiveAt: Date.now() });
        setManualLoggedOut(false);
        await batch.commit();
      } else { 
        setAuthError('帳號或密碼錯誤'); 
        setIsAuthLoading(false);
      }
    } catch (err) { 
      setAuthError('登入處理失敗'); 
      setIsAuthLoading(false);
    }
  };

  const handleClaimGodBlessing = async () => {
    if (!profile || (profile.balance || 0) >= 1000 || (profile.blessingCount || 0) >= 5 || hasPendingBets || isSubmitting) return;
    setIsSubmitting(true);
    const bonus = 10000;
    try {
        await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'game_profiles', profile.accountId), {
            balance: (profile.balance || 0) + bonus,
            blessingCount: (profile.blessingCount || 0) + 1
        });
        setBlessingResultModal(bonus);
    } catch (e) {
        showToast('領取失敗');
    }
    setIsSubmitting(false);
  };

  const handlePlaceBet = () => {
    if (!profile || !selectedMarket || !selectedOption || !selectedPlayType) return;
    if (isSubmitting) return;

    const amount = parseInt(betAmount);
    if (isNaN(amount) || amount <= 0) { setBetErrorMsg('請輸入有效的 KD 幣數量'); return; }
    if (amount > profile.balance) { setBetErrorMsg('餘額不足！'); return; }

    const betsInThisMarket = myBets.filter(b => b.marketId === selectedMarket.id);
    const uniqueOptionsBetOn = new Set(betsInThisMarket.map(b => b.optionId));
    if (!uniqueOptionsBetOn.has(selectedOption.id) && uniqueOptionsBetOn.size >= MAX_BETS_PER_MARKET) {
      setBetErrorMsg(`單場賽事最多只能下注 ${MAX_BETS_PER_MARKET} 個不同的選項！`); return;
    }

    setIsSubmitting(true);
    
    const exactLockedOdds = Number(selectedOption.currentOdds || selectedOption.odds || 1);
    const baseWin = amount + Math.floor(amount * exactLockedOdds);
    
    const bonusAmount = hasSanctuaryBonus ? Math.floor(baseWin * 0.01) : 0;
    const potentialWin = baseWin + bonusAmount;
    
    const safeLabel = selectedOption.label || '未命名選項';

    const batch = writeBatch(db);
    const profileRef = doc(db, 'artifacts', appId, 'public', 'data', 'game_profiles', profile.accountId);
    
    batch.update(profileRef, { 
        balance: (profile.balance || 0) - amount
    });

    const betId = `bet_${Date.now()}_${Math.floor(Math.random()*1000)}`;
    const betRef = doc(db, 'artifacts', appId, 'public', 'data', 'game_bets', betId);

    batch.set(betRef, {
      userId: profile.accountId, marketId: selectedMarket.id, marketTitle: selectedMarket.title || '未命名賽事',
      playTypeName: selectedPlayType.name || '未命名玩法', optionId: selectedOption.id, optionLabel: safeLabel,
      lockedOdds: exactLockedOdds, amount: amount, potentialWin: potentialWin, status: 'pending', createdAt: Date.now()
    });
    
    batch.commit().catch(() => showToast('同步連線失敗，請重新整理'));
    
    setSelectedMarket(null); 
    setSelectedOption(null); 
    setBetAmount('');
    setSuccessModal({
        title: '下注成功',
        message: `您已成功投入 ${amount.toLocaleString()} KD！\n已鎖定當前賠率：x${exactLockedOdds.toFixed(2)}\n期待您的精準預測！`
    });
    
    setIsSubmitting(false);
  };

  const confirmPurchase = () => {
    if (!profile || !buyingItem) return;
    if ((profile.balance || 0) < (buyingItem.price || 0)) { showToast('餘額不足！'); setBuyingItem(null); return; }
    if (isSubmitting) return;

    setIsSubmitting(true);
    const newPurchased = [...(profile.purchasedItems || []), buyingItem.id];
    const updates: any = { balance: (profile.balance || 0) - (buyingItem.price || 0), purchasedItems: newPurchased };
    
    updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'game_profiles', profile.accountId), updates).catch(()=>{});
    
    const itemName = buyingItem.name;
    setBuyingItem(null);
    setSuccessModal({
        title: '購買成功',
        message: `您已成功獲得「${itemName}」\n可至背包選擇裝備！`
    });
    setIsSubmitting(false);
  };

  const handleGachaPull = (isFree = false) => {
      if (!profile) return;
      if (!isFree && (profile.balance || 0) < 999) { showToast("餘額不足 999 KD！"); return; }
      if (isSubmitting || isGachaSpinning) return;

      setIsSubmitting(true);
      setIsGachaSpinning(true);

      let newBalance = profile.balance || 0;
      if (!isFree) newBalance -= 999;
      
      setTimeout(() => {
          const roll = Math.random() * 100;
          let updates: any = { balance: newBalance };
          let msg = '';
          let type = '';
          let prizeItem: any = null;

          if (roll < 60) {
              const rareRoll = Math.floor(Math.random() * 5) + 1;
              const curInv = profile.inventory || {};
              if (rareRoll === 1) {
                  const bonus = Math.floor(Math.random() * 401) + 100; 
                  updates.balance += bonus;
                  msg = `✨ 獲得「老闆大岳的錢包」！\n掉出了 ${bonus} KD 幣！(已直接入帳)`;
                  type = 'rare_wallet';
              } else if (rareRoll === 2) {
                  updates['inventory'] = { ...curInv, tteokbokki: (curInv.tteokbokki || 0) + 1 };
                  msg = `🥡 獲得「辣炒年糕」！\n已放入戰績背包，可隨時販售換取 300 KD。`;
                  type = 'rare_item';
              } else if (rareRoll === 3) {
                  msg = `📿 獲得「幸運御守」！\n神明眷顧，獲得一次免費抽獎機會！`;
                  type = 'rare_charm';
              } else if (rareRoll === 4) {
                  updates['inventory'] = { ...curInv, cursed_album: (curInv.cursed_album || 0) + 1 };
                  msg = `📀 獲得「受詛咒的專輯」！\n已放入戰績背包，開啟它將挑戰你的命運...`;
                  type = 'rare_item';
              } else {
                  updates['inventory'] = { ...curInv, binder: (curInv.binder || 0) + 1 };
                  msg = `📒 獲得「遺落的卡冊」！\n已放入戰績背包，可隨時販售換取 500 KD。`;
                  type = 'rare_item';
              }
          } else if (roll < 80) {
              const epicPool = gachaPool.filter(i => typeof i.type === 'string' && i.type === 'epic_tag');
              if (epicPool.length > 0) {
                  const item = epicPool[Math.floor(Math.random() * epicPool.length)];
                  const curPurchased = profile.purchasedItems || [];
                  updates.purchasedItems = [...curPurchased, item.id];
                  msg = `✨ 獲得史詩級炫彩標籤：「${item.name}」！\n已存入戰績背包，可前往市場交易。`;
                  type = 'epic';
                  prizeItem = item;
              } else {
                  updates.balance += 1500;
                  msg = `🎁 史詩獎池尚未準備好，獲得補償金 1,500 KD！`;
                  type = 'compensation';
              }
          } else if (roll < 95) {
              const legPool = gachaPool.filter(i => typeof i.type === 'string' && i.type === 'legendary_avatar');
              if (legPool.length > 0) {
                  const item = legPool[Math.floor(Math.random() * legPool.length)];
                  const curPurchased = profile.purchasedItems || [];
                  updates.purchasedItems = [...curPurchased, item.id];
                  msg = `🔥 獲得傳奇級專屬頭像：「${item.name}」！\n附帶極致特效邊框，已存入戰績背包。`;
                  type = 'legendary';
                  prizeItem = item;
              } else {
                  updates.balance += 3000;
                  msg = `🎁 傳奇獎池尚未準備好，獲得補償金 3,000 KD！`;
                  type = 'compensation';
              }
          } else {
              const sancPool = gachaPool.filter(i => typeof i.type === 'string' && i.type.includes('sanctuary'));
              if (sancPool.length > 0) {
                  const item = sancPool[Math.floor(Math.random() * sancPool.length)];
                  const curPurchased = profile.purchasedItems || [];
                  updates.purchasedItems = [...curPurchased, item.id];
                  msg = `🩸 降臨！獲得聖堂級專屬${item.type.includes('avatar') ? '頭像' : '標籤'}：「${item.name}」！\n深淵的業火已為你點燃。`;
                  type = 'sanctuary';
                  prizeItem = item;
              } else {
                  updates.balance += 5000;
                  msg = `🎁 聖堂獎池尚未準備好，獲得補償金 5,000 KD！`;
                  type = 'compensation';
              }
          }

          updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'game_profiles', profile.accountId), updates).catch(()=>{});
          setIsGachaSpinning(false);
          setGachaResult({ msg, item: prizeItem, type });
          setIsSubmitting(false);

      }, 1500); 
  };

  const handleInventoryAction = (action: string, itemId: string) => {
      if (!profile || isSubmitting) return;
      setIsSubmitting(true);
      const curInv = profile.inventory || {};
      if ((curInv[itemId] || 0) <= 0) { setIsSubmitting(false); return; }

      let updates: any = { inventory: { ...curInv } };
      let modalMsg = '';

      if (action === 'sell') {
          updates.inventory[itemId] -= 1;
          const price = itemId === 'tteokbokki' ? 300 : itemId === 'binder' ? 500 : itemId === 'golden_album' ? 1200 : 0;
          updates.balance = (profile.balance || 0) + price;
          modalMsg = `成功販售道具！獲得 ${price.toLocaleString()} KD幣。`;
      } 
      else if (action === 'open' && itemId === 'cursed_album') {
          updates.inventory[itemId] -= 1;
          const isLucky = Math.random() < 0.5; 
          if (isLucky) {
              updates.inventory['golden_album'] = (updates.inventory['golden_album'] || 0) + 1;
              modalMsg = `✨ 奇蹟發生了！\n強大的執念淨化了詛咒，變成了價值 1,200 KD 的「黃金色的傳奇專輯」！`;
          } else {
              const loss = Math.min(500, profile.balance || 0); 
              updates.balance = (profile.balance || 0) - loss;
              modalMsg = `💀 受到詛咒的反噬...\n一股黑氣撲面而來，你損失了 ${loss} KD 幣！`;
          }
      }

      updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'game_profiles', profile.accountId), updates).catch(()=>{});
      setSuccessModal({ title: action === 'sell' ? '販售成功' : '開啟結果', message: modalMsg });
      setIsSubmitting(false);
  };

  const handleEquipCosmetic = (item: any, isEquipped: boolean) => {
      if (!profile || !item) return;
      const isAv = typeof item.type === 'string' && item.type.includes('avatar');
      const isBg = typeof item.type === 'string' && item.type.includes('background');

      if (isEquipped) {
          updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'game_profiles', profile.accountId), {
              [isAv ? 'equippedAvatar' : isBg ? 'equippedBackground' : 'equippedTag']: null,
              ...(isAv ? { equippedAvatarFrame: null } : {})
          }).catch(()=>{});
          showToast('已卸下');
      } else {
          const updates: any = {};
          if (isAv) {
              updates.equippedAvatar = item.imageUrl;
              updates.equippedAvatarFrame = item.frameStyle || null; 
          } else if (isBg) {
              updates.equippedBackground = item.imageUrl; 
          } else {
              updates.equippedTag = { name: item.name, icon: item.icon || 'star', color: item.color || 'blue', description: item.description || '' };
          }
          updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'game_profiles', profile.accountId), updates).catch(()=>{});
          showToast('裝備成功');
      }
  };
  
  const handleSellToShopClick = (item: any, price: number, level: number) => {
      let msg = '';
      if (level === 2) msg = `商店老闆看到了散發鑽石光芒的史詩級戰利品，商店老闆將給您 ${price.toLocaleString()} 金幣收購此戰利品。注意！售出物品將無法退回！`;
      else if (level === 3) msg = `商店老闆看到了散發金光的傳奇級戰利品，商店老闆將給您 ${price.toLocaleString()} 金幣收購此戰利品。注意！售出物品將無法退回！`;
      else if (level === 4) msg = `商店老闆看到了散發地獄血紅色氣息的聖堂級戰利品，商店老闆將給您 ${price.toLocaleString()} 金幣收購此戰利品。注意！售出物品將無法退回！`;

      setConfirmDialog({
          msg: msg,
          action: () => executeSellToShop(item.id, price)
      });
  };

  const executeSellToShop = async (itemId: string, price: number) => {
      if (isSubmitting || !profile) return;
      setIsSubmitting(true);
      try {
          const curPurchased = [...(profile.purchasedItems || [])];
          const itemIndex = curPurchased.indexOf(itemId);
          if (itemIndex > -1) {
              curPurchased.splice(itemIndex, 1);
              await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'game_profiles', profile.accountId), {
                  purchasedItems: curPurchased,
                  balance: (profile.balance || 0) + price
              });
              showToast(`成功出售給商店，獲得 ${price.toLocaleString()} KD幣！`);
          }
      } catch (e) {
          showToast('出售失敗，請確認網路狀態');
      }
      setIsSubmitting(false);
  };

  const handleListMarketItem = async (itemId: string, type: 'sell' | 'trade_specific' | 'trade_open', price?: number, targetItemId?: string, listerExtraGold: number = 0) => {
    if (isSubmitting || !profile) return;
    if (profile.balance < listerExtraGold) { showToast('餘額不足以支付加碼金！'); return; }

    setIsSubmitting(true);
    try {
        const curPurchased = [...(profile.purchasedItems || [])];
        const itemIndex = curPurchased.indexOf(itemId);
        if (itemIndex > -1) {
            curPurchased.splice(itemIndex, 1);
            
            const listingId = `list_${Date.now()}_${profile.accountId}`;
            const batch = writeBatch(db);
            
            batch.update(doc(db, 'artifacts', appId, 'public', 'data', 'game_profiles', profile.accountId), {
                purchasedItems: curPurchased,
                balance: profile.balance - listerExtraGold
            });
            
            batch.set(doc(db, 'artifacts', appId, 'public', 'data', 'game_market_listings', listingId), {
                sellerId: profile.accountId,
                itemId: itemId,
                type: type,
                price: price || 0,
                targetItemId: targetItemId || null,
                listerExtraGold: listerExtraGold,
                createdAt: Date.now(),
                expiresAt: Date.now() + (48 * 60 * 60 * 1000),
                status: 'active'
            });

            await batch.commit();
            showToast('成功刊登至市場！');
            setShowMarketListModal(null);
            setSelectingTargetItem(false);
        }
    } catch (error) {
        showToast('上架失敗');
    }
    setIsSubmitting(false);
  };

  const handleBuyMarketItem = async (listing: any) => {
      if (isSubmitting || !profile) return;
      if (profile.balance < listing.price) { showToast('餘額不足！'); return; }
      if (listing.sellerId === profile.accountId) { showToast('不能買自己的商品'); return; } 
      
      setIsSubmitting(true);
      try {
          const itemData = [...shopItems, ...gachaPool].find(i => i.id === listing.itemId);
          const batch = writeBatch(db);
          
          batch.update(doc(db, 'artifacts', appId, 'public', 'data', 'game_profiles', profile.accountId), {
              balance: profile.balance - listing.price,
              purchasedItems: [...(profile.purchasedItems || []), listing.itemId]
          });
          
          const sellerRef = doc(db, 'artifacts', appId, 'public', 'data', 'game_profiles', listing.sellerId);
          const sellerSnap = await getDoc(sellerRef);
          if (sellerSnap.exists()) {
              const sellerData = sellerSnap.data();
              const newEscrow = {
                  id: `escrow_${Date.now()}_${Math.random()}`,
                  type: 'sell_success',
                  itemName: itemData?.name || '未知商品',
                  amount: listing.price,
                  actor: `${profile.nickname}#${profile.accountId}`,
                  createdAt: Date.now()
              };
              batch.update(sellerRef, { escrow: [...(sellerData.escrow || []), newEscrow] });
          }
          
          batch.update(doc(db, 'artifacts', appId, 'public', 'data', 'game_market_listings', listing.id), {
              status: 'completed', buyerId: profile.accountId, completedAt: Date.now()
          });

          await batch.commit();
          setSuccessModal({ title: '交易成功', message: `您已成功花費 ${listing.price.toLocaleString()} KD 購買該道具！\n款項已發送至賣方的託管中心。` });
      } catch (error) { showToast('交易失敗，可能已被買走'); }
      setIsSubmitting(false);
  };

  const handleProposeTrade = async (listing: any, offerItemId: string, extraGold: number) => {
      if (isSubmitting || !profile) return;
      if (profile.balance < extraGold) { showToast('餘額不足以支付加碼金！'); return; }

      if (profile.tradeCooldowns && profile.tradeCooldowns[listing.id] > Date.now()) {
          const leftMins = Math.ceil((profile.tradeCooldowns[listing.id] - Date.now()) / 60000);
          showToast(`您剛取消過此交易，無法造成賣家困擾！冷卻剩餘 ${leftMins} 分鐘`);
          return; 
      }

      setIsSubmitting(true);
      try {
          const curPurchased = [...(profile.purchasedItems || [])];
          const itemIndex = curPurchased.indexOf(offerItemId);
          if (itemIndex > -1) {
              curPurchased.splice(itemIndex, 1);
              const batch = writeBatch(db);
              const offerItemData = [...shopItems, ...gachaPool].find(i => i.id === offerItemId);

              if (listing.type === 'trade_specific' && offerItemId === listing.targetItemId) {
                  batch.update(doc(db, 'artifacts', appId, 'public', 'data', 'game_profiles', profile.accountId), {
                      purchasedItems: [...curPurchased, listing.itemId],
                      balance: profile.balance - extraGold
                  });

                  const listerRef = doc(db, 'artifacts', appId, 'public', 'data', 'game_profiles', listing.sellerId);
                  const listerSnap = await getDoc(listerRef);
                  if (listerSnap.exists()) {
                      const listerData = listerSnap.data();
                      const newEscrow = {
                          id: `escrow_${Date.now()}_${Math.random()}`,
                          type: 'trade_success',
                          itemName: offerItemData?.name || '指定道具',
                          itemId: offerItemId,
                          amount: extraGold,
                          actor: `${profile.nickname}#${profile.accountId}`,
                          createdAt: Date.now()
                      };
                      batch.update(listerRef, { escrow: [...(listerData.escrow || []), newEscrow] });
                  }

                  batch.update(doc(db, 'artifacts', appId, 'public', 'data', 'game_market_listings', listing.id), { status: 'completed', buyerId: profile.accountId, completedAt: Date.now() });

                  await batch.commit();
                  showToast('指定交換已立刻生效！');
                  setShowOfferModal(null);
              } else {
                  const offerId = `offer_${Date.now()}_${profile.accountId}`;
                  batch.update(doc(db, 'artifacts', appId, 'public', 'data', 'game_profiles', profile.accountId), {
                      purchasedItems: curPurchased,
                      balance: profile.balance - extraGold
                  });
                  
                  batch.set(doc(db, 'artifacts', appId, 'public', 'data', 'game_market_offers', offerId), {
                      listingId: listing.id,
                      proposerId: profile.accountId,
                      offerItemId: offerItemId,
                      extraGold: extraGold,
                      status: 'pending',
                      createdAt: Date.now()
                  });

                  await batch.commit();
                  showToast('已送出交換提案！');
                  setShowOfferModal(null);
              }
          }
      } catch(e) { showToast('提案失敗'); }
      setIsSubmitting(false);
  };

  const handleAcceptTrade = async (offer: any, listing: any) => {
      if (isSubmitting || !profile) return;
      setIsSubmitting(true);
      try {
          const batch = writeBatch(db);
          const listerItemData = [...shopItems, ...gachaPool].find(i => i.id === listing.itemId);
          
          batch.update(doc(db, 'artifacts', appId, 'public', 'data', 'game_profiles', profile.accountId), {
              purchasedItems: [...(profile.purchasedItems || []), offer.offerItemId],
              balance: (profile.balance || 0) + offer.extraGold
          });

          const proposerRef = doc(db, 'artifacts', appId, 'public', 'data', 'game_profiles', offer.proposerId);
          const proposerSnap = await getDoc(proposerRef);
          if (proposerSnap.exists()) {
              const proposerData = proposerSnap.data();
              const newEscrow = {
                  id: `escrow_${Date.now()}_${Math.random()}`,
                  type: 'trade_success',
                  itemName: listerItemData?.name || '交換道具',
                  itemId: listing.itemId,
                  amount: listing.listerExtraGold || 0,
                  actor: `${profile.nickname}#${profile.accountId}`,
                  createdAt: Date.now()
              };
              batch.update(proposerRef, { escrow: [...(proposerData.escrow || []), newEscrow] });
          }

          batch.update(doc(db, 'artifacts', appId, 'public', 'data', 'game_market_listings', listing.id), { status: 'completed', buyerId: offer.proposerId, completedAt: Date.now() });
          batch.update(doc(db, 'artifacts', appId, 'public', 'data', 'game_market_offers', offer.id), { status: 'accepted' });

          const otherOffers = marketOffers.filter(o => o.listingId === listing.id && o.id !== offer.id && o.status === 'pending');
          for (const other of otherOffers) {
              batch.update(doc(db, 'artifacts', appId, 'public', 'data', 'game_market_offers', other.id), { status: 'rejected' });
              const otherRef = doc(db, 'artifacts', appId, 'public', 'data', 'game_profiles', other.proposerId);
              const otherSnap = await getDoc(otherRef);
              if (otherSnap.exists()) {
                  const oData = otherSnap.data();
                  const offerItemData = [...shopItems, ...gachaPool].find(i => i.id === other.offerItemId);
                  const rejectEscrow = {
                      id: `escrow_${Date.now()}_${Math.random()}`,
                      type: 'trade_reject',
                      itemName: offerItemData?.name || '未知提案道具',
                      itemId: other.offerItemId,
                      amount: other.extraGold,
                      actor: `${profile.nickname}#${profile.accountId}`,
                      createdAt: Date.now()
                  };
                  batch.update(otherRef, { escrow: [...(oData.escrow || []), rejectEscrow] });
              }
          }
          await batch.commit();
          showToast('已接受交換！');
          setViewingOffersFor(null);
      } catch (e) { showToast('處理失敗'); }
      setIsSubmitting(false);
  };

  const handleRejectOffer = async (offer: any) => {
      if (isSubmitting || !profile) return;
      setIsSubmitting(true);
      try {
          const batch = writeBatch(db);
          batch.update(doc(db, 'artifacts', appId, 'public', 'data', 'game_market_offers', offer.id), { status: 'rejected' });
          
          const proposerRef = doc(db, 'artifacts', appId, 'public', 'data', 'game_profiles', offer.proposerId);
          const pSnap = await getDoc(proposerRef);
          if (pSnap.exists()) {
              const pData = pSnap.data();
              const offerItemData = [...shopItems, ...gachaPool].find(i => i.id === offer.offerItemId);
              const rejectEscrow = {
                  id: `escrow_${Date.now()}_${Math.random()}`,
                  type: 'trade_reject',
                  itemName: offerItemData?.name || '未知提案道具',
                  itemId: offer.offerItemId,
                  amount: offer.extraGold,
                  actor: `${profile.nickname}#${profile.accountId}`,
                  createdAt: Date.now()
              };
              batch.update(proposerRef, { escrow: [...(pData.escrow || []), rejectEscrow] });
          }
          await batch.commit();
          showToast('已婉拒該提案');
      } catch(e) { showToast('處理失敗'); }
      setIsSubmitting(false);
  };

  const handleCancelOffer = async (offer: any) => {
      if (isSubmitting || !profile) return;
      setIsSubmitting(true);
      try {
          const batch = writeBatch(db);
          batch.delete(doc(db, 'artifacts', appId, 'public', 'data', 'game_market_offers', offer.id));
          
          batch.update(doc(db, 'artifacts', appId, 'public', 'data', 'game_profiles', profile.accountId), {
              purchasedItems: [...(profile.purchasedItems || []), offer.offerItemId],
              balance: (profile.balance || 0) + offer.extraGold,
              tradeCooldowns: {
                  ...(profile.tradeCooldowns || {}),
                  [offer.listingId]: Date.now() + (3 * 60 * 60 * 1000)
              }
          });
          
          await batch.commit();
          showToast('已取消提案，並進入 3 小時冷卻期。');
      } catch(e) { showToast('取消失敗'); }
      setIsSubmitting(false);
  };

  const handleClaimEscrow = async (escrowRecord: any) => {
      if (isSubmitting || !profile) return;
      setIsSubmitting(true);
      try {
          const newEscrowList = (profile.escrow || []).filter((e: any) => e.id !== escrowRecord.id);
          const updates: any = { escrow: newEscrowList };
          
          if (escrowRecord.amount > 0) updates.balance = (profile.balance || 0) + escrowRecord.amount;
          if (escrowRecord.itemId) updates.purchasedItems = [...(profile.purchasedItems || []), escrowRecord.itemId];
          
          await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'game_profiles', profile.accountId), updates);
          showToast('領取成功！');
      } catch(e) { showToast('領取失敗'); }
      setIsSubmitting(false);
  };

  const handleCancelListing = async (listing: any) => {
      if (isSubmitting || !profile) return;
      setIsSubmitting(true);
      try {
          const batch = writeBatch(db);
          batch.update(doc(db, 'artifacts', appId, 'public', 'data', 'game_market_listings', listing.id), { status: 'cancelled' });
          
          batch.update(doc(db, 'artifacts', appId, 'public', 'data', 'game_profiles', profile.accountId), {
              purchasedItems: [...(profile.purchasedItems || []), listing.itemId],
              balance: (profile.balance || 0) + (listing.listerExtraGold || 0)
          });
          
          const pendingOffers = marketOffers.filter(o => o.listingId === listing.id && o.status === 'pending');
          for (const offer of pendingOffers) {
              batch.update(doc(db, 'artifacts', appId, 'public', 'data', 'game_market_offers', offer.id), { status: 'rejected' });
              const proposerRef = doc(db, 'artifacts', appId, 'public', 'data', 'game_profiles', offer.proposerId);
              const pSnap = await getDoc(proposerRef);
              if (pSnap.exists()) {
                  const pData = pSnap.data();
                  const offerItemData = [...shopItems, ...gachaPool].find(i => i.id === offer.offerItemId);
                  const rejectEscrow = {
                      id: `escrow_${Date.now()}_${Math.random()}`,
                      type: 'trade_reject',
                      itemName: offerItemData?.name || '未知提案道具',
                      itemId: offer.offerItemId,
                      amount: offer.extraGold,
                      actor: '系統取消',
                      createdAt: Date.now()
                  };
                  batch.update(proposerRef, { escrow: [...(pData.escrow || []), rejectEscrow] });
              }
          }
          await batch.commit();
          showToast('已下架並退回背包');
      } catch (e) { showToast('下架失敗'); }
      setIsSubmitting(false);
  };

  const activeListings = useMemo(() => marketListings.filter(l => l.status === 'active' && l.expiresAt > Date.now()), [marketListings]);

  const handleAdminCreateMarket = () => {
    if (!newMarketTitle.trim() || newMarketPlayTypes.length === 0) { showToast('標題與玩法不可為空'); return; }
    const marketId = `market_${Date.now()}`;
    setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'game_markets', marketId), {
      title: newMarketTitle, isLocked: false, isDynamic: newMarketIsDynamic, playTypes: newMarketPlayTypes, createdAt: Date.now()
    }).then(() => { showToast('賽事發布成功！'); setNewMarketTitle(''); }).catch(() => showToast('發布失敗'));
  };

  const confirmResolveMarket = async () => {
    if (!resolvingMarket) return;
    try {
      const batch = writeBatch(db);
      const marketBets = allBets.filter(b => b.marketId === resolvingMarket.id && b.status === 'pending');
      const userWinnings: Record<string, number> = {}; 
      
      marketBets.forEach(bet => {
        const betRef = doc(db, 'artifacts', appId, 'public', 'data', 'game_bets', bet.id);
        if (winningOptions.includes(bet.optionId)) {
          batch.update(betRef, { status: 'won' });
          userWinnings[bet.userId] = (userWinnings[bet.userId] || 0) + (bet.potentialWin || 0);
        } else {
          batch.update(betRef, { status: 'lost' });
        }
      });
      
      Object.keys(userWinnings).forEach(userId => {
        const u = allUsers.find(user => user.accountId === userId);
        if (u) {
          const userRef = doc(db, 'artifacts', appId, 'public', 'data', 'game_profiles', userId);
          batch.update(userRef, { balance: (u.balance || 0) + (userWinnings[userId] || 0) });
        }
      });
      
      const marketRef = doc(db, 'artifacts', appId, 'public', 'data', 'game_markets', resolvingMarket.id);
      batch.update(marketRef, { isLocked: true, hidden: true });
      await batch.commit();
      
      showToast('開獎與派彩完成！'); setResolvingMarket(null); setWinningOptions([]);
    } catch(e) { showToast('派彩失敗'); }
  };

  const confirmCreateShopItem = () => {
    if (!shopItemName.trim() || (!isGachaItem && !shopItemPrice)) return;
    
    const isAv = typeof shopItemType === 'string' && shopItemType.includes('avatar');
    const isTg = typeof shopItemType === 'string' && shopItemType.includes('tag');
    const isBg = typeof shopItemType === 'string' && shopItemType.includes('background');

    if ((isAv || isBg) && !shopItemUrl.trim()) { showToast('請輸入圖片網址'); return; }
    
    const targetCollection = isGachaItem ? 'game_gacha_pool' : 'game_shop';
    const payload: any = {
      type: shopItemType, name: shopItemName, 
      imageUrl: (isAv || isBg) ? shopItemUrl : null,
      icon: isTg ? (customIconInput.trim() || shopItemIcon) : null,
      color: isTg ? shopItemColor : null,
      description: shopItemDesc.trim(), 
      createdAt: Date.now()
    };

    if (isGachaItem && shopItemType === 'legendary_avatar') payload.frameStyle = shopItemFrame;
    if (isGachaItem && shopItemType === 'sanctuary_avatar') payload.frameStyle = shopItemFrame;

    if (!isGachaItem) payload.price = parseInt(shopItemPrice) || 0;

    addDoc(collection(db, 'artifacts', appId, 'public', 'data', targetCollection), payload).then(() => {
      showToast(isGachaItem ? '盲盒獎池建立成功' : '一般商品上架成功'); 
      setShowShopModal(false); 
      setShopItemName(''); setShopItemPrice(''); setShopItemUrl(''); setShopItemDesc(''); setCustomIconInput('');
    }).catch(() => showToast('上傳失敗'));
  };

  const handleAddIdolToRoster = () => {
      if (!newIdolName.trim()) { showToast('請輸入選手名稱'); return; }
      addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'game_roster'), {
          name: newIdolName.trim(), group: newIdolGroup.trim() || '未分類', createdAt: Date.now()
      }).then(() => { showToast('已加入名冊'); setNewIdolName(''); }).catch(() => showToast('加入名冊失敗'));
  };

  const handleAddPreset = (preset: any) => {
      const deepCopiedOptions = (preset.options || []).map((opt: any, idx: number) => ({ ...opt, id: `opt_${Date.now()}_${idx}` }));
      setNewMarketPlayTypes([...newMarketPlayTypes, { id: `pt_${Date.now()}`, name: preset.name, options: deepCopiedOptions }]);
  };

  const handleLoadFullRoster = (ptIdx: number) => {
      if (!idolRoster || idolRoster.length === 0) { showToast('名冊為空！'); return; }
      const n = [...newMarketPlayTypes];
      const currentOpts = n[ptIdx].options || [];
      const newOptsFromRoster = idolRoster.map((idol, idx) => ({ id: `opt_${Date.now()}_r${idx}`, label: idol.group !== '未分類' ? `${idol.name}|${idol.group}` : idol.name, odds: 2.0 }));
      if (currentOpts.length === 1 && currentOpts[0].label === '') n[ptIdx].options = newOptsFromRoster;
      else n[ptIdx].options = [...currentOpts, ...newOptsFromRoster];
      setNewMarketPlayTypes(n);
      showToast(`已載入 ${idolRoster.length} 名選手`);
  };

  const handleDeleteMarketAndRefund = async (marketId: string) => {
      try {
          const batch = writeBatch(db);
          const pendingBetsToRefund = allBets.filter(b => b.marketId === marketId && b.status === 'pending');
          const userRefunds: Record<string, number> = {};

          pendingBetsToRefund.forEach(bet => { userRefunds[bet.userId] = (userRefunds[bet.userId] || 0) + (bet.amount || 0); });

          const allBetsForThisMarket = allBets.filter(b => b.marketId === marketId);
          allBetsForThisMarket.forEach(bet => { batch.delete(doc(db, 'artifacts', appId, 'public', 'data', 'game_bets', bet.id)); });

          Object.keys(userRefunds).forEach(userId => {
              const u = allUsers.find(user => user.accountId === userId);
              if (u) { batch.update(doc(db, 'artifacts', appId, 'public', 'data', 'game_profiles', userId), { balance: (u.balance || 0) + userRefunds[userId] }); }
          });
          batch.delete(doc(db, 'artifacts', appId, 'public', 'data', 'game_markets', marketId));
          await batch.commit();
          showToast(`已刪除賽事並退還注金！`);
      } catch (e) { showToast('刪除發生錯誤！'); }
  };

  // ==========================================
  // UI 渲染
  // ==========================================
  if (isAuthLoading) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center text-pink-500 font-bold space-y-4">
        <Flame className="w-12 h-12 animate-pulse" />
        <div>同步雲端資料中...</div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-4 text-white relative">
        <div className="bg-slate-800 p-8 rounded-2xl shadow-2xl max-w-md w-full border border-pink-500/30 text-center relative">
          <Flame className="w-16 h-16 text-pink-500 mx-auto mb-4 animate-pulse" />
          <h1 className="text-3xl font-bold mb-2 text-transparent bg-clip-text bg-gradient-to-r from-pink-400 to-purple-500">
            3rd KDC 星光競猜
          </h1>
          <p className="text-slate-400 text-sm mb-6">參與偶像預測，爭奪財富榜首！</p>
          
          <div className="flex bg-slate-700 p-1 rounded-lg mb-6">
            <button onClick={() => {setAuthMode('register'); setAuthError('');}} className={`flex-1 py-2 rounded-md text-sm font-bold transition ${authMode === 'register' ? 'bg-pink-600 text-white shadow' : 'text-slate-400'}`}>新玩家註冊</button>
            <button onClick={() => {setAuthMode('login'); setAuthError('');}} className={`flex-1 py-2 rounded-md text-sm font-bold transition ${authMode === 'login' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400'}`}>老玩家登入</button>
          </div>

          <div className="space-y-4 text-left">
            {authMode === 'register' ? (
              <>
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">設定您的暱稱</label>
                  <input type="text" value={regNickname} onChange={e => setRegNickname(e.target.value)} maxLength={10} className="w-full bg-slate-900 border border-slate-600 rounded p-3 text-white outline-none focus:border-pink-500" placeholder="例如：星光王大明"/>
                </div>
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">設定登入密碼 (重要，遺失無法找回)</label>
                  <input type="password" value={regPassword} onChange={e => setRegPassword(e.target.value)} className="w-full bg-slate-900 border border-slate-600 rounded p-3 text-white outline-none focus:border-pink-500" placeholder="自訂密碼"/>
                </div>
                <button onClick={handleRegister} className="w-full bg-pink-600 hover:bg-pink-500 py-3 rounded-lg font-bold shadow-lg transition mt-2">
                  註冊並領取 10,000 KD幣
                </button>
              </>
            ) : (
              <>
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">請輸入您的 6 位數帳號</label>
                  <input type="text" value={loginId} onChange={e => setLoginId(e.target.value)} className="w-full bg-slate-900 border border-slate-600 rounded p-3 text-white outline-none focus:border-indigo-500" placeholder="例: 123456"/>
                </div>
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">輸入密碼</label>
                  <input type="password" value={loginPassword} onChange={e => setLoginPassword(e.target.value)} className="w-full bg-slate-900 border border-slate-600 rounded p-3 text-white outline-none focus:border-indigo-500" placeholder="密碼"/>
                </div>
                <button onClick={handleLogin} className="w-full bg-indigo-600 hover:bg-indigo-500 py-3 rounded-lg font-bold shadow-lg transition mt-2">登入遊戲</button>
              </>
            )}
            {authError && <div className="text-red-400 text-sm bg-red-900/20 p-2 rounded text-center">{authError}</div>}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 pb-28 font-sans">
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes sweep { 0% { transform: translateX(-100%) skewX(-15deg); } 50%, 100% { transform: translateX(250%) skewX(-15deg); } }
        .bling-tag { position: relative; overflow: visible; }
        .bling-effect { position: absolute; top: 0; left: 0; right: 0; bottom: 0; pointer-events: none; overflow: hidden; border-radius: inherit; z-index: 0; }
        .bling-effect::after { content: ''; position: absolute; top: 0; left: -20%; width: 40%; height: 100%; background: linear-gradient(90deg, transparent, rgba(255,255,255,0.9), transparent); animation: sweep 1.5s infinite ease-in-out; }
        
        /* 🔥 新增：三種聖堂特效光芒 (紅、靛、白) */
        @keyframes demonic-glow-red { 0%, 100% { filter: drop-shadow(0 0 10px rgba(220,38,38,0.5)) brightness(1); } 50% { filter: drop-shadow(0 0 25px rgba(255,20,20,1)) brightness(1.2); } }
        @keyframes intense-flicker-red { 0%, 100% { opacity: 0.3; box-shadow: 0 0 20px #dc2626; transform: scale(0.95); } 50% { opacity: 0.8; box-shadow: 0 0 40px #ef4444, 0 0 60px #ef4444; transform: scale(1.05); } }

        @keyframes demonic-glow-indigo { 0%, 100% { filter: drop-shadow(0 0 10px rgba(79,70,229,0.5)) brightness(1); } 50% { filter: drop-shadow(0 0 25px rgba(129,140,248,1)) brightness(1.2); } }
        @keyframes intense-flicker-indigo { 0%, 100% { opacity: 0.3; box-shadow: 0 0 20px #4f46e5; transform: scale(0.95); } 50% { opacity: 0.8; box-shadow: 0 0 40px #818cf8, 0 0 60px #818cf8; transform: scale(1.05); } }

        @keyframes demonic-glow-white { 0%, 100% { filter: drop-shadow(0 0 10px rgba(255,255,255,0.5)) brightness(1); } 50% { filter: drop-shadow(0 0 25px rgba(255,255,255,1)) brightness(1.2); } }
        @keyframes intense-flicker-white { 0%, 100% { opacity: 0.3; box-shadow: 0 0 20px #ffffff; transform: scale(0.95); } 50% { opacity: 0.8; box-shadow: 0 0 40px #ffffff, 0 0 60px #ffffff; transform: scale(1.05); } }

        .sanctuary-tag { clip-path: polygon(8px 0, 100% 0, calc(100% - 8px) 100%, 0 100%); animation: demonic-glow-red 0.8s infinite alternate !important; border: 1px solid #ef4444 !important; }
        .sanctuary-tag-indigo { clip-path: polygon(8px 0, 100% 0, calc(100% - 8px) 100%, 0 100%); animation: demonic-glow-indigo 0.8s infinite alternate !important; border: 1px solid #818cf8 !important; background: linear-gradient(135deg, rgba(30, 27, 75, 0.9), rgba(49, 46, 129, 0.8)); text-shadow: 0 0 5px rgba(129,140,248,0.8); }

        @keyframes intense-flicker { 0%, 100% { opacity: 0.3; box-shadow: 0 0 20px #dc2626; transform: scale(0.95); } 50% { opacity: 0.8; box-shadow: 0 0 40px #ef4444, 0 0 60px #ef4444; transform: scale(1.05); } }
        @keyframes extreme-shake { 0%, 100% { transform: translate(0, 0) rotate(0deg); } 10%, 30%, 50%, 70%, 90% { transform: translate(-3px, 2px) rotate(-1deg); } 20%, 40%, 60%, 80% { transform: translate(3px, -2px) rotate(1deg); } }
        .gacha-sanctuary-modal { animation: extreme-shake 0.5s ease-in-out; }
        .no-scrollbar::-webkit-scrollbar { display: none; } .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}} />

      {toastMsg && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 bg-green-600 text-white px-4 py-2 rounded-full shadow-2xl z-[70] font-bold text-sm animate-in slide-in-from-top-4 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> {toastMsg}
        </div>
      )}

      {/* 🌟 增加 Navbar 層級避免捲動時被覆蓋 */}
      <header className="bg-slate-800 border-b border-slate-700 sticky top-0 z-[60] shadow-md">
        <div className="max-w-md mx-auto px-4 py-2 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <UserAvatar p={profile} size="w-8 h-8" />
            <div>
              <div className="font-bold text-sm tracking-wider leading-tight text-transparent bg-clip-text bg-gradient-to-r from-pink-400 to-purple-400">3rd KDC 競猜</div>
              <div className="text-[10px] text-green-400 flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>已連線 (房號: {appId.slice(-4)})</div>
            </div>
          </div>
          <div className="flex flex-col items-end">
            <button className="text-[10px] text-slate-400 hover:text-white underline outline-none" onClick={handleLogout}>登出 #{profile.accountId}</button>
            <div className="flex items-center gap-1 text-yellow-400 font-bold bg-slate-900 px-2 py-0.5 rounded border border-yellow-500/30 text-sm mt-0.5">
              <Coins className="w-3.5 h-3.5" /> {Number(profile?.balance || 0).toLocaleString()}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-md mx-auto p-4 space-y-6">
        
        {/* === 大廳 === */}
        {activeTab === 'markets' && (
          <div className="space-y-4 animate-in fade-in">
            {calculatedMarkets.filter(m => !m.hidden).map((market, mIdx) => (
              <div key={market.id || `m_${mIdx}`} className="bg-slate-800 rounded-xl overflow-hidden border border-slate-700 shadow-sm relative">
                {market.isLocked && (
                  <div className="absolute top-0 right-0 bg-red-600 text-white text-[10px] font-bold px-2 py-1 rounded-bl-lg shadow-md z-10 flex items-center gap-1"><Lock className="w-3 h-3"/> 已封盤</div>
                )}
                <div className="p-4">
                  <div className="flex justify-between items-start mb-3">
                    <h3 className={`font-bold pr-14 ${market.isLocked ? 'text-slate-400' : 'text-white'}`}>{market.title}</h3>
                    {market.isDynamic && <span className="absolute top-4 right-4 text-[10px] bg-indigo-900/50 text-indigo-300 border border-indigo-500/30 px-1.5 py-0.5 rounded flex items-center gap-1"><Activity className="w-3 h-3"/> 浮動盤口</span>}
                  </div>

                  <button onClick={() => setExpandedMarkets(p => ({ ...p, [market.id]: !p[market.id] }))} className="w-full bg-slate-700/50 hover:bg-slate-700 text-slate-300 text-sm py-2 rounded-lg flex items-center justify-center gap-2 transition">
                    {expandedMarkets[market.id] ? <ChevronUp className="w-4 h-4"/> : <ChevronDown className="w-4 h-4"/>}
                    {expandedMarkets[market.id] ? '收合玩法' : '查看並選擇玩法'}
                  </button>

                  {expandedMarkets[market.id] && (
                    <div className="mt-3 space-y-4 animate-in slide-in-from-top-2">
                      {(market.playTypes || []).map((pt: any, ptIdx: number) => (
                        <div key={pt.id || `pt_${ptIdx}`} className="bg-slate-900/50 rounded-lg p-3 border border-slate-700/50">
                          <div className="text-xs font-bold text-pink-400 mb-2 pb-1 border-b border-slate-700/50">{pt.name}</div>
                          <div className="grid grid-cols-2 gap-2">
                            {(pt.options || []).map((opt: any, optIdx: number) => {
                              const exactOdds = Number(opt.currentOdds || opt.odds || 1);
                              return (
                              <button key={opt.id || `opt_${optIdx}`} disabled={market.isLocked} onClick={() => { setSelectedMarket(market); setSelectedPlayType(pt); setSelectedOption(opt); setBetAmount(''); setBetErrorMsg(''); }} className="flex flex-col items-center justify-center p-2 rounded bg-slate-700 hover:bg-slate-600 border border-transparent hover:border-pink-500 transition-all text-xs group disabled:opacity-50 relative overflow-hidden">
                                <span className="mb-1 text-slate-200 w-full text-center"><IdolLabelRenderer label={opt.label} /></span>
                                <span className="text-yellow-400 font-bold mt-1">x {exactOdds.toFixed(2)}</span>
                                {market.isDynamic && opt.currentOdds && Number(opt.currentOdds) < Number(opt.odds) && <div className="absolute top-0 right-0 w-1.5 h-1.5 bg-red-500 rounded-bl-sm"></div>}
                                {market.isDynamic && opt.currentOdds && Number(opt.currentOdds) > Number(opt.odds) && <div className="absolute top-0 right-0 w-1.5 h-1.5 bg-green-500 rounded-bl-sm"></div>}
                              </button>
                            )})}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {markets.filter(m => !m.hidden).length === 0 && <div className="text-center py-10 text-slate-500">目前沒有進行中的賽事</div>}
          </div>
        )}

        {/* === 我的注單 === */}
        {activeTab === 'myBets' && (
          <div className="space-y-4 animate-in fade-in">
            {myBets.map((bet, bIdx) => (
              <div key={bet.id || `b_${bIdx}`} className={`p-4 rounded-xl border relative overflow-hidden ${bet.status === 'pending' ? 'bg-slate-800 border-slate-700' : bet.status === 'won' ? 'bg-green-900/20 border-green-500/30' : 'bg-red-900/10 border-red-900/30 opacity-70'}`}>
                <div className={`absolute top-0 right-0 text-xs px-3 py-1 rounded-bl-lg font-bold flex items-center gap-1 ${bet.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400' : bet.status === 'won' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                  {bet.status === 'pending' ? <><Clock className="w-3 h-3"/> 待開獎</> : bet.status === 'won' ? '🎉 已中獎' : '未中獎'}
                </div>
                <div className="text-xs text-slate-400 mb-1">{bet.playTypeName}</div>
                <h3 className="font-bold text-sm mb-3 pr-16 text-white">{bet.marketTitle}</h3>
                <div className="bg-slate-900/50 rounded-lg p-3 flex justify-between items-center border border-slate-700/50">
                  <div><div className="text-[10px] text-slate-500 mb-1">你的預測</div><div className="font-bold text-pink-400 text-sm"><IdolLabelRenderer label={bet.optionLabel} /></div></div>
                  <div className="text-right"><div className="text-[10px] text-slate-500 mb-1">預期拿回</div><div className="font-bold text-yellow-400 text-sm">{Number(bet.potentialWin || 0).toLocaleString()}</div></div>
                </div>
                <div className="mt-3 text-[10px] text-slate-500 flex justify-between">
                  <span>本金: {Number(bet.amount || 0).toLocaleString()} <span className="opacity-50">(x{bet.lockedOdds})</span></span>
                  <span>{bet.createdAt ? new Date(bet.createdAt).toLocaleString('zh-TW', { month: '2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit' }) : ''}</span>
                </div>
              </div>
            ))}
            {myBets.length === 0 && <div className="text-center py-10 text-slate-500">尚未下注</div>}
          </div>
        )}

        {/* === 排行榜 === */}
        {activeTab === 'leaderboard' && (
          <div className="space-y-4 animate-in fade-in">
            <div className="bg-gradient-to-r from-yellow-900 to-amber-900 rounded-xl p-5 shadow-lg border border-yellow-500/30 text-center relative overflow-hidden">
              <Trophy className="absolute -right-4 -bottom-4 w-24 h-24 text-yellow-500/20" />
              <h2 className="font-bold text-xl text-yellow-400 mb-1 flex items-center justify-center gap-2"><Trophy className="w-5 h-5" /> 財富排行榜</h2>
              <p className="text-xs text-yellow-200">結算時前四名將獲得獨家神秘獎勵 🎁</p>
            </div>

            <div className="bg-slate-800 rounded-xl border border-slate-700">
              {leaderboard.map((u, index) => (
                <div key={u.accountId || index} className="relative overflow-visible first:rounded-t-xl last:rounded-b-xl flex items-center justify-between p-4 border-b border-slate-700/50 last:border-0">
                  <div className="flex items-center gap-4 cursor-pointer group flex-1 min-w-0" onClick={() => setViewedUserStats(u)}>
                    <div className="relative shrink-0">
                      <UserAvatar p={u} size="w-10 h-10" />
                      <div className={`absolute -top-1 -right-2 w-5 h-5 rounded-full flex items-center justify-center font-bold text-[10px] shadow-sm z-30 ${index === 0 ? 'bg-yellow-400 text-yellow-900 shadow-[0_0_10px_rgba(250,204,21,0.5)]' : index === 1 ? 'bg-slate-300 text-slate-800' : index === 2 ? 'bg-amber-600 text-white' : 'bg-slate-700 text-slate-300 border border-slate-600'}`}>
                        {index + 1}
                      </div>
                    </div>
                    <div className="flex-1 min-w-0 ml-1">
                      <div className="font-bold text-sm text-white flex items-center gap-1.5 flex-wrap">
                        {getFullDisplayName(u)}
                        {u.equippedTitle && (
                           <div className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-sm text-[10px] font-bold tracking-wider shadow-sm ${getLevelStyle(u.equippedTitle.level)}`}>
                              <Crown className="w-3 h-3 opacity-70"/> {u.equippedTitle.name}
                           </div>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="font-mono font-bold text-yellow-400 text-sm whitespace-nowrap pl-2 shrink-0">{Number(u.balance || 0).toLocaleString()}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* === 戰績 (純個人資訊展示) === */}
        {activeTab === 'stats' && (
          <div className="space-y-6 animate-in fade-in pb-4 mt-2">
            <div className="bg-slate-800 rounded-xl p-6 pt-12 border border-slate-700 text-center relative overflow-hidden shadow-xl mt-4">
              
              {/* 🌟 個人專屬背景圖層 */}
              {profile.equippedBackground && (
                  <div className="absolute inset-0 z-0 pointer-events-none">
                      <div className="absolute inset-0 bg-cover bg-center opacity-40 mix-blend-screen" style={{ backgroundImage: `url(${profile.equippedBackground})` }} />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/80 to-transparent"></div>
                  </div>
              )}

              {/* 🌟 稱號釘在最頂端 */}
              {profile.equippedTitle && (
                  <div className="absolute top-2 left-1/2 -translate-x-1/2 z-20 w-max">
                      <div className={`inline-flex items-center gap-1 px-3 py-0.5 rounded-full text-[10px] font-bold tracking-wider shadow-lg ${getLevelStyle(profile.equippedTitle.level)}`}>
                          <Crown className="w-3 h-3 opacity-70"/> 稱號：{profile.equippedTitle.name}
                      </div>
                  </div>
              )}

              {/* 頭像與標籤置中排版 */}
              <div className="mx-auto flex flex-col items-center justify-center mb-2 mt-6 relative z-10 w-fit">
                  <UserAvatar p={profile} size="w-28 h-28" />
                  {profile.equippedTag && (
                      <div className="mt-8 z-40 hover:scale-105 transition-transform duration-300">
                          <FanTag tag={profile.equippedTag} className="scale-110 shadow-[0_4px_15px_rgba(0,0,0,0.6)] border border-slate-700" />
                      </div>
                  )}
              </div>
              
              <h2 className="text-2xl font-bold text-white mb-6 flex items-center justify-center gap-2 mt-4 flex-wrap relative z-10">
                  <span>{String(profile.nickname || '')}</span>
                  <span className="text-slate-500 text-sm font-normal">#{String(profile.accountId || '')}</span>
              </h2>
              
              {/* 基礎數據 */}
              <div className="bg-slate-900/80 rounded-xl p-4 grid grid-cols-3 gap-2 text-center border border-slate-700 mt-2 relative z-10">
                <div><div className="text-xs text-slate-500 mb-1">總下注</div><div className="font-bold text-xl text-white">{userStats?.total || 0}</div></div>
                <div className="border-x border-slate-700"><div className="text-xs text-slate-500 mb-1">勝率</div><div className="font-bold text-xl text-pink-400">{userStats?.winRate || 0}%</div></div>
                <div><div className="text-xs text-slate-500 mb-1">已派彩</div><div className="font-bold text-xl text-white">{userStats?.resolved || 0}</div></div>
              </div>

              {/* 進階雷達數據 */}
              <div className="grid grid-cols-2 gap-3 mt-3 relative z-10">
                  <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-700/50 flex flex-col items-center justify-center">
                      <span className="text-[10px] text-slate-400 mb-1">擅長玩法</span>
                      <span className="font-bold text-sm text-indigo-400">{userStats?.favoriteType}</span>
                  </div>
                  <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-700/50 flex flex-col items-center justify-center">
                      <span className="text-[10px] text-slate-400 mb-1">最高連勝 / 目前</span>
                      <span className="font-bold text-sm text-orange-400">{userStats?.maxStreak} 連勝 <span className="text-slate-500 text-xs">/ {userStats?.currentStreak}</span></span>
                  </div>
                  <div className="col-span-2 bg-gradient-to-r from-yellow-900/40 to-amber-900/40 p-3 rounded-lg border border-yellow-500/30 flex justify-between items-center shadow-inner">
                      <span className="text-[11px] text-yellow-500/80 font-bold">歷史單筆最高獲利</span>
                      <span className="font-black text-yellow-400 text-sm flex items-center gap-1"><Coins className="w-3.5 h-3.5"/> {userStats?.biggestWin.toLocaleString()} KD</span>
                  </div>
              </div>
            </div>

            {(profile?.balance || 0) < 1000 && (
                <div className="bg-gradient-to-r from-amber-950/80 to-yellow-950/80 border-2 border-yellow-500/50 rounded-xl p-5 shadow-xl text-center space-y-3 mt-6">
                    <div className="flex items-center justify-center gap-1.5 text-yellow-400 font-bold text-lg">
                        <Dices className="w-6 h-6 animate-spin"/> 賭神高進的祝福
                    </div>
                    <p className="text-sm text-yellow-200 leading-relaxed">
                        「勝敗乃兵家常事，賭神從不輕言放棄！」<br/>
                        {hasPendingBets ? (
                            <span className="text-red-400 font-bold">⚠️ 您身上尚有未開獎的注單，請等待結算後才可領取！</span>
                        ) : (
                            <>目前資產低於 1,000 KD 且無未開獎注單<br/>(剩餘次數: <span className="font-bold text-white text-base">{5 - (profile?.blessingCount || 0)}</span>/5)</>
                        )}
                    </p>
                    <button 
                        onClick={handleClaimGodBlessing}
                        disabled={(profile?.blessingCount || 0) >= 5 || hasPendingBets || isSubmitting}
                        className="bg-gradient-to-r from-yellow-500 to-amber-600 hover:from-yellow-400 hover:to-amber-500 text-yellow-950 font-extrabold text-base px-8 py-3 rounded-xl shadow-lg transition active:scale-95 disabled:opacity-50 w-full"
                    >
                        {(profile?.blessingCount || 0) >= 5 ? '次數已用盡' : hasPendingBets ? '尚有未開獎注單' : '🎲 0元領取救濟金'}
                    </button>
                </div>
            )}
          </div>
        )}

        {/* === 背包 (所有戰利品、道具與成就) === */}
        {activeTab === 'inventory' && (
          <div className="space-y-6 animate-in fade-in pb-4 mt-2">
            
            {/* 戰利品 */}
            <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-700/50">
                <h3 className="font-bold text-sm text-yellow-400 mb-3 flex items-center gap-2"><PackageOpen className="w-4 h-4"/> 戰利品區</h3>
                <div className="grid grid-cols-2 gap-3">
                    {(profile?.inventory?.tteokbokki || 0) > 0 && (
                        <div className="bg-slate-800 p-3 rounded-xl border border-red-500/30 flex flex-col justify-between items-center text-center group relative">
                            <span className="absolute -top-2 -right-2 bg-red-600 text-white text-[10px] font-black w-5 h-5 flex items-center justify-center rounded-full shadow z-20">{profile.inventory.tteokbokki}</span>
                            <div className="text-2xl mb-1 mt-2">🥡</div>
                            <div className="font-bold text-sm text-white mb-2">辣炒年糕</div>
                            <button onClick={() => handleInventoryAction('sell', 'tteokbokki')} className="w-full bg-red-900/50 hover:bg-red-800 text-red-200 text-xs font-bold py-1.5 rounded transition shadow-sm border border-red-500/30 flex items-center justify-center gap-1"><BadgeDollarSign className="w-3 h-3"/>販售 (300)</button>
                        </div>
                    )}
                    {(profile?.inventory?.binder || 0) > 0 && (
                        <div className="bg-slate-800 p-3 rounded-xl border border-amber-500/30 flex flex-col justify-between items-center text-center group relative">
                            <span className="absolute -top-2 -right-2 bg-amber-600 text-white text-[10px] font-black w-5 h-5 flex items-center justify-center rounded-full shadow z-20">{profile.inventory.binder}</span>
                            <div className="text-2xl mb-1 mt-2">📒</div>
                            <div className="font-bold text-sm text-white mb-2">遺落的卡冊</div>
                            <button onClick={() => handleInventoryAction('sell', 'binder')} className="w-full bg-amber-900/50 hover:bg-amber-800 text-amber-200 text-xs font-bold py-1.5 rounded transition shadow-sm border border-amber-500/30 flex items-center justify-center gap-1"><BadgeDollarSign className="w-3 h-3"/>販售 (500)</button>
                        </div>
                    )}
                    {(profile?.inventory?.golden_album || 0) > 0 && (
                        <div className="bg-slate-800 p-3 rounded-xl border border-yellow-400 shadow-[0_0_10px_rgba(250,204,21,0.2)] flex flex-col justify-between items-center text-center group relative">
                            <span className="absolute -top-2 -right-2 bg-yellow-500 text-yellow-950 text-[10px] font-black w-5 h-5 flex items-center justify-center rounded-full shadow z-20">{profile.inventory.golden_album}</span>
                            <div className="text-2xl mb-1 mt-2">📀</div>
                            <div className="font-bold text-xs text-yellow-400 mb-2">黃金傳奇專輯</div>
                            <button onClick={() => handleInventoryAction('sell', 'golden_album')} className="w-full bg-gradient-to-r from-yellow-500 to-amber-500 hover:scale-105 text-yellow-950 text-xs font-black py-1.5 rounded transition shadow-md flex items-center justify-center gap-1"><BadgeDollarSign className="w-3 h-3"/>販售 (1,200)</button>
                        </div>
                    )}
                    {(profile?.inventory?.cursed_album || 0) > 0 && (
                        <div className="bg-slate-900 p-3 rounded-xl border border-purple-600/50 flex flex-col justify-between items-center text-center group relative overflow-visible">
                            <div className="absolute inset-0 overflow-hidden rounded-xl pointer-events-none z-0"><div className="absolute inset-0 bg-purple-900/10 animate-pulse"></div></div>
                            <span className="absolute -top-2 -right-2 bg-purple-600 text-white text-[10px] font-black w-5 h-5 flex items-center justify-center rounded-full shadow z-20">{profile.inventory.cursed_album}</span>
                            <div className="text-2xl mb-1 mt-2 relative z-10">💽</div>
                            <div className="font-bold text-xs text-purple-300 mb-2 relative z-10">受詛咒的專輯</div>
                            <button onClick={() => handleInventoryAction('open', 'cursed_album')} className="w-full bg-purple-900/80 hover:bg-purple-700 text-purple-200 text-[10px] font-bold py-1.5 rounded transition shadow-sm border border-purple-500/50 relative z-10">開啟 (50%機率)</button>
                        </div>
                    )}
                    {(!profile?.inventory || Object.values(profile.inventory || {}).every((v: any) => !v || Number(v) === 0)) && (
                        <div className="col-span-2 text-center text-slate-500 py-4 text-xs">戰利品空空如也，去抽盲盒吧！</div>
                    )}
                </div>
            </div>

            {/* 榮耀稱號 */}
            <div className="border-t border-slate-700/50 pt-4">
                <h3 className="font-bold text-sm text-slate-400 pl-2 mb-3 flex items-center gap-2"><Award className="w-4 h-4"/> 榮耀稱號 (點擊查看說明)</h3>
                <div className="grid grid-cols-2 gap-3">
                  {(savedAchievementsList || []).map((title: any, aIdx: number) => {
                    if (!title) return null;
                    const isEquipped = profile.equippedTitle?.id === title.id;
                    return (
                      <div key={title.id || `ach_${aIdx}`} className="relative group">
                        <button onClick={() => setSelectedAchievement(title)} className={`w-full p-3 rounded-xl border text-center transition-all ${isEquipped ? 'ring-2 ring-white scale-[0.98]' : 'hover:scale-[1.02]'} ${getLevelStyle(title.level)}`}>
                          {isEquipped && <CheckCircle2 className="w-4 h-4 mx-auto mb-1 opacity-80"/>}
                          <div className="font-bold text-sm flex items-center justify-center gap-1"><Trophy className="w-3 h-3"/> {title.name || '隱藏稱號'}</div>
                        </button>
                        <button onClick={(e) => { e.stopPropagation(); updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'game_profiles', profile.accountId), {equippedTitle: isEquipped ? null : title}); showToast(isEquipped ? '已卸下稱號' : `已裝備：${title.name}`); }} className="absolute -top-2 -right-2 bg-slate-900 border border-slate-600 text-xs px-2 py-0.5 rounded-full text-slate-300 hover:text-white z-10 shadow-lg">
                          {isEquipped ? '卸下' : '裝備'}
                        </button>
                      </div>
                    );
                  })}
                  {(!savedAchievementsList || savedAchievementsList.length === 0) && (
                    <div className="col-span-2 text-center text-slate-500 py-6 bg-slate-800 rounded-xl border border-slate-700 border-dashed text-sm">努力下注，解鎖隱藏稱號吧！</div>
                  )}
                </div>
            </div>

            {/* 裝飾外觀 - 已分類 */}
            <div className="border-t border-slate-700/50 pt-4">
                <h3 className="font-bold text-sm text-slate-400 pl-2 mb-3 flex items-center gap-2"><Backpack className="w-4 h-4"/> 裝飾外觀 (已擁有)</h3>
                
                {(() => {
                    const renderedItems: any[] = [];
                    const standardCounts: Record<string, number> = {};
                    
                    (profile?.purchasedItems || []).forEach((itemId: string, idx: number) => {
                        const item = [...shopItems, ...gachaPool].find(i => i.id === itemId);
                        if (!item) return;
                        const tierInfo = getItemTierInfo(item.type);
                        
                        if (tierInfo.level >= 2) {
                            renderedItems.push({ item, instanceKey: `${itemId}_${idx}`, count: 1 });
                        } else {
                            standardCounts[itemId] = (standardCounts[itemId] || 0) + 1;
                        }
                    });
                    
                    Object.keys(standardCounts).forEach(itemId => {
                        const item = [...shopItems, ...gachaPool].find(i => i.id === itemId);
                        if (item) {
                            renderedItems.push({ item, instanceKey: `std_${itemId}`, count: standardCounts[itemId] });
                        }
                    });

                    if (renderedItems.length === 0) {
                         return <div className="text-center text-slate-500 py-6 bg-slate-800 rounded-xl border border-slate-700 border-dashed text-xs mt-2">外觀空空如也，去商店逛逛吧！</div>;
                    }

                    // 🌟 幫背包分成兩類
                    const bgAvItems = renderedItems.filter(r => r.item.type.includes('avatar') || r.item.type.includes('background'));
                    const tagItems = renderedItems.filter(r => r.item.type.includes('tag'));

                    const renderItemCard = ({ item, instanceKey, count }: any) => {
                        const isAvatar = typeof item.type === 'string' && item.type.includes('avatar');
                        const isBg = typeof item.type === 'string' && item.type.includes('background');
                        const isEpicType = typeof item.type === 'string' && item.type.includes('epic');
                        const isLegendaryType = typeof item.type === 'string' && item.type.includes('legendary');
                        const isSanctuaryType = typeof item.type === 'string' && item.type.includes('sanctuary');
                        
                        const isEquipped = (isAvatar && profile.equippedAvatar === item.imageUrl) || 
                                           (isBg && profile.equippedBackground === item.imageUrl) || 
                                           (!isAvatar && !isBg && profile.equippedTag?.name === item.name);
                        
                        const tierInfo = getItemTierInfo(item.type);
                        const canTrade = tierInfo.level >= 2;
                        const sellPrice = tierInfo.level === 4 ? 10000 : tierInfo.level === 3 ? 5000 : tierInfo.level === 2 ? 3000 : 0;
                        const totalOwnedCount = (profile?.purchasedItems || []).filter((id: string) => id === item.id).length;
                        const mustUnequipFirst = isEquipped && totalOwnedCount === 1;

                        return (
                            <div key={instanceKey} className="bg-slate-800 p-3 rounded-xl border border-slate-700 flex flex-col justify-between relative group overflow-visible">
                                {count > 1 && <div className="absolute -top-2 -left-2 bg-pink-600 text-white text-xs font-black w-6 h-6 flex items-center justify-center rounded-full shadow-lg z-30 border border-white">x{count}</div>}
                                {item.type !== 'avatar' && item.type !== 'tag' && item.type !== 'background' && (
                                    <div className={`absolute -top-2 -right-1 text-[9px] px-1.5 py-0.5 rounded shadow z-30 ${isSanctuaryType ? 'bg-red-700 text-white font-black' : isLegendaryType ? 'bg-gradient-to-r from-yellow-500 to-amber-600 text-yellow-950 font-black' : 'bg-gradient-to-r from-cyan-400 to-purple-400 text-white font-black'}`}>{tierInfo.label}</div>
                                )}
                                <div className="absolute bottom-[105%] left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block w-48 bg-slate-900 border border-slate-600 rounded-lg p-3 shadow-2xl z-[100] text-center pointer-events-none">
                                    <div className={`text-[10px] mb-1 ${tierInfo.color}`}>[{tierInfo.label}級外觀]</div>
                                    <div className="text-xs text-white mb-1 font-bold">{item.name}</div>
                                    <div className="text-[10px] text-slate-300 leading-relaxed">{item.description || '無特殊描述'}</div>
                                </div>

                                <div className="mb-2 mt-4 text-center flex flex-col items-center justify-center min-h-[4.5rem] relative">
                                    <MarketItemVisual item={item} sizeClass="w-12 h-12" />
                                    <div className={`font-bold text-sm mt-3 mb-0.5 truncate w-full px-1 ${isSanctuaryType ? 'text-red-400' : isLegendaryType ? 'text-yellow-400' : isEpicType ? 'text-purple-300' : 'text-white'}`}>{item.name}</div>
                                </div>
                                
                                <div className="flex flex-col gap-1 z-40 mt-auto pt-2">
                                  <button onClick={() => handleEquipCosmetic(item, isEquipped)} className={`w-full text-xs font-bold py-1.5 rounded transition shadow-sm ${isEquipped ? 'bg-slate-600 text-slate-300' : 'bg-indigo-600 hover:bg-indigo-500 text-white'}`}>
                                      {isEquipped ? '卸下' : '裝備'}
                                  </button>
                                  {canTrade && (
                                    <div className="flex gap-1 mt-1">
                                        {mustUnequipFirst ? (
                                            <button disabled className="w-full bg-slate-700 text-slate-400 text-[10px] font-bold py-1 rounded shadow-sm flex items-center justify-center gap-1 cursor-not-allowed border border-slate-600">⚠️ 請先卸下</button>
                                        ) : (
                                            <>
                                                <button onClick={() => { setShowMarketListModal(item); setSelectingTargetItem(false); }} className="flex-1 bg-amber-600 hover:bg-amber-500 text-white text-[10px] font-bold py-1 rounded shadow-sm flex items-center justify-center gap-1 transition-transform active:scale-95">市場</button>
                                                <button onClick={() => handleSellToShopClick(item, sellPrice, tierInfo.level)} className="flex-1 bg-red-800 hover:bg-red-700 text-red-100 text-[10px] font-bold py-1 rounded shadow-sm flex items-center justify-center gap-1 transition-transform active:scale-95">出售</button>
                                            </>
                                        )}
                                    </div>
                                  )}
                                </div>
                            </div>
                        );
                    };

                    return (
                        <div className="space-y-4">
                            {bgAvItems.length > 0 && (
                                <div>
                                    <h4 className="text-xs font-bold text-slate-500 mb-2 pl-2">🖼️ 頭像與背景</h4>
                                    <div className="grid grid-cols-2 gap-3">{bgAvItems.map(renderItemCard)}</div>
                                </div>
                            )}
                            {tagItems.length > 0 && (
                                <div>
                                    <h4 className="text-xs font-bold text-slate-500 mb-2 pl-2 mt-2 border-t border-slate-800 pt-3">🏷️ 粉絲專屬標籤</h4>
                                    <div className="grid grid-cols-2 gap-3">{tagItems.map(renderItemCard)}</div>
                                </div>
                            )}
                        </div>
                    );
                })()}
            </div>
          </div>
        )}

        {/* === 商店 (直購與盲盒) === */}
        {activeTab === 'shop' && (
          <div className="space-y-6 animate-in fade-in pb-6">
            
            <div className="bg-gradient-to-b from-purple-900 to-slate-900 rounded-2xl p-1 shadow-xl border border-purple-500/30 overflow-hidden relative group">
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 pointer-events-none mix-blend-overlay"></div>
                <div className="bg-slate-900/80 backdrop-blur rounded-xl p-5 text-center relative z-10">
                    <div className="absolute -top-4 -left-4 w-20 h-20 bg-purple-500/20 blur-2xl rounded-full"></div>
                    <div className="absolute -bottom-4 -right-4 w-20 h-20 bg-pink-500/20 blur-2xl rounded-full"></div>
                    
                    <div className="flex justify-center items-center gap-2 mb-2">
                        <Sparkles className="w-5 h-5 text-pink-400 animate-pulse"/>
                        <h2 className="font-black text-xl text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-purple-300 to-pink-300 drop-shadow-md">星光幸運盲盒</h2>
                        <Sparkles className="w-5 h-5 text-pink-400 animate-pulse"/>
                    </div>
                    <p className="text-xs text-slate-300 mb-4 font-medium leading-relaxed">
                        一抽入魂！有機會獲得<span className="text-red-500 font-black px-1">聖堂級戰利品</span>、<span className="text-yellow-400 font-bold px-1">傳奇頭像</span>，或<span className="text-purple-300 font-bold px-1">史詩鑽石標籤</span>！<br/>(史詩以上道具皆可重複獲得並進入市場交易)
                    </p>
                    
                    <div className="bg-black/40 rounded-lg p-3 flex justify-between items-center border border-white/5 mb-5 shadow-inner">
                        <div className="text-left">
                            <div className="text-[10px] text-slate-400 font-bold mb-1">盲盒機率：</div>
                            <div className="text-[10px] flex gap-2">
                                <span className="text-blue-300">稀有 60%</span>
                                <span className="text-purple-400">史詩 20%</span>
                                <span className="text-yellow-400">傳奇 15%</span>
                                <span className="text-red-500 font-black">聖堂 5%</span>
                            </div>
                        </div>
                        <Gift className="w-8 h-8 text-indigo-400 opacity-80" />
                    </div>

                    <button 
                        onClick={() => handleGachaPull(false)} 
                        disabled={isSubmitting || isGachaSpinning}
                        className="w-full relative overflow-hidden rounded-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-red-600 p-[1px] hover:shadow-[0_0_20px_rgba(217,70,239,0.5)] transition-all active:scale-95 disabled:opacity-50"
                    >
                        <div className="bg-slate-900 rounded-xl py-3 px-4 flex items-center justify-center gap-2 w-full h-full">
                            <span className="font-bold text-sm text-white">抽取盲盒</span>
                            <span className="bg-black/30 px-2 py-1 rounded text-yellow-400 text-xs font-black border border-white/10 shadow-sm flex items-center gap-1"><Coins className="w-3 h-3"/> 999</span>
                        </div>
                    </button>
                </div>
            </div>

            <div>
                <h3 className="font-bold text-sm text-slate-400 pl-2 mb-3 flex items-center gap-2"><Store className="w-4 h-4"/> 一般直購商店</h3>
                
                {(() => {
                    const bgAvItems = shopItems.filter(i => i.type.includes('avatar') || i.type.includes('background'));
                    const tagItems = shopItems.filter(i => i.type.includes('tag'));

                    const renderShopItem = (item: any, sIdx: number) => {
                        const isOwned = (profile?.purchasedItems || []).includes(item.id);
                        const isAv = typeof item.type === 'string' && item.type.includes('avatar');
                        const isBg = typeof item.type === 'string' && item.type.includes('background');
                        const tierInfo = getItemTierInfo(item.type);
                        return (
                          <div key={item.id || `shop_${sIdx}`} className="bg-slate-800 p-4 rounded-xl border border-slate-700 flex flex-col justify-between hover:border-indigo-500/50 transition overflow-visible group relative">
                            <div className="mb-3 mt-4 text-center flex flex-col items-center min-h-[5rem] justify-center overflow-visible">
                              <MarketItemVisual item={item} sizeClass="w-14 h-14" />
                              <div className="text-xs font-bold text-white mt-3">{(isAv || isBg) ? item.name : '粉絲專屬標籤'}</div>
                            </div>
                            <div className="absolute bottom-[105%] left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block w-48 bg-slate-900 border border-slate-600 rounded-lg p-3 shadow-2xl z-[100] text-center pointer-events-none">
                                <div className={`text-[10px] mb-1 ${tierInfo.color}`}>[{tierInfo.label}級外觀]</div>
                                <div className="text-xs text-white mb-1 font-bold">{item.name}</div>
                                <div className="text-[10px] text-slate-300 leading-relaxed">{item.description || '無特殊描述'}</div>
                            </div>
                            
                            {isOwned ? (
                              <button disabled className="w-full bg-slate-700 text-slate-400 text-[10px] font-bold py-2.5 rounded cursor-not-allowed leading-tight shadow-inner relative z-40">已擁有<br/>(可至背包裝備)</button>
                            ) : (
                              <button onClick={() => setBuyingItem(item)} className="w-full bg-slate-700 hover:bg-indigo-600 text-white text-xs font-bold py-2.5 rounded transition-colors flex items-center justify-center gap-1 shadow-md border border-slate-600 hover:border-indigo-500 relative z-40">
                                <Coins className="w-3 h-3"/> {Number(item.price || 0).toLocaleString()}
                              </button>
                            )}
                          </div>
                        );
                    };

                    return (
                        <div className="space-y-4">
                            {bgAvItems.length > 0 && (
                                <div>
                                    <h4 className="text-xs font-bold text-slate-500 mb-2 pl-2 mt-2">🖼️ 頭像與背景</h4>
                                    <div className="grid grid-cols-2 gap-3">{bgAvItems.map(renderShopItem)}</div>
                                </div>
                            )}
                            {tagItems.length > 0 && (
                                <div>
                                    <h4 className="text-xs font-bold text-slate-500 mb-2 pl-2 mt-4 border-t border-slate-800 pt-3">🏷️ 粉絲專屬標籤</h4>
                                    <div className="grid grid-cols-2 gap-3">{tagItems.map(renderShopItem)}</div>
                                </div>
                            )}
                            {shopItems.length === 0 && <div className="text-center text-slate-500 py-10 border border-dashed border-slate-700 rounded-xl text-sm">目前沒有商品上架</div>}
                        </div>
                    );
                })()}
            </div>
          </div>
        )}

        {/* === 交易市場 === */}
        {activeTab === 'market' && (
          <div className="space-y-4 animate-in fade-in pb-10">
              <div className="flex bg-slate-800 p-1 rounded-lg border border-slate-700">
                  <button onClick={() => setMarketTab('sell')} className={`flex-1 py-2 rounded-md text-xs font-bold transition flex items-center justify-center gap-1 ${marketTab === 'sell' ? 'bg-amber-600 text-white shadow' : 'text-slate-400 hover:text-white'}`}><ShoppingCart className="w-4 h-4"/> 販售</button>
                  <button onClick={() => setMarketTab('trade')} className={`flex-1 py-2 rounded-md text-xs font-bold transition flex items-center justify-center gap-1 ${marketTab === 'trade' ? 'bg-purple-600 text-white shadow' : 'text-slate-400 hover:text-white'}`}><ArrowRightLeft className="w-4 h-4"/> 交換</button>
                  <button onClick={() => setMarketTab('my')} className={`flex-1 py-2 rounded-md text-xs font-bold transition flex items-center justify-center gap-1 ${marketTab === 'my' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'}`}><User className="w-4 h-4"/> 我的市集</button>
                  <button onClick={() => setMarketTab('escrow')} className={`flex-1 py-2 rounded-md text-xs font-bold transition flex items-center justify-center gap-1 relative ${marketTab === 'escrow' ? 'bg-emerald-600 text-white shadow' : 'text-slate-400 hover:text-white'}`}>
                      <ShieldAlert className="w-4 h-4"/> 託管
                      {(profile?.escrow || []).length > 0 && (
                          <span className="absolute -top-1 -right-1 bg-red-600 text-white text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-black shadow-lg animate-pulse border border-slate-800">
                              {(profile?.escrow || []).length}
                          </span>
                      )}
                  </button>
              </div>

              {/* 販售區 */}
              {marketTab === 'sell' && (
                  <div className="space-y-3">
                      {activeListings.filter(l => l.type === 'sell').map(listing => {
                          const item = [...shopItems, ...gachaPool].find(i => i.id === listing.itemId);
                          if (!item) return null;
                          const tierInfo = getItemTierInfo(item.type);
                          const seller = allUsers.find(u => u.accountId === listing.sellerId);
                          const isMyListing = listing.sellerId === profile?.accountId;

                          return (
                              <div key={listing.id} className="bg-slate-800 p-3 rounded-xl border border-slate-700 flex justify-between items-center">
                                  <div className="flex items-center gap-3 relative group w-[60%]">
                                      <div className="absolute bottom-[105%] left-1/4 mb-2 hidden group-hover:block w-48 bg-slate-900 border border-slate-600 rounded-lg p-3 shadow-2xl z-[100] text-center pointer-events-none">
                                          <div className={`text-[10px] mb-1 ${tierInfo.color}`}>[{tierInfo.label}級外觀]</div>
                                          <div className="text-xs text-white mb-1 font-bold">{item.name}</div>
                                          <div className="text-[10px] text-slate-300 leading-relaxed">{item.description || '無特殊描述'}</div>
                                      </div>
                                      <MarketItemVisual item={item} sizeClass="w-12 h-12" />
                                      <div>
                                          <div className={`text-[10px] font-bold ${tierInfo.color}`}>{tierInfo.label}級</div>
                                          <div className="font-bold text-sm text-white mt-0.5 mb-1 line-clamp-1">{item.name}</div>
                                          <div className="text-[10px] text-slate-400 cursor-pointer hover:text-white flex items-center gap-1 bg-slate-900 px-1.5 py-0.5 rounded w-max" onClick={() => setViewedUserStats(seller)}>
                                            <User className="w-3 h-3"/> 賣家: {seller?.nickname}
                                          </div>
                                      </div>
                                  </div>
                                  <div className="flex flex-col items-end gap-2 shrink-0 pl-2">
                                      <div className="text-yellow-400 font-black text-sm flex items-center gap-1"><Coins className="w-3 h-3"/> {listing.price.toLocaleString()}</div>
                                      {isMyListing ? (
                                        <button disabled className="bg-slate-700 text-slate-400 px-4 py-1.5 rounded text-xs font-bold shadow-md cursor-not-allowed">自己的商品</button>
                                      ) : (
                                        <button onClick={() => handleBuyMarketItem(listing)} className="bg-amber-600 hover:bg-amber-500 px-4 py-1.5 rounded text-xs font-bold text-white shadow-md transition-transform active:scale-95">購買</button>
                                      )}
                                  </div>
                              </div>
                          )
                      })}
                      {activeListings.filter(l => l.type === 'sell').length === 0 && <div className="text-center text-slate-500 py-10 text-sm border border-dashed border-slate-700 rounded-xl bg-slate-800">目前沒有販售中的商品</div>}
                  </div>
              )}

              {/* 交換區 */}
              {marketTab === 'trade' && (
                  <div className="space-y-3">
                      {activeListings.filter(l => l.type.includes('trade')).map(listing => {
                          const item = [...shopItems, ...gachaPool].find(i => i.id === listing.itemId);
                          const targetItem = [...shopItems, ...gachaPool].find(i => i.id === listing.targetItemId);
                          if (!item) return null;
                          const seller = allUsers.find(u => u.accountId === listing.sellerId);
                          const isMyListing = listing.sellerId === profile?.accountId;
                          
                          const hasTargetItem = listing.type === 'trade_specific' && targetItem ? (profile?.purchasedItems || []).includes(targetItem.id) : true;
                          const tierInfoLeft = getItemTierInfo(item.type);
                          const tierInfoRight = targetItem ? getItemTierInfo(targetItem.type) : null;

                          return (
                              <div key={listing.id} className="bg-slate-800 p-4 rounded-xl border border-slate-700 flex flex-col gap-3">
                                  <div className="flex justify-between items-center">
                                      <div className="flex flex-col items-center flex-1 max-w-[45%] relative group">
                                          <div className="absolute bottom-[105%] left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block w-48 bg-slate-900 border border-slate-600 rounded-lg p-3 shadow-2xl z-[100] text-center pointer-events-none">
                                              <div className={`text-[10px] mb-1 ${tierInfoLeft.color}`}>[{tierInfoLeft.label}級外觀]</div>
                                              <div className="text-xs text-white mb-1 font-bold">{item.name}</div>
                                              <div className="text-[10px] text-slate-300 leading-relaxed">{item.description || '無特殊描述'}</div>
                                          </div>
                                          
                                          <div className="text-[10px] text-purple-400 font-bold mb-2 bg-purple-900/30 px-2 py-0.5 rounded">他提供</div>
                                          <MarketItemVisual item={item} sizeClass="w-12 h-12" />
                                          <div className="font-bold text-xs text-white mt-2 text-center line-clamp-1">{item.name}</div>
                                          {(listing.listerExtraGold || 0) > 0 && (
                                              <div className="text-yellow-400 text-[10px] font-bold mt-1 bg-slate-900 px-1.5 py-0.5 rounded shadow-inner flex items-center gap-1 border border-yellow-500/30">
                                                  <Coins className="w-3 h-3"/> +{listing.listerExtraGold} KD
                                              </div>
                                          )}
                                      </div>
                                      
                                      <ArrowRightLeft className="w-5 h-5 text-slate-600 shrink-0"/>
                                      
                                      <div className="flex flex-col items-center flex-1 max-w-[45%] relative group">
                                          <div className="text-[10px] text-pink-400 font-bold mb-2 bg-pink-900/30 px-2 py-0.5 rounded">他想要</div>
                                          {listing.type === 'trade_specific' && targetItem ? (
                                              <>
                                                <div className="absolute bottom-[105%] left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block w-48 bg-slate-900 border border-slate-600 rounded-lg p-3 shadow-2xl z-[100] text-center pointer-events-none">
                                                    <div className={`text-[10px] mb-1 ${tierInfoRight?.color}`}>[{tierInfoRight?.label}級外觀]</div>
                                                    <div className="text-xs text-white mb-1 font-bold">{targetItem.name}</div>
                                                    <div className="text-[10px] text-slate-300 leading-relaxed">{targetItem.description || '無特殊描述'}</div>
                                                </div>
                                                <MarketItemVisual item={targetItem} sizeClass="w-12 h-12" />
                                                <div className="font-bold text-xs text-white mt-2 text-center line-clamp-1">{targetItem.name}</div>
                                              </>
                                          ) : (
                                              <div className="w-12 h-12 rounded-full border-2 border-dashed border-slate-600 flex items-center justify-center text-slate-500 text-xs font-bold bg-slate-900">自由</div>
                                          )}
                                          {listing.type === 'trade_open' && <div className="font-bold text-xs text-slate-400 mt-2 text-center bg-slate-900 px-2 py-0.5 rounded border border-slate-700">同階級任選</div>}
                                      </div>
                                  </div>
                                  <div className="border-t border-slate-700 flex justify-between items-center pt-3 mt-1">
                                      <div className="text-[10px] text-slate-400 cursor-pointer hover:text-white flex items-center gap-1 bg-slate-900 px-2 py-1 rounded" onClick={() => setViewedUserStats(seller)}>
                                        <User className="w-3 h-3"/> {seller?.nickname}
                                      </div>

                                      {isMyListing ? (
                                          <button disabled className="bg-slate-700 text-slate-400 px-4 py-1.5 rounded text-xs font-bold shadow-md cursor-not-allowed">自己的提案</button>
                                      ) : (
                                          <div className="relative group/tooltip">
                                              <button 
                                                  disabled={!hasTargetItem} 
                                                  onClick={() => setShowOfferModal(listing)} 
                                                  className={`px-4 py-1.5 rounded text-xs font-bold text-white shadow-md transition active:scale-95 ${hasTargetItem ? 'bg-purple-600 hover:bg-purple-500' : 'bg-slate-700 text-slate-500 opacity-50 cursor-not-allowed'}`}
                                              >
                                                  向他提案
                                              </button>
                                              {!hasTargetItem && (
                                                  <div className="absolute bottom-full right-0 mb-2 hidden group-hover/tooltip:block w-40 bg-red-900/95 text-red-200 border border-red-500 text-[10px] p-2 rounded shadow-lg text-center z-50 pointer-events-none">
                                                      您無該物品，無法對此交換提案。
                                                  </div>
                                              )}
                                          </div>
                                      )}
                                  </div>
                              </div>
                          )
                      })}
                      {activeListings.filter(l => l.type.includes('trade')).length === 0 && <div className="text-center text-slate-500 py-10 text-sm border border-dashed border-slate-700 rounded-xl bg-slate-800">目前沒有交換提案</div>}
                  </div>
              )}

              {/* 我的市集區 */}
              {marketTab === 'my' && (
                  <div className="space-y-6">
                      <div className="space-y-4">
                          <div className="font-bold text-sm text-slate-400 flex items-center gap-2"><User className="w-4 h-4"/> 我的上架管理</div>
                          {marketListings.filter(l => l.sellerId === profile?.accountId && l.status === 'active').map(listing => {
                              const item = [...shopItems, ...gachaPool].find(i => i.id === listing.itemId);
                              const pendingOfferCount = marketOffers.filter(o => o.listingId === listing.id && o.status === 'pending').length;
                              return (
                                  <div key={listing.id} className="bg-slate-800 p-3 rounded-xl border border-slate-600 flex justify-between items-center">
                                      <div className="flex items-center gap-3">
                                          <MarketItemVisual item={item} sizeClass="w-10 h-10" />
                                          <div>
                                              <div className="text-xs text-white font-bold mb-1 line-clamp-1">{item?.name}</div>
                                              <div className="text-[10px] font-bold px-1.5 py-0.5 rounded inline-block bg-slate-900 text-slate-300 border border-slate-700">
                                                {listing.type === 'sell' ? `販售中: ${listing.price} KD` : '交換提案中'}
                                                {(listing.listerExtraGold || 0) > 0 && <span className="text-yellow-400 ml-1">(附加碼金)</span>}
                                              </div>
                                          </div>
                                      </div>
                                      <div className="flex flex-col gap-2 shrink-0">
                                          {listing.type.includes('trade') && (
                                            <button onClick={() => setViewingOffersFor(listing)} className="bg-indigo-600 hover:bg-indigo-500 text-[10px] px-3 py-1.5 rounded text-white font-bold shadow-md relative transition">
                                              查看提案
                                              {pendingOfferCount > 0 && <span className="absolute -top-1 -right-1 bg-pink-500 text-white w-4 h-4 rounded-full flex items-center justify-center text-[8px] border border-slate-800 shadow-sm">{pendingOfferCount}</span>}
                                            </button>
                                          )}
                                          <button onClick={() => handleCancelListing(listing)} className="bg-red-900/50 hover:bg-red-900 text-red-400 text-[10px] px-3 py-1.5 rounded border border-red-500/30 transition">直接下架</button>
                                      </div>
                                  </div>
                              )
                          })}
                          {marketListings.filter(l => l.sellerId === profile?.accountId && l.status === 'active').length === 0 && <div className="text-[10px] text-slate-500 text-center py-6 bg-slate-800 rounded-xl border border-dashed border-slate-700">您目前沒有在上架任何商品</div>}
                      </div>

                      {/* ✨ 新增：我的交換提案 */}
                      <div className="space-y-4 pt-4 border-t border-slate-700/50">
                          <div className="font-bold text-sm text-slate-400 flex items-center gap-2"><ArrowRightLeft className="w-4 h-4"/> 我送出的交換提案</div>
                          {marketOffers.filter(o => o.proposerId === profile?.accountId && o.status === 'pending').map(offer => {
                              const offerItem = [...shopItems, ...gachaPool].find(i => i.id === offer.offerItemId);
                              const targetListing = marketListings.find(l => l.id === offer.listingId);
                              const targetItem = [...shopItems, ...gachaPool].find(i => i.id === targetListing?.itemId);
                              
                              return (
                                  <div key={offer.id} className="bg-slate-800 p-3 rounded-xl border border-slate-600 flex justify-between items-center shadow-md">
                                      <div className="flex items-center gap-3">
                                          <MarketItemVisual item={offerItem} sizeClass="w-10 h-10" />
                                          <div>
                                              <div className="text-[10px] text-pink-400 mb-0.5">想要換取 👉 {targetItem?.name || '已下架'}</div>
                                              <div className="text-xs text-white font-bold">{offerItem?.name}</div>
                                              {offer.extraGold > 0 && <div className="text-[10px] text-yellow-400 mt-0.5">加碼: {offer.extraGold} KD</div>}
                                          </div>
                                      </div>
                                      <button onClick={() => {
                                          setConfirmDialog({
                                              msg: '為了不造成原始提案者麻煩，取消提案後 3 小時內，您將無法再次對該商品發出交換。\n確定要取消嗎？',
                                              action: () => handleCancelOffer(offer)
                                          });
                                      }} className="bg-red-900/50 hover:bg-red-800 text-red-400 text-[10px] px-3 py-1.5 rounded border border-red-500/30 transition shrink-0">
                                          取消提案
                                      </button>
                                  </div>
                              )
                          })}
                          {marketOffers.filter(o => o.proposerId === profile?.accountId && o.status === 'pending').length === 0 && (
                              <div className="text-[10px] text-slate-500 text-center py-6 bg-slate-800 rounded-xl border border-dashed border-slate-700">您目前沒有送出任何交換提案</div>
                          )}
                      </div>
                  </div>
              )}

              {/* ✨ 新增：市集託管區 */}
              {marketTab === 'escrow' && (
                  <div className="space-y-3">
                      <div className="font-bold text-sm text-slate-400 flex items-center gap-2"><Lock className="w-4 h-4"/> 系統託管保護區</div>
                      <div className="text-xs text-yellow-400 bg-yellow-900/20 border border-yellow-500/30 p-2 rounded mb-3">
                          保障買賣雙方權益，您的交易所得與退回物品將在此安全託管。
                      </div>

                      {(profile?.escrow || []).length === 0 && <div className="text-center text-slate-500 py-10 text-sm border border-dashed border-slate-700 rounded-xl bg-slate-800">目前沒有託管中的物品或金幣</div>}
                      
                      {(profile?.escrow || []).map((record: any) => (
                          <div key={record.id} className="bg-slate-800 p-3 rounded-xl border border-emerald-500/30 flex justify-between items-center shadow-lg relative overflow-hidden">
                              <div className="absolute left-0 top-0 bottom-0 w-1 bg-emerald-500/50"></div>
                              <div className="flex-1 pl-2">
                                  <div className="text-[10px] text-slate-400 mb-1">{new Date(record.createdAt).toLocaleString('zh-TW')}</div>
                                  <div className="text-xs text-white leading-relaxed pr-2">
                                      {record.type === 'sell_success' && <>(交易成功) <span className="font-bold text-blue-400">{record.actor}</span> 以 <span className="text-yellow-400 font-bold">{record.amount.toLocaleString()} KD</span> 購入了您的「{record.itemName}」。</>}
                                      {record.type === 'trade_reject' && <>(交換婉拒) <span className="font-bold text-red-400">{record.actor}</span> 婉拒了您的交易提案「{record.itemName}」。</>}
                                      {record.type === 'trade_success' && <>(交換成功) <span className="font-bold text-green-400">{record.actor}</span> 接受了您的提案，獲得「{record.itemName}」。</>}
                                  </div>
                              </div>
                              <button onClick={() => handleClaimEscrow(record)} className="shrink-0 bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2 px-4 rounded shadow-lg transition active:scale-95 text-xs">
                                  領取
                              </button>
                          </div>
                      ))}
                  </div>
              )}
          </div>
        )}

        {/* === GM 控盤整合區 === */}
        {activeTab === 'admin' && isGM && (
          <div className="space-y-6 animate-in fade-in pb-10">
            <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden flex">
              <button onClick={() => setAdminSubTab('markets')} className={`flex-1 py-3 text-xs font-bold transition flex items-center justify-center gap-1 ${adminSubTab === 'markets' ? 'bg-red-900/50 text-red-400 border-b-2 border-red-500' : 'text-slate-400 hover:bg-slate-700'}`}><ShieldAlert className="w-4 h-4"/> 賽事</button>
              <button onClick={() => setAdminSubTab('shop')} className={`flex-1 py-3 text-xs font-bold transition flex items-center justify-center gap-1 ${adminSubTab === 'shop' ? 'bg-blue-900/50 text-blue-400 border-b-2 border-blue-500' : 'text-slate-400 hover:bg-slate-700'}`}><Gift className="w-4 h-4"/> 盲盒</button>
              <button onClick={() => setAdminSubTab('users')} className={`flex-1 py-3 text-xs font-bold transition flex items-center justify-center gap-1 ${adminSubTab === 'users' ? 'bg-emerald-900/50 text-emerald-400 border-b-2 border-emerald-500' : 'text-slate-400 hover:bg-slate-700'}`}><Users className="w-4 h-4"/> 人員</button>
            </div>

            {/* 賽事控盤 */}
            {adminSubTab === 'markets' && (
              <div className="space-y-4 animate-in fade-in">
                <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="font-bold text-sm text-white">✨ 發布新賽事</h3>
                    <label className="flex items-center gap-1.5 text-xs text-indigo-300 cursor-pointer bg-indigo-900/30 px-2 py-1 rounded border border-indigo-500/30">
                      <input type="checkbox" checked={newMarketIsDynamic} onChange={e => setNewMarketIsDynamic(e.target.checked)} className="accent-indigo-500 rounded"/>
                      浮動賠率(AMM)
                    </label>
                  </div>
                  <div><input type="text" value={newMarketTitle} onChange={e => setNewMarketTitle(e.target.value)} className="w-full bg-slate-900 border border-slate-600 rounded p-2 text-sm text-white outline-none focus:border-pink-500" placeholder="賽事大標題..."/></div>
                  <div className="bg-slate-900/50 p-3 rounded-lg border border-slate-700">
                      <div className="text-xs text-slate-400 mb-2">快速新增玩法：</div>
                      <div className="flex flex-wrap gap-2">
                          {PLAYTYPE_PRESETS.map(preset => (
                              <button key={preset.id} onClick={() => handleAddPreset(preset)} className="bg-slate-700 hover:bg-slate-600 text-slate-200 px-2 py-1 rounded text-[10px] font-bold transition">+ {preset.name}</button>
                          ))}
                      </div>
                  </div>
                  <div className="space-y-3">
                    {newMarketPlayTypes.map((pt, ptIdx) => (
                      <div key={pt.id} className="bg-slate-900 p-3 rounded border border-slate-700">
                        <div className="flex justify-between items-center mb-2">
                          <input type="text" value={pt.name} onChange={e => { const n = [...newMarketPlayTypes]; n[ptIdx].name = e.target.value; setNewMarketPlayTypes(n); }} className="bg-slate-800 text-pink-400 font-bold text-sm px-2 py-1 rounded border border-slate-600 w-1/2 outline-none" placeholder="玩法名稱"/>
                          <div className="flex gap-2">
                              <button onClick={() => handleLoadFullRoster(ptIdx)} className="text-emerald-400 text-xs bg-emerald-900/30 px-2 py-1 rounded border border-emerald-500/30 font-bold flex items-center gap-1"><Users className="w-3 h-3"/> 載入名冊</button>
                              <button onClick={() => { const n = [...newMarketPlayTypes]; n.splice(ptIdx, 1); setNewMarketPlayTypes(n); }} className="text-red-400 text-xs bg-red-900/30 px-2 py-1 rounded">刪除</button>
                          </div>
                        </div>
                        {(pt.options || []).map((opt, optIdx) => (
                          <div key={opt.id} className="flex gap-2 mb-2 items-center">
                            <input type="text" value={opt.label} onChange={e => { const n = [...newMarketPlayTypes]; n[ptIdx].options[optIdx].label = e.target.value; setNewMarketPlayTypes(n); }} className="flex-1 bg-slate-800 border border-slate-600 rounded p-1.5 text-xs text-white outline-none" placeholder="選項名稱"/>
                            <div className="relative">
                                <span className="absolute left-2 top-1.5 text-[10px] text-yellow-500/50">x</span>
                                <input type="number" step="0.1" value={opt.odds} onChange={e => { const n = [...newMarketPlayTypes]; n[ptIdx].options[optIdx].odds = parseFloat(e.target.value) || 0; setNewMarketPlayTypes(n); }} className="w-16 bg-slate-800 border border-slate-600 rounded p-1.5 pl-4 text-xs text-yellow-400 font-bold outline-none" placeholder="賠率"/>
                            </div>
                            <button onClick={() => { const n = [...newMarketPlayTypes]; n[ptIdx].options.splice(optIdx, 1); setNewMarketPlayTypes(n); }} className="text-slate-500 hover:text-red-400"><Trash2 className="w-4 h-4"/></button>
                          </div>
                        ))}
                        <div className="flex gap-2 mt-2">
                            <button onClick={() => { const n = [...newMarketPlayTypes]; n[ptIdx].options.push({id: `opt_${Date.now()}_${Math.random()}`, label: '', odds: 1.5}); setNewMarketPlayTypes(n); }} className="flex-1 bg-slate-800 hover:bg-slate-700 py-1.5 rounded border border-slate-600 text-xs text-indigo-400 font-bold">+ 空白選項</button>
                            <button onClick={() => setSelectingRosterFor({ptIdx})} className="flex-1 bg-emerald-900/30 hover:bg-emerald-900/50 py-1.5 rounded border border-emerald-600/50 text-xs text-emerald-400 font-bold flex justify-center items-center gap-1"><UserPlus className="w-3.5 h-3.5"/> 從名冊選</button>
                        </div>
                      </div>
                    ))}
                  </div>
                  <button onClick={handleAdminCreateMarket} className="w-full bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 py-3 rounded-lg text-sm font-bold text-white shadow-lg transition">確認發布賽事</button>
                </div>
                
                <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 space-y-3">
                  <h3 className="font-bold text-sm text-white">⚙️ 賽事狀態控盤</h3>
                  {markets.filter(m => !m.hidden).map((m, idx) => (
                    <div key={m.id} className="bg-slate-900 p-3 rounded-lg border border-slate-700 flex flex-col gap-2">
                      <div className="flex justify-between items-start">
                        <div><span className="font-bold text-sm truncate text-white">{m.title}</span></div>
                        <div className="flex gap-1">
                          <button onClick={() => { setEditingOddsMarket(m); setEditedPlayTypes(JSON.parse(JSON.stringify(m.playTypes || []))); }} className="text-xs bg-blue-900/50 text-blue-400 px-2 py-1 rounded font-bold border border-blue-500/30">調賠率</button>
                          <button onClick={() => updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'game_markets', m.id), {isLocked: !m.isLocked})} className={`text-xs px-2 py-1 rounded font-bold border ${m.isLocked ? 'bg-slate-700 text-slate-300 border-slate-600' : 'bg-orange-900/50 text-orange-400 border-orange-500/30'}`}>{m.isLocked ? '解鎖' : '🔒鎖定'}</button>
                        </div>
                      </div>
                      <div className="flex justify-between gap-2 border-t border-slate-700 pt-2 items-center">
                        <div className="text-[10px] text-slate-500">總下注數: {allBets.filter(b=>b.marketId===m.id).length}</div>
                        <div className="flex gap-2">
                          <button onClick={() => setConfirmDialog({msg:'確定刪除此賽事？(同步退款)', action: () => handleDeleteMarketAndRefund(m.id)})} className="bg-red-900/50 hover:bg-red-800/80 text-red-300 text-xs px-2 py-1 rounded border border-red-500/30">刪除並退款</button>
                          <button onClick={() => { setResolvingMarket(m); setWinningOptions([]); }} className="bg-green-700 hover:bg-green-600 text-white text-xs px-2 py-1 rounded font-bold shadow-md">開獎</button>
                        </div>
                      </div>
                    </div>
                  ))}
                  {markets.filter(m => !m.hidden).length === 0 && <div className="text-xs text-slate-500 text-center py-2">目前無賽事</div>}
                </div>
              </div>
            )}

            {/* 商店控盤 */}
            {adminSubTab === 'shop' && (
              <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 space-y-3 animate-in fade-in">
                <div className="flex justify-between items-center mb-2">
                   <h3 className="font-bold text-sm text-white">🛍️ 商店 & 盲盒商品管理</h3>
                   <div className="flex gap-2">
                       <button onClick={() => { setIsGachaItem(false); setShowShopModal(true); }} className="bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] px-2 py-1 rounded font-bold shadow-md">+ 商店</button>
                       <button onClick={() => { setIsGachaItem(true); setShopItemType('epic_tag'); setShowShopModal(true); }} className="bg-purple-600 hover:bg-purple-500 text-white text-[10px] px-2 py-1 rounded font-bold shadow-md">+ 盲盒</button>
                   </div>
                </div>

                {gachaPool.length > 0 && <div className="text-xs font-bold text-purple-400 mt-4 mb-2 border-b border-slate-700 pb-1">🎁 盲盒專屬獎池 ({gachaPool.length})</div>}
                {gachaPool.map(item => {
                    const tierInfo = getItemTierInfo(item.type);
                    return (
                      <div key={item.id} className="bg-purple-900/20 p-2 rounded-lg border border-purple-500/30 flex justify-between items-center gap-2">
                          <div className="flex-1 overflow-hidden">
                              <div className={`text-[9px] mb-0.5 ${tierInfo.color}`}>{item.type.includes('avatar') ? `${tierInfo.label}頭像` : item.type.includes('background') ? '背景圖片' : `${tierInfo.label}標籤`}</div>
                              <div className="flex items-center gap-3 mt-1">
                                  <MarketItemVisual item={item} sizeClass="w-8 h-8" />
                                  <span className="text-sm font-bold truncate text-white">{item.name}</span>
                              </div>
                          </div>
                          <button onClick={() => setConfirmDialog({msg: `自獎池刪除 [${item.name}]？`, action: () => deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'game_gacha_pool', item.id))})} className="text-red-400 hover:text-red-300 p-1.5 bg-red-900/30 rounded border border-red-500/30"><Trash2 className="w-4 h-4"/></button>
                      </div>
                    );
                })}

                {shopItems.length > 0 && <div className="text-xs font-bold text-blue-400 mt-4 mb-2 border-b border-slate-700 pb-1">🏬 一般直購商品 ({shopItems.length})</div>}
                {shopItems.map(item => (
                  <div key={item.id} className="bg-slate-900 p-3 rounded-lg border border-slate-700 flex justify-between items-center gap-2">
                      <div className="flex-1 overflow-hidden">
                          <div className="text-[10px] text-slate-500 mb-1">{item.type.includes('avatar') ? '一般頭像' : item.type.includes('background') ? '個人背景' : '一般標籤'}</div>
                          <div className="flex items-center gap-3 mt-1">
                              <MarketItemVisual item={item} sizeClass="w-8 h-8" />
                              <span className="text-sm font-bold truncate text-white">{item.name}</span>
                          </div>
                      </div>
                      <div className="flex items-center gap-2">
                          <input type="number" defaultValue={item.price} onBlur={(e) => { const newPrice = parseInt(e.target.value); if(!isNaN(newPrice) && newPrice !== item.price) { updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'game_shop', item.id), { price: newPrice }); showToast('價格已更新'); } }} className="w-16 bg-slate-800 border border-slate-600 rounded p-1 text-xs text-yellow-400 outline-none text-right font-bold" />
                          <button onClick={() => setConfirmDialog({msg: `刪除商品 [${item.name}]？`, action: () => deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'game_shop', item.id))})} className="text-red-400 hover:text-red-300 p-1.5 bg-red-900/30 rounded border border-red-500/30"><Trash2 className="w-4 h-4"/></button>
                      </div>
                  </div>
                ))}
              </div>
            )}

            {/* 玩家與名冊控盤 */}
            {adminSubTab === 'users' && (
              <div className="space-y-4 animate-in fade-in">
                {/* 🌟 玩家全體名單 (刪除不雅帳號) */}
                <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 space-y-3">
                    <h3 className="font-bold text-sm text-white flex items-center gap-1.5"><UserMinus className="w-4 h-4"/> 玩家全體名單 (違規處理)</h3>
                    <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                        {allUsers.filter(u=>u.role!=='admin').map(u => (
                        <div key={u.accountId} className="flex justify-between items-center p-2 bg-slate-900 border border-slate-700/50 rounded-lg group">
                            <div className="text-xs truncate flex-1"><span className="font-bold text-white">{u.nickname}</span> <span className="text-slate-500 ml-1">#{u.accountId}</span></div>
                            <button onClick={() => setConfirmDialog({msg:`警告：確定要永久刪除玩家 [${u.nickname}] 嗎？`, action: ()=>deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'game_profiles', u.accountId))})} className="text-red-500 hover:text-red-400 p-1 bg-red-900/20 rounded border border-transparent group-hover:border-red-500/30 transition">
                                <Trash2 className="w-4 h-4"/>
                            </button>
                        </div>
                        ))}
                    </div>
                </div>

                <div className="bg-slate-800 p-4 rounded-xl border border-red-500/30 space-y-3">
                    <h3 className="font-bold text-sm text-red-400 flex items-center gap-1.5"><ShieldAlert className="w-4 h-4"/> 破產隔離區 (大於3天未登入: {bankruptUsers.length} 人)</h3>
                    <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                        {bankruptUsers.map(u => (
                            <div key={u.accountId} className="bg-slate-900 p-2.5 rounded-lg border border-red-900/50 flex justify-between items-center text-xs">
                                <div><span className="font-bold text-white">{u.nickname}</span> <span className="text-slate-400 ml-2">#{u.accountId}</span></div>
                                <button onClick={() => setConfirmDialog({msg:`確認永久刪除 [${u.nickname}] 以釋出名額？`, action: () => deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'game_profiles', u.accountId))})} className="bg-red-600 hover:bg-red-500 text-white px-2.5 py-1 rounded font-bold text-[10px]">清理釋出</button>
                            </div>
                        ))}
                        {bankruptUsers.length === 0 && <div className="text-center text-slate-500 py-3 text-xs">目前沒有符合清理條件的破產玩家。</div>}
                    </div>
                </div>

                <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 space-y-3">
                    <h3 className="font-bold text-sm text-white flex items-center gap-1"><UserPlus className="w-4 h-4"/> 新增選手</h3>
                    <div className="flex gap-2">
                        <input type="text" value={newIdolName} onChange={e => setNewIdolName(e.target.value)} className="flex-1 bg-slate-900 border border-slate-600 rounded p-2 text-sm text-white outline-none focus:border-emerald-500" placeholder="姓名"/>
                        <input type="text" value={newIdolGroup} onChange={e => setNewIdolGroup(e.target.value)} className="flex-1 bg-slate-900 border border-slate-600 rounded p-2 text-sm text-white outline-none focus:border-emerald-500" placeholder="團體(選填)"/>
                    </div>
                    <button onClick={handleAddIdolToRoster} className="w-full bg-emerald-600 hover:bg-emerald-500 py-2 rounded text-xs font-bold text-white shadow-lg">加入名單</button>
                </div>

                <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 space-y-3">
                    <h3 className="font-bold text-sm text-white">📋 現有存活選手名單 ({idolRoster.length} 人)</h3>
                    <div className="space-y-2 max-h-[40vh] overflow-y-auto pr-1">
                        {idolRoster.map(idol => (
                            <div key={idol.id} className="bg-slate-900 p-2.5 rounded-lg border border-slate-700 flex justify-between items-center text-xs">
                                <div><span className="font-bold text-white text-sm">{idol.name}</span> <span className="ml-2 px-1.5 py-0.5 bg-slate-700 text-slate-300 rounded-full text-[10px] border border-slate-600">{idol.group}</span></div>
                                <button onClick={() => setConfirmDialog({msg:`確認淘汰 [${idol.name}]？`, action: () => deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'game_roster', idol.id))})} className="text-red-400 hover:text-red-300 px-2 py-1.5 bg-red-900/30 rounded border border-red-500/30 flex items-center gap-1 font-bold"><UserMinus className="w-3 h-3"/> 淘汰</button>
                            </div>
                        ))}
                    </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* 底部導航列 (修改 z-index 確保防禦層級高於卡片) */}
      <nav className="fixed bottom-0 left-0 right-0 bg-slate-900/95 backdrop-blur border-t border-slate-800 py-2 z-[40] shadow-lg">
        <div className="w-full max-w-md mx-auto flex items-center px-3 overflow-x-auto no-scrollbar gap-2 sm:justify-between h-[50px]">
          <button onClick={() => setActiveTab('markets')} className={`flex flex-col items-center justify-center transition-colors shrink-0 px-2 ${activeTab === 'markets' ? 'text-pink-500 font-bold' : 'text-slate-400 hover:text-slate-200'}`}>
            <TrendingUp className="w-5 h-5 mb-0.5" /><span className="text-[10px]">大廳</span>
          </button>
          <button onClick={() => setActiveTab('myBets')} className={`flex flex-col items-center justify-center transition-colors shrink-0 px-2 ${activeTab === 'myBets' ? 'text-pink-500 font-bold' : 'text-slate-400 hover:text-slate-200'}`}>
            <ListOrdered className="w-5 h-5 mb-0.5" /><span className="text-[10px]">注單</span>
          </button>
          <button onClick={() => setActiveTab('leaderboard')} className={`flex flex-col items-center justify-center transition-colors shrink-0 px-2 ${activeTab === 'leaderboard' ? 'text-pink-500 font-bold' : 'text-slate-400 hover:text-slate-200'}`}>
            <Trophy className="w-5 h-5 mb-0.5" /><span className="text-[10px]">排行</span>
          </button>
          
          <button onClick={() => setActiveTab('shop')} className={`flex flex-col items-center justify-center transition-colors shrink-0 px-2 ${activeTab === 'shop' ? 'text-blue-400 font-bold' : 'text-slate-400 hover:text-slate-200'}`}>
            <ShoppingBag className="w-5 h-5 mb-0.5" /><span className="text-[10px]">商店</span>
          </button>
          
          <button onClick={() => setActiveTab('market')} className={`flex flex-col items-center justify-center transition-colors shrink-0 px-2 ${activeTab === 'market' ? 'text-amber-500 font-bold' : 'text-slate-400 hover:text-slate-200'}`}>
            <ArrowRightLeft className="w-5 h-5 mb-0.5" /><span className="text-[10px]">市場</span>
          </button>
          
          <button onClick={() => setActiveTab('stats')} className={`flex flex-col items-center justify-center transition-colors shrink-0 px-2 ${activeTab === 'stats' ? 'text-purple-400 font-bold' : 'text-slate-400 hover:text-slate-200'}`}>
            <User className="w-5 h-5 mb-0.5" /><span className="text-[10px]">戰績</span>
          </button>

          <button onClick={() => setActiveTab('inventory')} className={`flex flex-col items-center justify-center transition-colors shrink-0 px-2 ${activeTab === 'inventory' ? 'text-emerald-400 font-bold' : 'text-slate-400 hover:text-slate-200'}`}>
            <Backpack className="w-5 h-5 mb-0.5" /><span className="text-[10px]">背包</span>
          </button>
          
          {isGM && (
            <button onClick={() => setActiveTab('admin')} className={`flex flex-col items-center justify-center transition-colors shrink-0 px-2 pl-4 border-l border-slate-700 ${activeTab === 'admin' ? 'text-red-500 font-bold' : 'text-slate-400 hover:text-slate-200'}`}>
              <ShieldAlert className="w-5 h-5 mb-0.5" /><span className="text-[10px]">後台</span>
            </button>
          )}
        </div>
      </nav>

      {/* --- 各種 Modals --- */}
      
      {/* 🌟 市場上架選擇 Modal (新增指定交換加碼金) */}
      {showMarketListModal && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-[90] animate-in fade-in zoom-in-95">
              <div className="bg-slate-800 w-full max-w-sm rounded-2xl p-6 border border-slate-600 shadow-2xl space-y-4">
                  <div className="flex justify-between items-center border-b border-slate-700 pb-3">
                      <h3 className="font-bold text-lg text-white">{selectingTargetItem ? '選擇指定交換目標' : '上架至交易市場'}</h3>
                      <button onClick={() => { setShowMarketListModal(null); setSelectingTargetItem(false); }} className="text-slate-400 hover:text-white"><X className="w-5 h-5"/></button>
                  </div>

                  {!selectingTargetItem ? (
                      <>
                        <div className="flex items-center gap-3 bg-slate-900 p-3 rounded-xl border border-slate-700">
                            <MarketItemVisual item={showMarketListModal} sizeClass="w-12 h-12" />
                            <div>
                                <div className="font-bold text-white text-sm">{showMarketListModal.name}</div>
                                <div className="text-xs text-slate-400">選擇上架方式</div>
                            </div>
                        </div>
                        <div className="space-y-3 pt-2">
                            <button onClick={() => { const price = parseInt(prompt('請輸入你想販售的 KD 幣價格:', '10000') || '0'); if (price > 0) handleListMarketItem(showMarketListModal.id, 'sell', price); }} className="w-full bg-amber-600 hover:bg-amber-500 text-white font-bold py-3 rounded-lg shadow flex items-center justify-center gap-2">
                                <Coins className="w-4 h-4"/> 自訂金幣販售
                            </button>
                            <button onClick={() => setSelectingTargetItem(true)} className="w-full bg-pink-600 hover:bg-pink-500 text-white font-bold py-3 rounded-lg shadow flex items-center justify-center gap-2">
                                <ArrowRightLeft className="w-4 h-4"/> 指定交換 (挑選目標)
                            </button>
                            <button onClick={() => handleListMarketItem(showMarketListModal.id, 'trade_open')} className="w-full bg-purple-600 hover:bg-purple-500 text-white font-bold py-3 rounded-lg shadow flex items-center justify-center gap-2">
                                <ArrowRightLeft className="w-4 h-4"/> 開放自由交換 (限同階級)
                            </button>
                            <div className="text-[10px] text-slate-400 text-center pt-2">刊登有效期限為 48 小時，過期可至「我的市集」領回。</div>
                        </div>
                      </>
                  ) : (
                      <>
                        <div className="text-xs text-slate-400 mb-2">請點擊您想交換的目標道具 (僅限同階級)：</div>
                        <div className="grid grid-cols-2 gap-3 max-h-[40vh] overflow-y-auto pr-1">
                            {(() => {
                                const sourceTier = getItemTierInfo(showMarketListModal.type);
                                const eligibleTargets = [...shopItems, ...gachaPool].filter(i => getItemTierInfo(i.type).level === sourceTier.level && i.id !== showMarketListModal.id);
                                
                                if (eligibleTargets.length === 0) return <div className="col-span-2 text-center text-slate-500 py-4 text-xs">沒有同階級的目標可選擇</div>;
                                
                                return eligibleTargets.map(target => (
                                    <div key={`target_${target.id}`} onClick={() => {
                                        const extraStr = prompt('是否願意提供額外加碼金？\n(不加碼請填0，將從您的餘額先扣除託管):', '0');
                                        if (extraStr !== null) {
                                            const extra = parseInt(extraStr) || 0;
                                            if (extra >= 0) handleListMarketItem(showMarketListModal.id, 'trade_specific', 0, target.id, extra);
                                        }
                                    }} className="bg-slate-900 p-2 rounded-xl border border-slate-700 text-center cursor-pointer hover:border-pink-500 transition group relative">
                                        <div className="absolute inset-0 bg-pink-500/10 opacity-0 group-hover:opacity-100 transition rounded-xl pointer-events-none"></div>
                                        <div className="mb-2 mt-1"><MarketItemVisual item={target} sizeClass="w-10 h-10" /></div>
                                        <div className="text-[10px] text-white font-bold truncate px-1">{target.name}</div>
                                    </div>
                                ));
                            })()}
                        </div>
                        <button onClick={() => setSelectingTargetItem(false)} className="w-full bg-slate-700 hover:bg-slate-600 text-white font-bold py-2 rounded-lg shadow mt-2">返回上一步</button>
                      </>
                  )}
              </div>
          </div>
      )}

      {/* 🌟 賣家查看收到的提案 Modal */}
      {viewingOffersFor && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-[90] animate-in fade-in zoom-in-95">
              <div className="bg-slate-800 w-full max-w-sm rounded-2xl p-5 border border-slate-600 shadow-2xl space-y-4 flex flex-col max-h-[85vh]">
                  <div className="flex justify-between items-center border-b border-slate-700 pb-3">
                      <h3 className="font-bold text-lg text-white flex items-center gap-2"><ArrowRightLeft className="w-5 h-5"/> 收到交換提案</h3>
                      <button onClick={() => setViewingOffersFor(null)} className="text-slate-400 hover:text-white"><X className="w-5 h-5"/></button>
                  </div>
                  
                  <div className="overflow-y-auto space-y-3 pr-1">
                      {(() => {
                          const pendingOffers = marketOffers.filter(o => o.listingId === viewingOffersFor.id && o.status === 'pending');
                          if (pendingOffers.length === 0) return <div className="text-center text-slate-500 py-10 text-sm">目前沒有任何提案</div>;
                          
                          return pendingOffers.map(offer => {
                              const offerItem = [...shopItems, ...gachaPool].find(i => i.id === offer.offerItemId);
                              const proposer = allUsers.find(u => u.accountId === offer.proposerId);
                              
                              return (
                                  <div key={offer.id} className="bg-slate-900 p-3 rounded-xl border border-indigo-500/30 shadow-inner">
                                      <div className="flex justify-between items-start mb-3">
                                          <div className="flex items-center gap-3">
                                              <MarketItemVisual item={offerItem} sizeClass="w-10 h-10" />
                                              <div>
                                                  <div className="font-bold text-sm text-white mb-1 line-clamp-1">{offerItem?.name}</div>
                                                  <div className="text-[10px] text-slate-400 flex items-center gap-1"><User className="w-3 h-3"/> 提案人: {proposer?.nickname}</div>
                                              </div>
                                          </div>
                                          {offer.extraGold > 0 && (
                                              <div className="text-right shrink-0">
                                                  <div className="text-[10px] text-yellow-500 font-bold mb-0.5">加碼金</div>
                                                  <div className="text-yellow-400 font-black text-sm flex items-center gap-1 justify-end"><Coins className="w-3 h-3"/> +{offer.extraGold}</div>
                                              </div>
                                          )}
                                      </div>
                                      <div className="flex gap-2">
                                          <button onClick={() => handleRejectOffer(offer)} className="flex-1 bg-slate-700 hover:bg-red-600/80 text-white text-xs font-bold py-2 rounded-lg transition">婉拒</button>
                                          <button onClick={() => handleAcceptTrade(offer, viewingOffersFor)} className="flex-1 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-bold py-2 rounded-lg shadow-md transition">接受交換</button>
                                      </div>
                                  </div>
                              );
                          });
                      })()}
                  </div>
              </div>
          </div>
      )}

      {/* 🌟 買家提出交換提案 Modal (指定交換的嚴格鎖定 & 過濾裝備中) */}
      {showOfferModal && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-[90] animate-in fade-in zoom-in-95">
              <div className="bg-slate-800 w-full max-w-sm rounded-2xl p-6 border border-slate-600 shadow-2xl space-y-4">
                  <div className="flex justify-between items-center border-b border-slate-700 pb-3">
                      <h3 className="font-bold text-lg text-white">提出交換</h3>
                      <button onClick={() => setShowOfferModal(null)} className="text-slate-400 hover:text-white"><X className="w-5 h-5"/></button>
                  </div>
                  <div className="text-xs text-slate-400 mb-2">請選擇您要用來交換的道具：</div>
                  <div className="grid grid-cols-2 gap-2 max-h-[40vh] overflow-y-auto pr-1">
                      {(() => {
                          const targetTierInfo = getItemTierInfo([...shopItems, ...gachaPool].find(i => i.id === showOfferModal.itemId)?.type);
                          
                          // 預先計算玩家背包內各道具數量，以便過濾「唯一且裝備中」的道具
                          const itemCounts = (profile?.purchasedItems || []).reduce((acc: any, id: string) => { acc[id] = (acc[id] || 0) + 1; return acc; }, {});

                          const eligibleItems = [...shopItems, ...gachaPool].filter(i => {
                              if (!itemCounts[i.id]) return false;
                              
                              const count = itemCounts[i.id];
                              const isAvatar = typeof i.type === 'string' && i.type.includes('avatar');
                              const isBg = typeof i.type === 'string' && i.type.includes('background');
                              const isEquipped = (isAvatar && profile?.equippedAvatar === i.imageUrl) || 
                                                 (isBg && profile?.equippedBackground === i.imageUrl) || 
                                                 (!isAvatar && !isBg && profile?.equippedTag?.name === i.name);
                              
                              // 🌟 防呆：如果只有 1 個且正在裝備中，不可用於提案
                              if (isEquipped && count === 1) return false;

                              // 如果是「指定交換」，只能選擇對方指定的那個物品
                              if (showOfferModal.type === 'trade_specific') {
                                  return i.id === showOfferModal.targetItemId;
                              }
                              // 如果是「自由交換」，階級必須相同
                              return getItemTierInfo(i.type).level === targetTierInfo.level;
                          });
                          
                          if (eligibleItems.length === 0) return <div className="col-span-2 text-center text-red-400 py-4 text-xs font-bold leading-relaxed">您背包中沒有符合條件的道具可供交換！<br/>(或者該道具您只剩1個且正在裝備中，請先卸下)</div>;
                          
                          return eligibleItems.map(item => (
                              <div key={`offer_${item.id}`} className="bg-slate-900 p-2 rounded-xl border border-slate-700 text-center relative flex flex-col justify-between">
                                  <div className="mt-2 mb-2"><MarketItemVisual item={item} sizeClass="w-10 h-10" /></div>
                                  <div className="text-[10px] text-white font-bold truncate mb-3 px-1">{item.name}</div>
                                  <button onClick={() => { 
                                      const extra = parseInt(prompt('是否要加碼 KD 幣增加成功率？\n請輸入加碼金額 (不加碼請填 0):', '0') || '0'); 
                                      if (!isNaN(extra) && extra >= 0) handleProposeTrade(showOfferModal, item.id, extra); 
                                  }} className="bg-indigo-600 hover:bg-indigo-500 w-full text-[10px] text-white py-1.5 rounded font-bold shadow transition active:scale-95">
                                      以此提案
                                  </button>
                              </div>
                          ));
                      })()}
                  </div>
                  
                  {/* ✨ 新增：如果是指定交換，顯示強烈提示 */}
                  {showOfferModal.type === 'trade_specific' && (
                      <div className="bg-pink-900/40 border border-pink-500/50 p-3 rounded-lg text-xs text-pink-200 mt-4 text-center leading-relaxed">
                          ⚠️ <b>注意：</b>此為指定交換，按下提案後<br/>交換將會 <b>立刻生效</b> 並轉入託管！<br/>請確認後點選交換。
                      </div>
                  )}
              </div>
          </div>
      )}

      {/* 盲盒動畫與結果 Modal */}
      {isGachaSpinning && (
          <div className="fixed inset-0 bg-black/90 flex flex-col items-center justify-center p-4 z-[100] animate-in fade-in">
              <PackageOpen className="w-24 h-24 text-purple-500 animate-[spin_1s_ease-in-out_infinite] mb-4" />
              <div className="text-xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400 animate-pulse">盲盒開啟中...</div>
          </div>
      )}

      {gachaResult && (
          <div className={`fixed inset-0 bg-black/90 flex items-center justify-center p-4 z-[95] animate-in zoom-in-90 duration-300 ${gachaResult.type === 'sanctuary' ? 'gacha-sanctuary-modal' : ''}`}>
              <div className={`w-full max-w-sm rounded-3xl p-6 text-center shadow-[0_0_40px_rgba(217,70,239,0.3)] relative overflow-hidden border-2 
                  ${gachaResult.type === 'sanctuary' ? 'bg-black border-red-600 shadow-[0_0_80px_rgba(220,38,38,0.8)] animate-[pulse_1s_ease-in-out_infinite]' : 
                  gachaResult.type === 'legendary' ? 'bg-slate-900 border-yellow-400' : 
                  gachaResult.type === 'epic' ? 'bg-slate-900 border-purple-400' : 'bg-slate-800 border-slate-600'}`}>
                  
                  {gachaResult.type === 'sanctuary' && <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/black-scales.png')] opacity-40 mix-blend-overlay animate-[pulse_2s_infinite]"></div>}
                  {gachaResult.type === 'legendary' && <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/20 to-amber-600/20 animate-pulse"></div>}
                  {gachaResult.type === 'epic' && <div className="absolute inset-0 bg-gradient-to-br from-purple-500/20 to-pink-500/20 animate-pulse"></div>}
                  
                  <div className="relative z-10">
                      <div className={`mb-2 text-sm font-bold ${gachaResult.type === 'sanctuary' ? 'text-red-500 drop-shadow-md text-2xl tracking-widest' : 'text-slate-300'}`}>
                          {gachaResult.type === 'sanctuary' ? '「 深 淵 聖 堂 降 臨 」' : '盲盒結果'}
                      </div>
                      
                      <div className="flex justify-center my-6 py-4">
                          {(gachaResult.type === 'epic' || gachaResult.type === 'sanctuary' || gachaResult.type === 'legendary') && gachaResult.item ? (
                              <MarketItemVisual item={gachaResult.item} sizeClass="w-32 h-32" />
                          ) : null}
                          {!gachaResult.item && <Sparkles className={`w-16 h-16 mx-auto ${gachaResult.type.includes('wallet') ? 'text-yellow-400' : 'text-purple-400'}`}/>}
                      </div>

                      <h3 className={`font-black text-xl mb-4 whitespace-pre-line leading-relaxed 
                          ${gachaResult.type === 'sanctuary' ? 'text-red-400 drop-shadow-[0_0_8px_rgba(220,38,38,0.8)]' : 
                          gachaResult.type === 'legendary' ? 'text-yellow-400' : 
                          gachaResult.type === 'epic' ? 'text-purple-300' : 'text-white'}`}>
                          {gachaResult.msg}
                      </h3>
                      
                      {gachaResult.type === 'rare_charm' ? (
                          <button onClick={() => { setGachaResult(null); handleGachaPull(true); }} className="w-full bg-gradient-to-r from-pink-500 to-purple-500 hover:scale-105 text-white font-extrabold py-3 rounded-xl shadow-lg transition">
                              ✨ 使用御守，免費再抽一次！
                          </button>
                      ) : (
                          <button onClick={() => setGachaResult(null)} className={`w-full font-bold py-3 rounded-xl transition ${gachaResult.type === 'sanctuary' ? 'bg-red-900/80 hover:bg-red-800 text-red-100 border border-red-500 shadow-[0_0_15px_rgba(220,38,38,0.5)]' : 'bg-slate-700 hover:bg-slate-600 text-white'}`}>
                              收下戰利品
                          </button>
                      )}
                  </div>
              </div>
          </div>
      )}

      {/* 成功通知 Modal */}
      {successModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-[90] animate-in fade-in zoom-in-95">
          <div className="bg-slate-800 w-full max-w-xs rounded-2xl p-6 border-2 border-emerald-500/50 text-center shadow-2xl space-y-4 relative">
            <CheckCircle2 className="w-16 h-16 text-emerald-400 mx-auto animate-pulse" />
            <h3 className="font-bold text-xl text-white">{successModal.title}</h3>
            <p className="text-sm text-slate-300 whitespace-pre-line leading-relaxed">{successModal.message}</p>
            <button onClick={() => setSuccessModal(null)} className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-extrabold py-3 rounded-lg shadow-lg transition active:scale-95">
              確認並關閉
            </button>
          </div>
        </div>
      )}

      {/* 新稱號解鎖通知 Modal */}
      {newUnlockedTitle && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-[95] animate-in fade-in zoom-in-95" onClick={() => setNewUnlockedTitle(null)}>
          <div className={`w-full max-w-sm rounded-2xl p-6 border-2 shadow-2xl relative overflow-hidden ${getLevelStyle(newUnlockedTitle.level)}`} onClick={e => e.stopPropagation()}>
            <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-white/20 to-transparent pointer-events-none"></div>
            <button onClick={() => setNewUnlockedTitle(null)} className="absolute top-4 right-4 text-black/50 hover:text-black z-10"><X className="w-5 h-5"/></button>
            <div className="text-center relative z-10">
                <div className="text-sm font-bold mb-2 opacity-80">🎉 恭喜達成條件，解鎖全新稱號 🎉</div>
                <Crown className="w-16 h-16 mx-auto mb-3 opacity-90 drop-shadow-md animate-bounce" />
                <h3 className="font-bold text-3xl mb-4 drop-shadow-lg tracking-wider">{newUnlockedTitle.name}</h3>
                <div className="bg-black/30 rounded-xl p-4 mb-4 backdrop-blur-md border border-white/20 shadow-inner">
                  <p className="text-sm font-bold leading-relaxed italic drop-shadow-sm text-white/90">
                    {newUnlockedTitle.flavor}
                  </p>
                </div>
                <button onClick={() => setNewUnlockedTitle(null)} className="w-full bg-white/20 hover:bg-white/30 text-black font-extrabold py-3 rounded-lg shadow transition border border-white/30 active:scale-95">
                  太棒了，立刻收下！
                </button>
            </div>
          </div>
        </div>
      )}
      
      {/* 購買確認 Modal */}
      {buyingItem && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-[90] animate-in fade-in zoom-in-95">
          <div className="bg-slate-800 w-full max-w-xs rounded-2xl p-6 border border-slate-600 text-center shadow-2xl">
            <h3 className="font-bold text-lg text-white mb-2">確認購買</h3>
            <p className="text-sm text-slate-300 mb-4">即將購買 {buyingItem.type.includes('avatar') ? '專屬頭像' : buyingItem.type.includes('background') ? '背景圖片' : '粉絲標籤'} <br/><span className="font-bold text-blue-400">{buyingItem.name}</span></p>
            <div className="bg-slate-900 rounded-lg p-3 mb-6 flex justify-between items-center text-sm border border-slate-700">
              <span className="text-slate-400">花費金額</span>
              <span className="text-yellow-400 font-bold">{Number(buyingItem.price || 0).toLocaleString()} KD</span>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setBuyingItem(null)} className="flex-1 bg-slate-700 hover:bg-slate-600 py-2 rounded-lg text-sm font-bold text-white transition">取消</button>
              <button onClick={confirmPurchase} disabled={isSubmitting} className="flex-1 bg-indigo-600 hover:bg-indigo-500 py-2 rounded-lg text-sm font-bold text-white shadow-lg transition disabled:opacity-50">
                  {isSubmitting ? '處理中...' : '確認付款'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 賭神祝福領取成功彈窗 */}
      {blessingResultModal !== null && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-[80] animate-in fade-in zoom-in-95">
          <div className="bg-slate-800 w-full max-w-xs rounded-2xl p-6 border-2 border-yellow-500 text-center shadow-2xl space-y-4">
            <Dices className="w-16 h-16 text-yellow-400 mx-auto animate-bounce" />
            <h3 className="font-bold text-xl text-yellow-400">高進的祝福發動！</h3>
            <p className="text-xs text-slate-300">賭神看見了你的堅持，獲得了救濟金：</p>
            <div className="bg-slate-900 py-3 rounded-lg border border-slate-700 text-2xl font-black text-yellow-400">
              +{blessingResultModal.toLocaleString()} KD
            </div>
            <button onClick={() => setBlessingResultModal(null)} className="w-full bg-gradient-to-r from-yellow-500 to-amber-600 hover:from-yellow-400 hover:to-amber-500 text-yellow-950 font-extrabold py-3 rounded-lg shadow transition active:scale-95 disabled:opacity-50">
              確認並東山再起！
            </button>
          </div>
        </div>
      )}

      {/* 稱號說明 Modal */}
      {selectedAchievement && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-[90] animate-in fade-in zoom-in-95" onClick={() => setSelectedAchievement(null)}>
          <div className={`w-full max-w-sm rounded-2xl p-6 border-2 shadow-2xl relative overflow-hidden ${getLevelStyle(selectedAchievement.level)}`} onClick={e => e.stopPropagation()}>
            <button onClick={() => setSelectedAchievement(null)} className="absolute top-4 right-4 text-black/50 hover:text-black"><X className="w-5 h-5"/></button>
            <Crown className="w-12 h-12 mx-auto mb-3 opacity-80 drop-shadow-md" />
            <h3 className="font-bold text-2xl text-center mb-4 drop-shadow-md tracking-wider">{selectedAchievement.name}</h3>
            <div className="bg-black/20 rounded-lg p-4 mb-4 backdrop-blur-sm border border-white/10 shadow-inner">
              <p className="text-sm font-bold leading-relaxed italic drop-shadow-sm">
                {selectedAchievement.flavor}
              </p>
            </div>
            <div className="text-xs text-center opacity-80 border-t border-black/10 pt-3">
              <span className="font-bold">解鎖條件：</span>{selectedAchievement.condition}
            </div>
          </div>
        </div>
      )}

      {/* 下注 Modal */}
      {selectedMarket && selectedOption && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-[90] animate-in fade-in zoom-in-95">
          <div className="bg-slate-800 w-full max-w-sm rounded-2xl overflow-hidden border border-slate-600 shadow-2xl">
            <div className="bg-slate-700 p-4 flex justify-between items-center border-b border-slate-600">
              <h3 className="font-bold text-lg">確認預測</h3>
              <button onClick={() => setSelectedMarket(null)} className="text-slate-400 hover:text-white p-1"><X className="w-5 h-5"/></button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <div className="text-xs text-slate-400 mb-1 truncate">{selectedMarket.title}</div>
                <div className="bg-slate-900 p-4 rounded-lg flex justify-between items-center border border-slate-700 mt-2">
                  <div><div className="text-xs text-pink-500 font-bold mb-1">{selectedPlayType.name}</div><div className="font-bold"><IdolLabelRenderer label={selectedOption.label} /></div></div>
                  <span className="text-yellow-400 font-bold bg-yellow-400/10 px-2 py-1 rounded">x {Number(selectedOption.currentOdds || selectedOption.odds || 1).toFixed(2)}</span>
                </div>
              </div>
              <div>
                <input type="number" value={betAmount} onChange={(e) => setBetAmount(e.target.value)} placeholder="輸入 KD 幣數量..." className="w-full bg-slate-900 border border-slate-600 rounded-lg px-4 py-3 focus:outline-none focus:border-pink-500" />
                <div className="flex gap-2 mt-2">
                  {[100, 500, 1000, 'ALL'].map(val => (
                    <button key={val} onClick={() => setBetAmount(val === 'ALL' ? (profile?.balance || 0).toString() : val.toString())} className="flex-1 bg-slate-700 hover:bg-slate-600 text-xs py-2 rounded">
                      {val === 'ALL' ? '全部' : `+${val}`}
                    </button>
                  ))}
                </div>
              </div>
              {betAmount && !isNaN(parseInt(betAmount)) && (
                <div className="bg-green-900/20 p-3 rounded-lg border border-green-500/30 flex justify-between items-center text-sm relative overflow-hidden">
                  {hasSanctuaryBonus && <div className="absolute top-0 right-0 bg-red-600 text-white text-[8px] font-black px-1.5 py-0.5 rounded-bl shadow-md">聖堂加成 +1%</div>}
                  <span className="text-green-400 text-xs">預期拿回<br/>(本金 + 本金x賠率)</span>
                  <span className="font-bold text-green-400 text-lg">
                      {(
                          (parseInt(betAmount) + Math.floor(parseInt(betAmount) * Number(selectedOption.currentOdds || selectedOption.odds || 1))) 
                          + (hasSanctuaryBonus ? Math.floor((parseInt(betAmount) + Math.floor(parseInt(betAmount) * Number(selectedOption.currentOdds || selectedOption.odds || 1))) * 0.01) : 0)
                      ).toLocaleString()} KD
                  </span>
                </div>
              )}
              {betErrorMsg && <div className="text-red-400 text-sm flex items-center gap-1 bg-red-900/20 p-2 rounded"><AlertCircle className="w-4 h-4" /> {betErrorMsg}</div>}
              <button onClick={handlePlaceBet} disabled={!betAmount || isSubmitting} className="w-full bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 text-white font-bold py-3 px-4 rounded-lg disabled:opacity-50 mt-2 shadow-lg transition active:scale-95">
                {isSubmitting ? '處理中...' : '確認下注'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 開獎 Modal */}
      {resolvingMarket && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-[90] animate-in fade-in zoom-in-95">
          <div className="bg-slate-800 w-full max-w-sm rounded-2xl overflow-hidden border border-slate-600 flex flex-col max-h-[80vh] shadow-2xl">
            <div className="bg-slate-700 p-4 flex justify-between items-center border-b border-slate-600"><h3 className="font-bold text-lg">開獎派彩</h3><button onClick={() => setResolvingMarket(null)} className="text-slate-400 hover:text-white"><X className="w-5 h-5"/></button></div>
            <div className="p-5 overflow-y-auto space-y-4">
              <div className="font-bold text-white mb-2">{resolvingMarket.title}</div>
              <div className="text-xs text-yellow-400 bg-yellow-900/30 p-2 rounded border border-yellow-500/30 leading-relaxed">請勾選所有中獎的選項（可複選），未勾選者視為未中獎。派彩將自動累加同一玩家在不同玩法中的獎金。</div>
              {(resolvingMarket.playTypes || []).map((pt: any) => (
                <div key={pt.id} className="bg-slate-900 rounded-lg p-3 border border-slate-700">
                  <div className="text-xs text-pink-400 font-bold mb-2">{pt.name}</div>
                  <div className="space-y-2">
                    {(pt.options || []).map((opt: any) => (
                      <label key={opt.id} className="flex items-center gap-2 cursor-pointer p-1.5 hover:bg-slate-800 rounded transition">
                        <input type="checkbox" checked={winningOptions.includes(opt.id)} onChange={(e) => { if (e.target.checked) setWinningOptions([...winningOptions, opt.id]); else setWinningOptions(winningOptions.filter(id => id !== opt.id)); }} className="w-4 h-4 rounded border-slate-500 text-green-500" />
                        <span className="text-sm flex-1"><IdolLabelRenderer label={opt.label} /></span>
                      </label>
                    ))}
                  </div>
                </div>
              ))}
              <button onClick={confirmResolveMarket} className="w-full bg-green-600 hover:bg-green-500 text-white font-bold py-3 rounded-lg mt-4 shadow-lg transition">送出結算與派彩</button>
            </div>
          </div>
        </div>
      )}

      {/* 從名冊選人 Modal (單選) */}
      {selectingRosterFor && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-[90] animate-in fade-in zoom-in-95">
              <div className="bg-slate-800 w-full max-w-sm rounded-2xl overflow-hidden border border-slate-600 flex flex-col max-h-[80vh] shadow-2xl">
                  <div className="bg-slate-700 p-4 flex justify-between items-center border-b border-slate-600">
                      <h3 className="font-bold text-lg flex items-center gap-2"><Users className="w-5 h-5"/> 選擇參賽選手</h3>
                      <button onClick={() => setSelectingRosterFor(null)} className="text-slate-400 hover:text-white"><X className="w-5 h-5"/></button>
                  </div>
                  <div className="p-4 overflow-y-auto space-y-2">
                      <div className="text-xs text-emerald-400 bg-emerald-900/30 p-2 rounded mb-2 border border-emerald-500/30">點擊選手即可快速加入至當前玩法的選項中。</div>
                      {idolRoster.length === 0 ? (
                          <div className="text-center text-slate-500 py-6">名單是空的！請先至「名冊」建立選手。</div>
                      ) : (
                          idolRoster.map(idol => (
                              <button key={`sel_${idol.id}`} onClick={() => {
                                  const n = [...newMarketPlayTypes];
                                  const targetPt = n[selectingRosterFor.ptIdx];
                                  const labelWithGroup = idol.group !== '未分類' ? `${idol.name}|${idol.group}` : idol.name;
                                  
                                  if (targetPt.options.length === 1 && targetPt.options[0].label === '') {
                                      targetPt.options[0].label = labelWithGroup;
                                  } else {
                                      targetPt.options.push({id: `opt_${Date.now()}_${Math.random()}`, label: labelWithGroup, odds: 1.5});
                                  }
                                  setNewMarketPlayTypes(n);
                                  setSelectingRosterFor(null);
                                  showToast(`已加入: ${idol.name}`);
                              }} className="w-full bg-slate-900 hover:bg-slate-700 p-3 rounded-lg border border-slate-700 text-left transition flex justify-between items-center group">
                                  <span className="font-bold text-white text-sm">{idol.name}</span>
                                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-slate-400 border border-slate-600 group-hover:bg-slate-600 group-hover:text-white transition">{idol.group}</span>
                              </button>
                          ))
                      )}
                  </div>
              </div>
          </div>
      )}

      {/* 商店上架 Modal (合併管理盲盒與一般商品) */}
      {showShopModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-[90] animate-in fade-in zoom-in-95">
          <div className="bg-slate-800 w-full max-w-sm rounded-2xl border border-slate-600 overflow-hidden shadow-2xl">
            <div className="bg-slate-700 p-4 flex justify-between items-center border-b border-slate-600"><h3 className="font-bold text-lg">{isGachaItem ? '🎁 建立盲盒專屬獎勵' : '上架一般商品'}</h3><button onClick={() => setShowShopModal(false)} className="text-slate-400 hover:text-white"><X className="w-5 h-5"/></button></div>
            <div className="p-5 space-y-4">
              <div className="flex bg-slate-900 rounded p-1 border border-slate-700">
                  <select value={shopItemType} onChange={e => {
                      const v = e.target.value;
                      setShopItemType(v);
                      if (v === 'sanctuary_tag') setShopItemColor('sanctuary_hellfire');
                      if (v === 'sanctuary_avatar') setShopItemFrame('sanctuary_challenger_red');
                  }} className="w-full bg-transparent text-sm font-bold text-white outline-none py-1">
                      {!isGachaItem ? (
                          <>
                              <option value="tag">一般標籤</option>
                              <option value="avatar">一般頭像</option>
                              <option value="background">個人背景圖</option>
                          </>
                      ) : (
                          <>
                              <option value="epic_tag">史詩標籤 (20%)</option>
                              <option value="legendary_avatar">傳奇頭像 (15%)</option>
                              <option value="sanctuary_tag">聖堂標籤 (5%)</option>
                              <option value="sanctuary_avatar">聖堂頭像 (5%)</option>
                          </>
                      )}
                  </select>
              </div>
              
              <div>
                <input type="text" value={shopItemName} onChange={e => setShopItemName(e.target.value)} className="w-full bg-slate-900 border border-slate-600 rounded p-2 text-sm text-white focus:border-indigo-500" placeholder={shopItemType.includes('avatar') ? "輸入頭像名稱" : "輸入標籤/背景名稱"}/>
                <input type="text" value={shopItemDesc} onChange={e => setShopItemDesc(e.target.value)} className="w-full bg-slate-900 border border-slate-600 rounded p-2 text-sm text-white focus:border-indigo-500 mt-2" placeholder="設定商品描述 (滑鼠移入時顯示，選填)..."/>
              </div>
              
              {(shopItemType.includes('avatar') || shopItemType.includes('background')) && (
                <div className="space-y-3">
                  <input type="text" value={shopItemUrl} onChange={e => setShopItemUrl(e.target.value)} className="w-full bg-slate-900 border border-slate-600 rounded p-2 text-sm text-white focus:border-purple-500" placeholder="貼上圖片公開網址 (URL)..."/>
                  
                  {isGachaItem && shopItemType === 'legendary_avatar' && (
                      <div className="bg-slate-900 p-3 rounded-xl border border-slate-700">
                          <label className="text-xs text-yellow-400 font-bold mb-2 block">👑 選擇傳奇動態邊框</label>
                          <select value={shopItemFrame} onChange={e => setShopItemFrame(e.target.value)} className="w-full bg-slate-800 border border-slate-600 rounded p-2 text-sm text-white outline-none">
                              <option value="gold_flow">流光璀璨金 (光束旋轉)</option>
                              <option value="purple_neon">賽博霓虹紫 (光圈閃爍)</option>
                              <option value="cyan_glitch">幻影科技青 (斷點交錯)</option>
                          </select>
                      </div>
                  )}

                  {/* 🌟 聖堂頭像選項：新增紅、靛、白選擇 */}
                  {isGachaItem && shopItemType === 'sanctuary_avatar' && (
                      <div className="bg-slate-900 p-3 rounded-xl border border-slate-700">
                          <label className="text-xs text-red-400 font-bold mb-2 block">🩸 選擇深淵霸主印記顏色</label>
                          <select value={shopItemFrame} onChange={e => setShopItemFrame(e.target.value)} className="w-full bg-slate-800 border border-slate-600 rounded p-2 text-sm text-white outline-none">
                              <option value="sanctuary_challenger_red">🔥 地獄烈火紅</option>
                              <option value="sanctuary_challenger_indigo">🌌 深淵幽光靛</option>
                              <option value="sanctuary_challenger_white">✨ 虛無純潔白</option>
                          </select>
                      </div>
                  )}
                </div>
              )}

              {shopItemType.includes('tag') && (
                  <div className="space-y-3 mt-2 border-t border-slate-700 pt-3">
                      {shopItemType !== 'sanctuary_tag' && (
                          <div>
                              <label className="text-xs text-slate-400 mb-2 block">🎨 選擇顏色</label>
                              <div className="flex gap-2 flex-wrap">
                                  {Object.entries(TAG_COLORS).filter(([key]) => (isGachaItem ? key.startsWith('epic_') : (!key.startsWith('epic_') && !key.startsWith('sanctuary_')))).map(([key, style]) => (
                                      <button key={key} onClick={() => setShopItemColor(key)} className={`w-6 h-6 rounded-full border-2 transition-all ${shopItemColor === key ? 'border-white scale-110 shadow-lg' : 'border-transparent'} ${style.bg.replace('/80','')}`}></button>
                                  ))}
                              </div>
                          </div>
                      )}
                      
                      {/* 新增：後台聖堂專屬色選擇 */}
                      {shopItemType === 'sanctuary_tag' && (
                          <div>
                              <label className="text-xs text-slate-400 mb-2 block">🎨 選擇聖堂專屬氣息</label>
                              <select value={shopItemColor} onChange={e => setShopItemColor(e.target.value)} className="w-full bg-slate-800 border border-slate-600 rounded p-2 text-sm text-white outline-none mb-2 focus:border-red-500">
                                  <option value="sanctuary_hellfire">🔥 地獄烈火紅</option>
                                  <option value="sanctuary_indigo">🌌 深淵幽光靛</option>
                              </select>
                          </div>
                      )}

                      <div>
                          <label className="text-xs text-slate-400 mb-2 block flex items-center justify-between">
                              <span>✨ 選擇內建圖示 (或輸入自訂)</span>
                          </label>
                          <div className="flex gap-2 mb-3">
                              <input type="text" maxLength={2} value={customIconInput} onChange={e => { setCustomIconInput(e.target.value); setShopItemIcon(''); }} className="w-16 text-center bg-slate-800 border border-slate-600 rounded p-1.5 text-sm text-white focus:border-pink-500 outline-none" placeholder="字元"/>
                              <div className="text-[10px] text-slate-500 flex items-center">若填寫此格，將以此字元符號作為圖示。若要使用下方內建發光圖示，請清空此格。</div>
                          </div>
                          
                          <div className="flex gap-2 flex-wrap max-h-24 overflow-y-auto pr-1">
                              {Object.entries(TAG_ICONS).map(([key, Icon]) => (
                                  <button key={key} onClick={() => { setShopItemIcon(key); setCustomIconInput(''); }} className={`p-1.5 rounded-lg border transition-all ${(shopItemIcon === key && !customIconInput) ? 'bg-slate-600 border-white text-white shadow-md' : 'border-slate-600 text-slate-400 hover:bg-slate-700'}`}>
                                      <Icon className="w-4 h-4" />
                                  </button>
                              ))}
                          </div>
                      </div>
                      <div className="bg-slate-900 p-3 rounded-lg flex justify-center items-center border border-slate-700">
                          <span className="text-xs text-slate-500 mr-2">預覽：</span>
                          <FanTag tag={{ name: shopItemName || '預覽標籤', icon: customIconInput.trim() || shopItemIcon, color: shopItemColor, description: shopItemDesc }} />
                      </div>
                  </div>
              )}

              {!isGachaItem && (
                  <div>
                    <input type="number" value={shopItemPrice} onChange={e => setShopItemPrice(e.target.value)} className="w-full bg-slate-900 border border-slate-600 rounded p-2 text-sm text-yellow-400 font-bold focus:border-indigo-500" placeholder="設定販售價格 (KD幣)..."/>
                  </div>
              )}
              
              <button onClick={confirmCreateShopItem} className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 rounded-lg mt-2 shadow-lg transition">確認建立</button>
            </div>
          </div>
        </div>
      )}

      {/* 調整賠率 Modal */}
      {editingOddsMarket && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-[90] animate-in fade-in zoom-in-95">
          <div className="bg-slate-800 w-full max-w-sm rounded-2xl border border-slate-600 overflow-hidden max-h-[80vh] flex flex-col shadow-2xl">
            <div className="bg-slate-700 p-4 flex justify-between items-center border-b border-slate-600"><h3 className="font-bold text-lg">調整賠率 (基礎流動性)</h3><button onClick={() => setEditingOddsMarket(null)} className="text-slate-400 hover:text-white"><X className="w-5 h-5"/></button></div>
            <div className="p-5 overflow-y-auto space-y-4">
              <div className="text-xs text-slate-400 bg-slate-900 p-2 rounded border border-slate-700">
                {editingOddsMarket.isDynamic ? 
                  <span className="text-indigo-400 flex items-center gap-1"><Activity className="w-3 h-3"/> 此賽事已開啟浮動賠率，調整此處將改變「虛擬基礎權重池」，現有與未來的浮動計算都會受影響。</span> : 
                  '修改後的固定賠率只會影響「未來」下注的玩家，已下注的注單將被安全鎖定。'}
              </div>
              {(editedPlayTypes || []).map((pt: any, ptIdx: number) => (
                <div key={pt.id} className="bg-slate-900 rounded-lg p-3 border border-slate-700">
                  <div className="text-xs text-blue-400 font-bold mb-2">{pt.name}</div>
                  <div className="space-y-2">
                    {(pt.options || []).map((opt: any, optIdx: number) => (
                      <div key={opt.id} className="flex items-center gap-2">
                        <span className="text-sm flex-1 truncate"><IdolLabelRenderer label={opt.label} /></span>
                        <input type="number" step="0.1" value={opt.odds} onChange={(e) => { const newTypes = [...editedPlayTypes]; newTypes[ptIdx].options[optIdx].odds = parseFloat(e.target.value) || 0; setEditedPlayTypes(newTypes); }} className="w-20 bg-slate-800 border border-slate-600 rounded px-2 py-1 text-sm text-yellow-400 font-bold outline-none focus:border-blue-500" />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
              <button onClick={async () => { await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'game_markets', editingOddsMarket.id), { playTypes: editedPlayTypes }); showToast('賠率更新成功'); setEditingOddsMarket(null); }} className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-lg mt-4 shadow-lg transition">儲存最新賠率</button>
            </div>
          </div>
        </div>
      )}

      {/* 確認視窗 */}
      {confirmDialog && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-[100] animate-in fade-in zoom-in-95">
          <div className="bg-slate-800 w-full max-w-xs rounded-2xl p-6 border border-slate-600 text-center shadow-2xl">
            <h3 className="font-bold text-white mb-4 leading-relaxed whitespace-pre-line">{confirmDialog.msg}</h3>
            <div className="flex gap-3">
              <button onClick={() => setConfirmDialog(null)} className="flex-1 bg-slate-700 hover:bg-slate-600 py-2 rounded-lg text-sm font-bold transition">取消</button>
              <button onClick={() => { confirmDialog.action(); setConfirmDialog(null); }} className="flex-1 bg-red-600 hover:bg-red-500 py-2 rounded-lg text-sm font-bold shadow-lg transition">確認執行</button>
            </div>
          </div>
        </div>
      )}

      {/* 查看玩家戰績 Modal (完美同步排版與進階數據) */}
      {viewedUserStats && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-[100] animate-in fade-in zoom-in-95" onClick={() => setViewedUserStats(null)}>
          {(() => {
            // 即時計算被查看玩家的進階數據
            const userBets = allBets.filter(b => b.userId === viewedUserStats.accountId);
            const resolved = userBets.filter(b => b.status !== 'pending');
            const won = resolved.filter(b => b.status === 'won');
            const winRate = resolved.length > 0 ? Math.round((won.length / resolved.length) * 100) : 0;
            
            const biggestWin = won.length > 0 ? Math.max(...won.map(b => b.potentialWin || 0)) : 0;
            
            const typeCounts: Record<string, number> = {};
            userBets.forEach(b => { typeCounts[b.playTypeName] = (typeCounts[b.playTypeName] || 0) + 1; });
            let favoriteType = '尚未分析'; let maxCount = 0;
            for (const [type, count] of Object.entries(typeCounts)) {
                if (count > maxCount) { maxCount = count; favoriteType = type; }
            }

            const chronologicalResolved = [...resolved].sort((a: any, b: any) => (a.createdAt || 0) - (b.createdAt || 0));
            let currentStreak = 0; let maxStreak = 0;
            for (const bet of chronologicalResolved) {
                if (bet.status === 'won') { currentStreak++; if (currentStreak > maxStreak) maxStreak = currentStreak; }
                else if (bet.status === 'lost') { currentStreak = 0; }
            }
            
            return (
              <div className="bg-slate-800 w-full max-w-xs rounded-2xl p-6 pt-12 border border-slate-600 text-center relative shadow-2xl overflow-hidden" onClick={e => e.stopPropagation()}>
                
                {/* 🌟 玩家背景圖層 */}
                {viewedUserStats.equippedBackground && (
                    <div className="absolute inset-0 z-0 pointer-events-none">
                        <div className="absolute inset-0 bg-cover bg-center opacity-40 mix-blend-screen" style={{ backgroundImage: `url(${viewedUserStats.equippedBackground})` }} />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/80 to-transparent"></div>
                    </div>
                )}

                {/* 🌟 稱號釘在最頂端 */}
                {viewedUserStats.equippedTitle && (
                  <div className="absolute top-1.5 left-1/2 -translate-x-1/2 z-20 w-max">
                      <div className={`inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[10px] font-bold shadow-lg ${getLevelStyle(viewedUserStats.equippedTitle.level)}`}>
                        <Crown className="w-3 h-3 opacity-70"/> 稱號：{viewedUserStats.equippedTitle.name}
                      </div>
                  </div>
                )}

                <button onClick={() => setViewedUserStats(null)} className="absolute top-4 right-4 text-slate-400 hover:text-white z-20"><X className="w-5 h-5"/></button>
                
                {/* 頭像與標籤完美置中排版 */}
                <div className="mx-auto flex flex-col items-center justify-center mb-6 relative z-10 w-fit">
                    <UserAvatar p={viewedUserStats} size="w-24 h-24"/>
                    {viewedUserStats.equippedTag && (
                        <div className="mt-6 z-40 hover:scale-105 transition-transform duration-300">
                            <FanTag tag={viewedUserStats.equippedTag} className="scale-105 shadow-[0_4px_15px_rgba(0,0,0,0.6)] border border-slate-700" />
                        </div>
                    )}
                </div>

                <h3 className="font-bold text-lg text-white mb-2 mt-3 flex justify-center items-center flex-wrap relative z-10">
                    <span>{String(viewedUserStats.nickname || '')}</span>
                    <span className="text-slate-500 text-xs font-normal ml-1">#{String(viewedUserStats.accountId || '')}</span>
                </h3>

                <div className="text-yellow-400 font-bold mb-4 bg-slate-900/80 inline-block px-4 py-1.5 rounded-full text-sm border border-slate-700 shadow-inner relative z-10">
                    <span className="flex items-center gap-1.5"><Coins className="w-4 h-4"/> {Number(viewedUserStats.balance || 0).toLocaleString()} KD</span>
                </div>
                
                <div className="grid grid-cols-2 gap-2 text-center border-t border-slate-700 pt-4 mb-3 relative z-10">
                  <div><div className="text-[10px] text-slate-400 mb-1">總下注</div><div className="font-bold text-base text-white">{userBets.length}</div></div>
                  <div><div className="text-[10px] text-slate-400 mb-1">勝率</div><div className="font-bold text-base text-pink-400">{winRate}%</div></div>
                </div>

                {/* ✨ 新增：進階雷達數據 */}
                <div className="grid grid-cols-2 gap-2 relative z-10">
                  <div className="bg-slate-900/60 p-2 rounded-lg border border-slate-700/50 flex flex-col items-center justify-center">
                      <span className="text-[9px] text-slate-400 mb-0.5">擅長玩法</span>
                      <span className="font-bold text-xs text-indigo-400 truncate w-full px-1">{favoriteType}</span>
                  </div>
                  <div className="bg-slate-900/60 p-2 rounded-lg border border-slate-700/50 flex flex-col items-center justify-center">
                      <span className="text-[9px] text-slate-400 mb-0.5">最高連勝 / 目前</span>
                      <span className="font-bold text-xs text-orange-400">{maxStreak} <span className="text-slate-500 text-[9px]">/ {currentStreak}</span></span>
                  </div>
                  <div className="col-span-2 bg-gradient-to-r from-yellow-900/40 to-amber-900/40 p-2.5 rounded-lg border border-yellow-500/30 flex justify-between items-center shadow-inner">
                      <span className="text-[10px] text-yellow-500/80 font-bold">歷史最高獲利</span>
                      <span className="font-black text-yellow-400 text-xs flex items-center gap-1"><Coins className="w-3 h-3"/> {biggestWin.toLocaleString()} KD</span>
                  </div>
                </div>

              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
}