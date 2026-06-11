import { useState, useEffect, useRef, useCallback } from 'react';
import { supabase } from './supabaseClient';
import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  LineChart, Line
} from 'recharts';

// ═══════════════════════════════════════════════
// 12 MỤC CỐ ĐỊNH
// ═══════════════════════════════════════════════
const DEFAULT_TASKS = [
  { id: 'phan-su-ban',    label: 'Phận sự ban',            color: '#6366f1', icon: '🏛️', category: 'good' },
  { id: 'phan-su-dt',     label: 'Phận sự ĐT',             color: '#8b5cf6', icon: '📞', category: 'good' },
  { id: 'bo-thi',         label: 'Bố thí',                 color: '#ec4899', icon: '🙏', category: 'good' },
  { id: 'thoi-khoa',      label: 'Thời khóa/nghe Pháp',    color: '#f59e0b', icon: '📿', category: 'good' },
  { id: 'hoc-phtx',       label: 'Học PHTX',               color: '#14b8a6', icon: '📖', category: 'good' },
  { id: 'ky-nang-khac',   label: 'Học/làm kỹ năng khác',   color: '#10b981', icon: '🛠️', category: 'good' },
  { id: 'ngu',            label: 'Đi ngủ',                 color: '#3b82f6', icon: '😴', category: 'neutral' },
  { id: 'nghi-ngoi',      label: 'Nghỉ ngơi',              color: '#06b6d4', icon: '🌿', category: 'neutral' },
  { id: 'an-uong',        label: 'Ăn uống/đi dạo',         color: '#84cc16', icon: '🍜', category: 'neutral' },
  { id: 'cong-hanh',      label: 'Đi công hạnh',           color: '#a3e635', icon: '🚶', category: 'neutral' },
  { id: 'tam-goi',        label: 'Tắm gội, giặt giũ',      color: '#38bdf8', icon: '🚿', category: 'neutral' },
  { id: 'giai-tri',       label: 'Giải trí/MXH',           color: '#ef4444', icon: '📱', category: 'bad' },
];

const CATEGORY_META = {
  good:    { label: 'Loại 1 – Tốt',        color: '#10b981', bg: 'bg-emerald-50',  border: 'border-emerald-200', text: 'text-emerald-700', icon: '⭐' },
  neutral: { label: 'Loại 2 – Trung tính', color: '#06b6d4', bg: 'bg-cyan-50',     border: 'border-cyan-200',    text: 'text-cyan-700',    icon: '⚪' },
  bad:     { label: 'Loại 3 – Xấu',        color: '#ef4444', bg: 'bg-red-50',      border: 'border-red-200',     text: 'text-red-700',     icon: '⚠️' },
};

// ═══════════════════════════════════════════════
// BẢNG ĐÁNH GIÁ
// ═══════════════════════════════════════════════
const RATING_TABLE = [
  { min: 58, title: 'ĐỈNH CỦA ĐỈNH',  sub: 'Xuất sắc! Hãy tiếp tục duy trì phong độ nhé',                        icon: '🏆', gradient: 'from-yellow-400 to-amber-500' },
  { min: 55, title: 'ĐỈNH CAO',        sub: 'Tuyệt vời! Hãy tiếp tục duy trì phong độ và làm tốt hơn nữa nhé',   icon: '🥇', gradient: 'from-amber-400 to-orange-400' },
  { min: 50, title: 'QUÁ XUẤT SẮC',   sub: 'Rất tuyệt! Hãy tiếp tục duy trì phong độ và làm tốt hơn nữa nhé',   icon: '🌟', gradient: 'from-indigo-400 to-purple-500' },
  { min: 46, title: 'QUÁ TUYỆT VỜI',  sub: 'Tốt lắm! Hãy cố gắng làm tốt hơn nhé',                              icon: '✨', gradient: 'from-blue-400 to-indigo-500' },
  { min: 42, title: 'TUYỆT VỜI',       sub: 'Hãy cố gắng để nâng cao điểm số và làm tốt hơn nhé',                icon: '😊', gradient: 'from-cyan-400 to-blue-500' },
  { min: 38, title: 'TẠM ĐƯỢC',        sub: 'Hãy cố gắng để nâng cao điểm số và làm tốt hơn nhé',                icon: '🙂', gradient: 'from-teal-400 to-cyan-500' },
  { min: 33, title: 'BÌNH THƯỜNG',     sub: 'Chưa được! Hãy cố gắng vươn lên nhé',                                icon: '😐', gradient: 'from-gray-400 to-slate-500' },
  { min: 29, title: 'KHÔNG ĐƯỢC',      sub: 'Không được rồi! Hãy cố gắng vươn lên nhé',                          icon: '😕', gradient: 'from-orange-400 to-red-400' },
  { min: 25, title: 'BUỒN',            sub: 'Buồn quá! Hôm sau phải cố gắng vươn lên nhé',                        icon: '😢', gradient: 'from-red-400 to-rose-500' },
  { min: 21, title: 'QUÁ BUỒN',        sub: 'Buồn quá! Hôm sau phải cố gắng vươn lên nhé',                        icon: '😭', gradient: 'from-rose-500 to-red-600' },
  { min: 17, title: 'TỆ',              sub: 'Buồn quá! Hôm sau phải cố gắng vươn lên nhé',                        icon: '😞', gradient: 'from-red-600 to-rose-700' },
  { min: 13, title: 'QUÁ TỆ',          sub: 'Buồn quá! Hôm sau phải cố gắng vươn lên nhé',                        icon: '💔', gradient: 'from-red-700 to-red-900' },
  { min:  0, title: 'CHƯA CÓ DỮ LIỆU',sub: 'Hãy bắt đầu ghi nhận thời gian hôm nay!',                            icon: '📋', gradient: 'from-gray-300 to-gray-400' },
];
function getRating(pct) { for (const r of RATING_TABLE) if (pct >= r.min) return r; return RATING_TABLE[RATING_TABLE.length-1]; }

// ═══════════════════════════════════════════════
// PHÁP NGỮ / TRÍCH DẪN THEO RATING
// ═══════════════════════════════════════════════
const QUOTES = {
  top:    ['Giọt nước chảy mãi đục thành đá. Kiên trì tu tập, phước đức vô lượng.', 'Mỗi phút dành cho điều lành là một bước đến giải thoát.', 'Hãy sống trọn vẹn từng khoảnh khắc trong chánh niệm.'],
  mid:    ['Hôm nay tốt hơn hôm qua là đủ rồi. Tiếp tục nhé!', 'Mỗi ngày một chút, năm sau nhìn lại sẽ thấy khoảng cách rất xa.', 'Không cần hoàn hảo, chỉ cần tiến bộ hơn mỗi ngày.'],
  low:    ['Ngã xuống không phải thất bại, không đứng dậy mới là thất bại.', 'Hôm nay chưa được, nhưng ngày mai là cơ hội mới. Đừng bỏ cuộc!', 'Buông bỏ thói quen xấu không dễ, nhưng mỗi lần cố gắng là một chiến thắng.'],
};
function getQuote(pct) {
  const pool = pct >= 46 ? QUOTES.top : pct >= 33 ? QUOTES.mid : QUOTES.low;
  return pool[Math.floor(Math.random() * pool.length)];
}

// ═══════════════════════════════════════════════
// HỆ THỐNG ĐIỂM - Loại 1 = +2đ/phút, Loại 3 = -1đ/phút
// ═══════════════════════════════════════════════
function calcPoints(logs, allTasks) {
  let pts = 0;
  for (const log of logs) {
    if (!log.end_time) continue;
    const mins = (new Date(log.end_time) - new Date(log.start_time)) / 60000;
    const task = allTasks.find(t => t.label === log.task_name);
    const cat = task?.category || 'neutral';
    if (cat === 'good') pts += Math.round(mins * 2);
    else if (cat === 'bad') pts -= Math.round(mins * 1);
  }
  return Math.max(0, pts);
}

// ═══════════════════════════════════════════════
// HỆ THỐNG THÀNH TÍCH ĐA TẦNG (YÊU CẦU 1)
// ═══════════════════════════════════════════════

// TẦNG 1: Huy Chương Tuần (điểm tuần)
const WEEKLY_MEDALS = [
  { id: 'diamond', min: 10900, icon: '💎', label: 'Kim Cương', color: '#06b6d4' },
  { id: 'gold',    min: 9000,  icon: '🥇', label: 'Vàng',      color: '#f59e0b' },
  { id: 'silver',  min: 7000,  icon: '🥈', label: 'Bạc',       color: '#94a3b8' },
  { id: 'bronze',  min: 4000,  icon: '🥉', label: 'Đồng',      color: '#b45309' },
];
function getWeeklyMedal(pts) { for (const m of WEEKLY_MEDALS) if (pts >= m.min) return m; return null; }

// TẦNG 2: Ngọc Tháng (điểm tháng)
const MONTHLY_GEMS = [
  { id: 'diamond', min: 43000, icon: '💎', label: 'Ngọc Kim Cương', color: '#06b6d4' },
  { id: 'gold',    min: 36000, icon: '🥇', label: 'Ngọc Vàng',      color: '#f59e0b' },
  { id: 'silver',  min: 28000, icon: '🥈', label: 'Ngọc Bạc',       color: '#94a3b8' },
  { id: 'bronze',  min: 18000, icon: '🥉', label: 'Ngọc Đồng',      color: '#b45309' },
];
function getMonthlyGem(pts) { for (const g of MONTHLY_GEMS) if (pts >= g.min) return g; return null; }
const GEM_RANK = { diamond: 4, gold: 3, silver: 2, bronze: 1 };

// TẦNG 3: Cúp Quý (3 tháng)
const QUARTERLY_CUPS = [
  { id: 'diamond', minGems: [{ id: 'diamond', count: 3 }], icon: '🏆', label: 'Cúp Huyền Thoại',  suffix: '(Kim Cương)', color: '#06b6d4' },
  { id: 'gold',    minGems: [{ id: 'gold',    count: 3 }], icon: '🏆', label: 'Cúp Xuất Chúng',   suffix: '(Vàng)',      color: '#f59e0b' },
  { id: 'silver',  minGems: [{ id: 'silver',  count: 3 }], icon: '🏆', label: 'Cúp Tinh Tấn',     suffix: '(Bạc)',       color: '#94a3b8' },
  { id: 'bronze',  minGems: [{ id: 'bronze',  count: 3 }], icon: '🏆', label: 'Cúp Tu Tập',       suffix: '(Đồng)',      color: '#b45309' },
];
function getQuarterlyCup(gems3months) {
  // gems3months: array of 3 gem ids (or null) for each month of the quarter
  const valid = gems3months.filter(Boolean);
  if (valid.length < 3) return null;
  const minRank = Math.min(...valid.map(g => GEM_RANK[g] || 0));
  if (minRank >= 4) return QUARTERLY_CUPS[0];
  if (minRank >= 3) return QUARTERLY_CUPS[1];
  if (minRank >= 2) return QUARTERLY_CUPS[2];
  if (minRank >= 1) return QUARTERLY_CUPS[3];
  return null;
}

// TẦNG 4: Cảnh Giới Trọn Đời
const REALMS = [
  {
    id: 'master_time',
    icon: '☸️', label: 'Bậc Thống Lĩnh Thời Gian',
    color: '#6366f1', gradient: 'from-indigo-600 to-purple-700',
    minPts: 4000000, minGoldCups: 0, minDiamondCups: 1,
    desc: 'Duy trì 12 tiếng/ngày liên tục 8 năm ròng rã'
  },
  {
    id: 'outstanding',
    icon: '⛩️', label: 'Bậc Tinh Tấn Kiệt Xuất',
    color: '#f59e0b', gradient: 'from-amber-500 to-orange-600',
    minPts: 2000000, minGoldCups: 4, minDiamondCups: 0,
    desc: 'Mất khoảng 4 năm kiên trì'
  },
  {
    id: 'disciplined',
    icon: '🔥', label: 'Bậc Thầy Kỷ Luật',
    color: '#ef4444', gradient: 'from-red-500 to-rose-600',
    minPts: 1000000, minGoldCups: 2, minDiamondCups: 0,
    desc: 'Mất khoảng 2 năm kiên trì'
  },
  {
    id: 'advanced',
    icon: '⚡', label: 'Hành giả Tinh tiến',
    color: '#06b6d4', gradient: 'from-cyan-500 to-blue-600',
    minPts: 400000, minSilverCups: 1, minGoldCups: 0, minDiamondCups: 0,
    desc: 'Mất khoảng 9 tháng kiên trì'
  },
  {
    id: 'steady',
    icon: '🌿', label: 'Hành giả Kiên định',
    color: '#10b981', gradient: 'from-emerald-500 to-teal-600',
    minPts: 100000, minGoldCups: 0, minDiamondCups: 0,
    desc: 'Mất khoảng hơn 2 tháng'
  },
  {
    id: 'beginner',
    icon: '🌱', label: 'Hành giả Sơ cấp',
    color: '#94a3b8', gradient: 'from-slate-400 to-gray-500',
    minPts: 0, minGoldCups: 0, minDiamondCups: 0,
    desc: 'Bắt đầu hành trình tu tập'
  },
];

function getRealm(totalPts, goldCups, diamondCups, silverCups) {
  const gc = goldCups || 0, dc = diamondCups || 0, sc = silverCups || 0;
  if (totalPts >= 4000000 && dc >= 1) return REALMS[0];
  if (totalPts >= 2000000 && gc >= 4) return REALMS[1];
  if (totalPts >= 1000000 && gc >= 2) return REALMS[2];
  if (totalPts >= 400000 && sc >= 1) return REALMS[3];
  if (totalPts >= 100000) return REALMS[4];
  return REALMS[5];
}

// ═══════════════════════════════════════════════
// THÀNH TÍCH (BADGES)
// ═══════════════════════════════════════════════
const BADGE_DEFS = [
  { id: 'first_peak',    icon: '🏆', name: 'Đỉnh Đầu Tiên',      desc: 'Lần đầu đạt ĐỈNH CỦA ĐỈNH',          check: (s) => s.everPeak },
  { id: 'streak_7',      icon: '🔥', name: 'Lửa 7 Ngày',         desc: '7 ngày liên tiếp đạt TUYỆT VỜI+',    check: (s) => s.maxStreak >= 7 },
  { id: 'streak_30',     icon: '💎', name: 'Kim Cương 30 Ngày',   desc: '30 ngày liên tiếp đạt TUYỆT VỜI+',   check: (s) => s.maxStreak >= 30 },
  { id: 'good_100h',     icon: '⭐', name: '100 Giờ Thiện',       desc: 'Tổng 100 giờ hoạt động Loại 1',      check: (s) => s.totalGoodMins >= 6000 },
  { id: 'good_500h',     icon: '🌟', name: '500 Giờ Thiện',       desc: 'Tổng 500 giờ hoạt động Loại 1',      check: (s) => s.totalGoodMins >= 30000 },
  { id: 'no_bad_7',      icon: '🧘', name: 'Thanh Tịnh 7 Ngày',   desc: '7 ngày không có Loại 3',             check: (s) => s.noBadStreak >= 7 },
  { id: 'points_1000',   icon: '🎯', name: 'Ngàn Điểm',           desc: 'Đạt tổng 1000 điểm',                 check: (s) => s.totalPoints >= 1000 },
  { id: 'points_5000',   icon: '🚀', name: 'Năm Ngàn Điểm',       desc: 'Đạt tổng 5000 điểm',                 check: (s) => s.totalPoints >= 5000 },
  { id: 'rank_master',   icon: '👑', name: 'Bậc Thầy',            desc: 'Đạt tổng 10000 điểm',                check: (s) => s.totalPoints >= 10000 },
  { id: 'first_log',     icon: '📝', name: 'Khởi Đầu',            desc: 'Ghi nhận bản ghi đầu tiên',          check: (s) => s.totalLogs >= 1 },
  { id: 'logs_100',      icon: '📚', name: 'Chăm Chỉ',            desc: '100 lần ghi nhận hoạt động',         check: (s) => s.totalLogs >= 100 },
];

// ═══════════════════════════════════════════════
// HELPERS
// ═══════════════════════════════════════════════
function formatDuration(s) {
  if (!s || s <= 0) return '0 phút';
  const h = Math.floor(s/3600), m = Math.floor((s%3600)/60), sec = s%60;
  if (h===0&&m===0) return `${sec} giây`;
  if (h===0) return `${m} phút ${sec} giây`;
  return `${h} giờ ${m} phút ${sec} giây`;
}
function formatDurationShort(s) {
  if (!s || s <= 0) return '0 phút';
  const h = Math.floor(s/3600), m = Math.floor((s%3600)/60);
  if (h===0) return `${m} phút`;
  if (m===0) return `${h} giờ`;
  return `${h} giờ ${m} phút`;
}
function formatTime(iso) { if (!iso) return ''; return new Date(iso).toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit'}); }
function formatDate(iso) { if (!iso) return ''; return new Date(iso).toLocaleDateString('vi-VN',{day:'2-digit',month:'2-digit',year:'numeric'}); }
function startOfDay(d=new Date()){const x=new Date(d);x.setHours(0,0,0,0);return x;}
function endOfDay(d=new Date()){const x=new Date(d);x.setHours(23,59,59,999);return x;}
function daysAgo(n){const d=new Date();d.setDate(d.getDate()-n);d.setHours(0,0,0,0);return d;}
function toLocalDT(date=new Date()){const d=new Date(date);d.setSeconds(0,0);const pad=n=>String(n).padStart(2,'0');return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;}
function dateStr(d=new Date()){const pad=n=>String(n).padStart(2,'0');return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;}
function weekKey(d=new Date()){const day=new Date(d);day.setHours(0,0,0,0);const dow=day.getDay();day.setDate(day.getDate()-(dow===0?6:dow-1));return dateStr(day);}
function monthKey(d=new Date()){const pad=n=>String(n).padStart(2,'0');return `${d.getFullYear()}-${pad(d.getMonth()+1)}`;}
function quarterKey(d=new Date()){return `${d.getFullYear()}-Q${Math.floor(d.getMonth()/3)+1}`;}

// Lấy 3 tháng trong 1 quý
function getQuarterMonths(year, quarter) {
  const startMonth = (quarter - 1) * 3;
  return [0, 1, 2].map(i => {
    const d = new Date(year, startMonth + i, 1);
    return monthKey(d);
  });
}

// ═══════════════════════════════════════════════
// COMPONENT: ĐỒNG HỒ ĐẾM
// ═══════════════════════════════════════════════
function TimerDisplay({elapsed}){
  const h=Math.floor(elapsed/3600),m=Math.floor((elapsed%3600)/60),s=elapsed%60;
  const pad=n=>String(n).padStart(2,'0');
  return(<div className="text-center py-2"><span className="font-mono text-6xl font-bold tracking-tight text-white tabular-nums">{pad(h)}:{pad(m)}:{pad(s)}</span><p className="text-white/60 text-xs mt-1">giờ : phút : giây</p></div>);
}

// ═══════════════════════════════════════════════
// COMPONENT: BANNER ĐÁNH GIÁ + PHÁP NGỮ
// ═══════════════════════════════════════════════
function TodayRatingBanner({ allTasks, refreshTick }) {
  const [goodPct, setGoodPct] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [quote, setQuote] = useState('');

  const loadData = useCallback(async () => {
    const now = new Date();
    const { data } = await supabase.from('TimeLogs').select('*')
      .gte('start_time', startOfDay(now).toISOString())
      .lte('start_time', endOfDay(now).toISOString())
      .not('end_time','is',null);
    if (!data||data.length===0){setGoodPct(0);setLastUpdated(now);setQuote(getQuote(0));return;}
    let goodMins=0,totalMins=0;
    for(const log of data){
      const mins=(new Date(log.end_time)-new Date(log.start_time))/60000;
      totalMins+=mins;
      const task=allTasks.find(t=>t.label===log.task_name);
      if(task?.category==='good') goodMins+=mins;
    }
    const pct=totalMins>0?(goodMins/totalMins)*100:0;
    setGoodPct(pct);setLastUpdated(now);setQuote(getQuote(pct));
  },[allTasks]);

  useEffect(()=>{loadData();},[allTasks,refreshTick]);
  useEffect(()=>{const id=setInterval(loadData,30*60*1000);return()=>clearInterval(id);},[loadData]);

  if(goodPct===null) return null;
  const rating=getRating(goodPct);
  const pad=n=>String(n).padStart(2,'0');
  const updStr=lastUpdated?`${pad(lastUpdated.getHours())}:${pad(lastUpdated.getMinutes())}`:'' ;

  return(
    <div className={`rounded-2xl bg-gradient-to-r ${rating.gradient} p-4 shadow-lg`}>
      <div className="flex items-center gap-3">
        <span className="text-5xl flex-shrink-0">{rating.icon}</span>
        <div className="flex-1 min-w-0">
          <p className="text-white font-black text-2xl tracking-wide leading-tight">{rating.title}</p>
          <p className="text-white/85 text-sm mt-0.5">{rating.sub}</p>
          {quote&&<p className="text-white/70 text-xs mt-1.5 italic">"{quote}"</p>}
          <div className="flex items-center gap-2 mt-1.5 flex-wrap">
            {goodPct>0&&<span className="text-white/70 text-xs bg-white/15 px-2 py-0.5 rounded-lg">⭐ Loại Tốt: {goodPct.toFixed(1)}%</span>}
            {updStr&&<span className="text-white/50 text-xs">🕐 {updStr}</span>}
          </div>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════
// COMPONENT: CẢNH BÁO LOẠI 3 QUÁ LÂU
// ═══════════════════════════════════════════════
function BadTaskAlert({activeLog, allTasks, elapsed}){
  const [dismissed, setDismissed] = useState(false);
  const [lastLogId, setLastLogId] = useState(null);

  useEffect(()=>{ if(activeLog?.id!==lastLogId){setDismissed(false);setLastLogId(activeLog?.id);} },[activeLog]);

  if(!activeLog||dismissed) return null;
  const task=allTasks.find(t=>t.label===activeLog.task_name);
  if(task?.category!=='bad') return null;
  if(elapsed<30*60) return null;

  const mins=Math.floor(elapsed/60);
  return(
    <div className="rounded-2xl bg-red-500 p-3 shadow-lg animate-pulse border-2 border-red-300">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-2xl">⚠️</span>
          <div>
            <p className="text-white font-bold text-sm">Đã {task.label} {mins} phút rồi!</p>
            <p className="text-white/80 text-xs">Dừng lại và làm việc có ích hơn nhé!</p>
          </div>
        </div>
        <button onClick={()=>setDismissed(true)} className="text-white/70 hover:text-white text-lg px-1">✕</button>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════
// COMPONENT: POPUP TỔNG KẾT CUỐI NGÀY (22h)
// ═══════════════════════════════════════════════
function DailySummaryPopup({ allTasks, onClose }) {
  const [data, setData] = useState(null);

  useEffect(()=>{
    const load=async()=>{
      const today=new Date();
      const yesterday=new Date();yesterday.setDate(yesterday.getDate()-1);
      const fetchDay=async(d)=>{
        const {data}=await supabase.from('TimeLogs').select('*')
          .gte('start_time',startOfDay(d).toISOString())
          .lte('start_time',endOfDay(d).toISOString())
          .not('end_time','is',null);
        let good=0,neutral=0,bad=0,total=0;
        for(const log of (data||[])){
          const mins=(new Date(log.end_time)-new Date(log.start_time))/60000;
          total+=mins;
          const task=allTasks.find(t=>t.label===log.task_name);
          if(task?.category==='good') good+=mins;
          else if(task?.category==='bad') bad+=mins;
          else neutral+=mins;
        }
        return {good,neutral,bad,total,pct:total>0?(good/total)*100:0};
      };
      const t=await fetchDay(today);
      const y=await fetchDay(yesterday);
      setData({today:t,yesterday:y});
    };
    load();
  },[allTasks]);

  if(!data) return(
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl p-6 max-w-sm w-full text-center">
        <p className="text-gray-500">Đang tải...</p>
      </div>
    </div>
  );

  const {today:t,yesterday:y}=data;
  const rating=getRating(t.pct);
  const diff=t.pct-y.pct;

  return(
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl" onClick={e=>e.stopPropagation()}>
        <div className={`rounded-2xl bg-gradient-to-r ${rating.gradient} p-4 mb-4 text-center`}>
          <span className="text-4xl">{rating.icon}</span>
          <p className="text-white font-black text-xl mt-1">{rating.title}</p>
          <p className="text-white/80 text-sm">Loại Tốt hôm nay: {t.pct.toFixed(1)}%</p>
        </div>
        <h3 className="font-bold text-gray-800 text-lg mb-3 text-center">📋 Tổng kết hôm nay</h3>
        <div className="space-y-2 mb-4">
          {[
            {label:'⭐ Loại Tốt',mins:t.good,color:'text-emerald-600'},
            {label:'⚪ Trung tính',mins:t.neutral,color:'text-cyan-600'},
            {label:'⚠️ Loại Xấu',mins:t.bad,color:'text-red-500'},
          ].map(item=>(
            <div key={item.label} className="flex items-center justify-between">
              <span className={`text-sm font-medium ${item.color}`}>{item.label}</span>
              <span className="text-sm text-gray-600">{formatDurationShort(item.mins*60)}</span>
            </div>
          ))}
        </div>
        <div className={`rounded-xl p-3 mb-4 ${diff>=0?'bg-emerald-50':'bg-red-50'}`}>
          <p className={`text-sm font-medium ${diff>=0?'text-emerald-700':'text-red-600'}`}>
            {diff>=0?'📈':'📉'} So với hôm qua: {diff>=0?'+':''}{diff.toFixed(1)}%
          </p>
          <p className="text-xs text-gray-500 mt-0.5">Hôm qua đạt: {y.pct.toFixed(1)}%</p>
        </div>
        <p className="text-xs text-gray-500 text-center mb-4 italic">"{getQuote(t.pct)}"</p>
        <button onClick={onClose}
          className="w-full py-2.5 bg-indigo-500 hover:bg-indigo-600 text-white rounded-xl font-semibold transition">
          Đóng lại
        </button>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════
// COMPONENT: CẢNH BÁO KHOẢNG TRỐNG
// ═══════════════════════════════════════════════
function UntrackedAlert({gaps,allTasks,onFill}){
  const [filling,setFilling]=useState(null);
  const [chosenId,setChosenId]=useState('');
  if(!gaps||gaps.length===0) return null;
  return(
    <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-4">
      <div className="flex items-center gap-2 mb-3"><span className="text-xl">⚠️</span><h3 className="font-bold text-amber-800">{gaps.length} khoảng chưa ghi nhận hôm nay</h3></div>
      <div className="space-y-2">
        {gaps.map((gap,i)=>(
          <div key={i} className="bg-white rounded-xl p-3 border border-amber-200">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <span className="text-amber-700 font-medium text-sm">{formatTime(gap.start)} → {formatTime(gap.end)}</span>
                <span className="ml-2 text-gray-400 text-xs">({formatDurationShort(gap.duration)})</span>
              </div>
              {filling?.start!==gap.start?(
                <button onClick={()=>{setFilling(gap);setChosenId('');}} className="text-xs px-3 py-1.5 bg-amber-400 hover:bg-amber-500 text-white rounded-lg transition">Nhập dữ liệu</button>
              ):(
                <div className="flex gap-2 flex-wrap items-center">
                  <select value={chosenId} onChange={e=>setChosenId(e.target.value)} className="text-sm border border-amber-300 rounded-lg px-2 py-1 bg-white">
                    <option value="">— Chọn —</option>
                    {allTasks.map(t=><option key={t.id} value={t.id}>{t.icon} {t.label}</option>)}
                  </select>
                  <button disabled={!chosenId} onClick={()=>{onFill(gap,chosenId);setFilling(null);}} className="text-xs px-3 py-1 bg-green-500 hover:bg-green-600 disabled:opacity-40 text-white rounded-lg">Lưu</button>
                  <button onClick={()=>setFilling(null)} className="text-xs px-3 py-1 bg-gray-200 hover:bg-gray-300 rounded-lg">Hủy</button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════
// COMPONENT: NHẬP THỦ CÔNG
// ═══════════════════════════════════════════════
function ManualEntry({allTasks,onSave}){
  const [taskId,setTaskId]=useState('');
  const [startDT,setStartDT]=useState(()=>toLocalDT());
  const [endDT,setEndDT]=useState(()=>toLocalDT());
  const [msg,setMsg]=useState(null);
  const [saving,setSaving]=useState(false);

  const handleSave=async()=>{
    if(!taskId||!startDT||!endDT){setMsg({ok:false,text:'Vui lòng điền đầy đủ.'});return;}
    const start=new Date(startDT),end=new Date(endDT);
    if(end<=start){setMsg({ok:false,text:'Giờ kết thúc phải sau giờ bắt đầu.'});return;}
    setSaving(true);
    const task=allTasks.find(t=>t.id===taskId);
    const now=new Date().toISOString();
    const{error}=await supabase.from('TimeLogs').insert({created_at:now,task_name:task.label,start_time:start.toISOString(),end_time:end.toISOString(),is_manual:true});
    setSaving(false);
    if(error){setMsg({ok:false,text:'Lỗi: '+error.message});return;}
    setMsg({ok:true,text:'✅ Đã lưu!'});
    setTaskId('');setStartDT(toLocalDT());setEndDT(toLocalDT());
    onSave();setTimeout(()=>setMsg(null),3000);
  };

  return(
    <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
      <h3 className="font-bold text-gray-700 mb-3 flex items-center gap-2"><span>✏️</span> Nhập thủ công</h3>
      <div className="space-y-3">
        <div>
          <label className="text-xs text-gray-500 mb-1 block">Hoạt động</label>
          <select value={taskId} onChange={e=>setTaskId(e.target.value)} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-300">
            <option value="">— Chọn hoạt động —</option>
            {['good','neutral','bad'].map(cat=>(
              <optgroup key={cat} label={CATEGORY_META[cat].label}>
                {allTasks.filter(t=>t.category===cat).map(t=><option key={t.id} value={t.id}>{t.icon} {t.label}</option>)}
              </optgroup>
            ))}
          </select>
        </div>
        <div><label className="text-xs text-gray-500 mb-1 block">🕐 Bắt đầu</label><input type="datetime-local" value={startDT} onChange={e=>setStartDT(e.target.value)} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"/></div>
        <div><label className="text-xs text-gray-500 mb-1 block">🕐 Kết thúc</label><input type="datetime-local" value={endDT} onChange={e=>setEndDT(e.target.value)} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"/></div>
      </div>
      {msg&&<p className={`text-sm mt-2 font-medium ${msg.ok?'text-green-600':'text-red-500'}`}>{msg.text}</p>}
      <button onClick={handleSave} disabled={saving} className="w-full mt-3 py-2.5 bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 text-white rounded-xl text-sm font-semibold transition">
        {saving?'Đang lưu...':'Lưu bản ghi'}
      </button>
    </div>
  );
}

// ═══════════════════════════════════════════════
// COMPONENT: TAB TIẾN TRÌNH (CẤP BẬC ĐA TẦNG MỚI)
// ═══════════════════════════════════════════════
function ProgressTab({ allTasks, refreshTick }) {
  const [stats, setStats] = useState(null);
  const [trendData, setTrendData] = useState([]);
  const [trendDays, setTrendDays] = useState(14);
  const [heatmapData, setHeatmapData] = useState([]);
  const [clockData, setClockData] = useState([]);
  const [medalData, setMedalData] = useState(null); // weekly/monthly/quarterly medals
  const [journal, setJournal] = useState(() => { try{return JSON.parse(localStorage.getItem('journal')||'{}')}catch{return {}}});
  const [journalText, setJournalText] = useState('');
  const [journalSaved, setJournalSaved] = useState(false);
  const todayKey = dateStr();

  const loadMedalData = useCallback(async () => {
    const now = new Date();

    // === TUẦN HIỆN TẠI ===
    const wk = weekKey(now);
    const weekStart = new Date(wk);
    const weekEnd = new Date(weekStart); weekEnd.setDate(weekEnd.getDate() + 6); weekEnd.setHours(23,59,59,999);
    const { data: weekLogs } = await supabase.from('TimeLogs').select('*')
      .gte('start_time', weekStart.toISOString())
      .lte('start_time', weekEnd.toISOString())
      .not('end_time','is',null);
    const weekPts = calcPoints(weekLogs || [], allTasks);
    const currentWeekMedal = getWeeklyMedal(weekPts);

    // Lịch sử huy chương tuần (local storage)
    const weeklyHistory = JSON.parse(localStorage.getItem('weeklyMedals') || '{}');

    // === THÁNG HIỆN TẠI ===
    const mk = monthKey(now);
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthEnd = new Date(now.getFullYear(), now.getMonth()+1, 0, 23, 59, 59, 999);
    const { data: monthLogs } = await supabase.from('TimeLogs').select('*')
      .gte('start_time', monthStart.toISOString())
      .lte('start_time', monthEnd.toISOString())
      .not('end_time','is',null);
    const monthPts = calcPoints(monthLogs || [], allTasks);
    const currentMonthGem = getMonthlyGem(monthPts);

    // Lịch sử ngọc tháng (local storage)
    const monthlyHistory = JSON.parse(localStorage.getItem('monthlyGems') || '{}');

    // === QUÝ HIỆN TẠI ===
    const qtr = Math.floor(now.getMonth() / 3) + 1;
    const qMonths = getQuarterMonths(now.getFullYear(), qtr);
    const qGems = qMonths.map(m => monthlyHistory[m]?.id || (m === mk ? currentMonthGem?.id : null));
    const currentQCup = getQuarterlyCup(qGems);

    // Tổng hợp lịch sử cúp quý
    const cupHistory = JSON.parse(localStorage.getItem('quarterlyCups') || '{}');

    // Đếm cúp để tính cảnh giới
    let goldCups = 0, diamondCups = 0, silverCups = 0;
    Object.values(cupHistory).forEach(c => {
      if (c?.id === 'gold') goldCups++;
      if (c?.id === 'diamond') diamondCups++;
      if (c?.id === 'silver') silverCups++;
    });

    setMedalData({
      weekPts, currentWeekMedal, weeklyHistory,
      monthPts, currentMonthGem, monthlyHistory, mk,
      qGems, currentQCup, qtr, qMonths,
      cupHistory, goldCups, diamondCups, silverCups,
    });
  }, [allTasks]);

  const loadStats = useCallback(async () => {
    const { data: allLogs } = await supabase.from('TimeLogs').select('*').not('end_time','is',null);
    const logs = allLogs || [];
    const totalPoints = calcPoints(logs, allTasks);
    let totalGoodMins = 0;
    for (const log of logs) {
      const task = allTasks.find(t => t.label === log.task_name);
      if (task?.category === 'good') totalGoodMins += (new Date(log.end_time) - new Date(log.start_time)) / 60000;
    }
    const byDay = {};
    for (const log of logs) {
      const d = dateStr(new Date(log.start_time));
      if (!byDay[d]) byDay[d] = { good: 0, bad: 0, total: 0 };
      const mins = (new Date(log.end_time) - new Date(log.start_time)) / 60000;
      const task = allTasks.find(t => t.label === log.task_name);
      byDay[d].total += mins;
      if (task?.category === 'good') byDay[d].good += mins;
      if (task?.category === 'bad') byDay[d].bad += mins;
    }
    let streak = 0;
    const today = new Date();
    for (let i = 0; i <= 365; i++) {
      const d = new Date(today); d.setDate(d.getDate() - i);
      const k = dateStr(d);
      const day = byDay[k];
      if (!day || day.total === 0) break;
      const pct = (day.good / day.total) * 100;
      if (pct >= 42) streak++;
      else break;
    }
    let maxStreak = 0, cur = 0;
    const sortedDays = Object.keys(byDay).sort();
    for (let i = 0; i < sortedDays.length; i++) {
      const day = byDay[sortedDays[i]];
      if (day.total > 0 && (day.good / day.total) * 100 >= 42) { cur++; maxStreak = Math.max(maxStreak, cur); }
      else cur = 0;
    }
    let noBadStreak = 0;
    for (let i = 0; i <= 365; i++) {
      const d = new Date(today); d.setDate(d.getDate() - i);
      const k = dateStr(d);
      const day = byDay[k];
      if (!day || day.bad > 0) break;
      if (day.total > 0) noBadStreak++;
    }
    const everPeak = Object.values(byDay).some(d => d.total > 0 && (d.good / d.total) * 100 >= 58);
    setStats({ totalPoints, totalGoodMins, streak, maxStreak, noBadStreak, everPeak, totalLogs: logs.length });

    const todayLogs = logs.filter(l => dateStr(new Date(l.start_time)) === todayKey);
    setClockData(todayLogs.map(l => {
      const task = allTasks.find(t => t.label === l.task_name) || { color: '#94a3b8' };
      const start = new Date(l.start_time);
      const end = new Date(l.end_time);
      const startMin = start.getHours() * 60 + start.getMinutes();
      const endMin = end.getHours() * 60 + end.getMinutes();
      return { label: l.task_name, color: task.color, startMin, endMin, mins: endMin - startMin };
    }));
  }, [allTasks, todayKey]);

  const loadTrend = useCallback(async () => {
    const result = [];
    for (let i = trendDays - 1; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const { data } = await supabase.from('TimeLogs').select('*')
        .gte('start_time', startOfDay(d).toISOString())
        .lte('start_time', endOfDay(d).toISOString())
        .not('end_time', 'is', null);
      let good = 0, total = 0;
      for (const log of (data || [])) {
        const mins = (new Date(log.end_time) - new Date(log.start_time)) / 60000;
        total += mins;
        const task = allTasks.find(t => t.label === log.task_name);
        if (task?.category === 'good') good += mins;
      }
      const pad = n => String(n).padStart(2, '0');
      result.push({
        date: `${pad(d.getDate())}/${pad(d.getMonth() + 1)}`,
        pct: total > 0 ? parseFloat((good / total * 100).toFixed(1)) : 0,
      });
    }
    setTrendData(result);
  }, [allTasks, trendDays]);

  const loadHeatmap = useCallback(async () => {
    const { data } = await supabase.from('TimeLogs').select('*')
      .gte('start_time', new Date(Date.now() - 365 * 24 * 60 * 60 * 1000).toISOString())
      .not('end_time', 'is', null);
    const byDay = {};
    for (const log of (data || [])) {
      const d = dateStr(new Date(log.start_time));
      if (!byDay[d]) byDay[d] = { good: 0, total: 0 };
      const mins = (new Date(log.end_time) - new Date(log.start_time)) / 60000;
      byDay[d].total += mins;
      const task = allTasks.find(t => t.label === log.task_name);
      if (task?.category === 'good') byDay[d].good += mins;
    }
    const weeks = [];
    const today = new Date();
    const start = new Date(today); start.setDate(start.getDate() - 364);
    start.setDate(start.getDate() - start.getDay());
    for (let w = 0; w < 53; w++) {
      const week = [];
      for (let d = 0; d < 7; d++) {
        const day = new Date(start); day.setDate(start.getDate() + w * 7 + d);
        const k = dateStr(day);
        const rec = byDay[k];
        const pct = rec && rec.total > 0 ? (rec.good / rec.total) * 100 : -1;
        week.push({ date: k, pct });
      }
      weeks.push(week);
    }
    setHeatmapData(weeks);
  }, [allTasks]);

  useEffect(() => { loadStats(); loadHeatmap(); loadMedalData(); }, [refreshTick, loadStats, loadHeatmap, loadMedalData]);
  useEffect(() => { loadTrend(); }, [trendDays, refreshTick, loadTrend]);

  const saveJournal = () => {
    if (!journalText.trim()) return;
    const updated = { ...journal, [todayKey]: journalText.trim() };
    setJournal(updated);
    localStorage.setItem('journal', JSON.stringify(updated));
    setJournalSaved(true);
    setTimeout(() => setJournalSaved(false), 2000);
  };

  if (!stats || !medalData) return <div className="text-center py-10 text-gray-400">Đang tải dữ liệu...</div>;

  const realm = getRealm(stats.totalPoints, medalData.goldCups, medalData.diamondCups, medalData.silverCups);
  const earnedBadges = BADGE_DEFS.filter(b => b.check(stats));
  const lockedBadges = BADGE_DEFS.filter(b => !b.check(stats));

  const thisWeekPct = trendData.slice(-7).filter(d => d.pct > 0);
  const lastWeekPct = trendData.slice(0, 7).filter(d => d.pct > 0);
  const avgThis = thisWeekPct.length > 0 ? thisWeekPct.reduce((s, d) => s + d.pct, 0) / thisWeekPct.length : 0;
  const avgLast = lastWeekPct.length > 0 ? lastWeekPct.reduce((s, d) => s + d.pct, 0) / lastWeekPct.length : 0;
  const weekDiff = avgThis - avgLast;

  const heatColor = (pct) => {
    if (pct < 0) return '#f3f4f6';
    if (pct === 0) return '#fecaca';
    if (pct < 33) return '#fca5a5';
    if (pct < 42) return '#fbbf24';
    if (pct < 55) return '#34d399';
    return '#059669';
  };

  // Tính % tiến trình tuần
  const weekMedalThresholds = [4000, 7000, 9000, 10900];
  const nextWeekMedalPts = weekMedalThresholds.find(t => medalData.weekPts < t) || 10900;
  const prevWeekMedalPts = (() => {
    const idx = weekMedalThresholds.indexOf(nextWeekMedalPts);
    return idx > 0 ? weekMedalThresholds[idx-1] : 0;
  })();
  const weekMedalPct = Math.min(100, ((medalData.weekPts - prevWeekMedalPts) / (nextWeekMedalPts - prevWeekMedalPts)) * 100);

  return (
    <div className="space-y-4">

      {/* ── CẢNH GIỚI TRỌN ĐỜI ── */}
      <div className={`rounded-2xl bg-gradient-to-r ${realm.gradient} p-4 shadow-lg`}>
        <div className="flex items-center gap-3">
          <span className="text-4xl">{realm.icon}</span>
          <div className="flex-1 min-w-0">
            <p className="text-white/70 text-xs uppercase tracking-widest">Cảnh Giới</p>
            <p className="text-white font-black text-xl leading-tight">{realm.label}</p>
            <p className="text-white/70 text-xs mt-0.5">{realm.desc}</p>
            <p className="text-white/80 text-sm mt-1 font-medium">⭐ Tổng điểm: {stats.totalPoints.toLocaleString()}</p>
          </div>
        </div>
        {/* Tiến trình đến cảnh giới tiếp */}
        {(() => {
          const currentIdx = REALMS.indexOf(realm);
          const next = REALMS[currentIdx - 1];
          if (!next) return <p className="text-white/70 text-xs mt-2 text-center">🏆 Đã đạt cảnh giới tối thượng!</p>;
          const pct = Math.min(100, (stats.totalPoints / next.minPts) * 100);
          return (
            <div className="mt-3">
              <div className="flex justify-between text-xs text-white/60 mb-1">
                <span>{realm.label}</span><span>{next.icon} {next.label}</span>
              </div>
              <div className="w-full h-2 bg-white/20 rounded-full overflow-hidden">
                <div className="h-full bg-white/80 rounded-full transition-all" style={{ width: `${pct}%` }} />
              </div>
              <p className="text-white/60 text-xs mt-1 text-right">Cần {(next.minPts - stats.totalPoints).toLocaleString()} điểm</p>
            </div>
          );
        })()}
      </div>

      {/* ── TẦNG 1: HUY CHƯƠNG TUẦN ── */}
      <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
        <h3 className="font-bold text-gray-700 mb-3 flex items-center gap-2">🥇 Huy Chương Tuần này</h3>
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className="text-3xl">{medalData.currentWeekMedal?.icon || '⬜'}</span>
            <div>
              <p className="font-bold text-gray-800">{medalData.currentWeekMedal?.label || 'Chưa đạt'}</p>
              <p className="text-xs text-gray-500">{medalData.weekPts.toLocaleString()} điểm tuần này</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-400">Mốc tiếp theo</p>
            <p className="text-sm font-bold text-indigo-600">{nextWeekMedalPts.toLocaleString()}</p>
          </div>
        </div>
        <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden mb-1">
          <div className="h-full rounded-full transition-all duration-700"
            style={{ width: `${weekMedalPct}%`, backgroundColor: medalData.currentWeekMedal?.color || '#94a3b8' }} />
        </div>
        <div className="flex justify-between text-xs text-gray-400 mt-1">
          {[{label:'🥉 Đồng',pts:4000},{label:'🥈 Bạc',pts:7000},{label:'🥇 Vàng',pts:9000},{label:'💎 Kim Cương',pts:10900}].map(m=>(
            <span key={m.pts} className={medalData.weekPts >= m.pts ? 'text-emerald-600 font-semibold' : ''}>{m.label}</span>
          ))}
        </div>
      </div>

      {/* ── TẦNG 2: NGỌC THÁNG ── */}
      <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
        <h3 className="font-bold text-gray-700 mb-3 flex items-center gap-2">💎 Ngọc Tháng này</h3>
        <div className="flex items-center gap-3 mb-3">
          <span className="text-3xl">{medalData.currentMonthGem?.icon || '⬜'}</span>
          <div>
            <p className="font-bold text-gray-800">{medalData.currentMonthGem?.label || 'Chưa đạt'}</p>
            <p className="text-xs text-gray-500">{medalData.monthPts.toLocaleString()} điểm tháng này</p>
          </div>
        </div>
        <div className="grid grid-cols-4 gap-1 text-center">
          {[{label:'🥉',name:'Đồng',pts:18000},{label:'🥈',name:'Bạc',pts:28000},{label:'🥇',name:'Vàng',pts:36000},{label:'💎',name:'KCương',pts:43000}].map(g=>(
            <div key={g.pts} className={`rounded-xl p-2 border ${medalData.monthPts>=g.pts?'bg-amber-50 border-amber-300':'bg-gray-50 border-gray-200'}`}>
              <p className="text-lg">{g.label}</p>
              <p className="text-xs font-medium text-gray-600">{g.name}</p>
              <p className="text-xs text-gray-400">{Math.round(g.pts/1000)}k</p>
            </div>
          ))}
        </div>
      </div>

      {/* ── TẦNG 3: CÚP QUÝ ── */}
      <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
        <h3 className="font-bold text-gray-700 mb-3 flex items-center gap-2">🏆 Cúp Quý {medalData.qtr}/năm</h3>
        <div className="flex gap-2 mb-3">
          {medalData.qGems.map((gemId, idx) => {
            const gem = gemId ? MONTHLY_GEMS.find(g => g.id === gemId) : null;
            return (
              <div key={idx} className={`flex-1 rounded-xl p-2 border text-center ${gem ? 'bg-amber-50 border-amber-200' : 'bg-gray-50 border-gray-200'}`}>
                <p className="text-xs text-gray-400 mb-1">T{medalData.qMonths[idx].slice(5)}</p>
                <p className="text-xl">{gem?.icon || '⬜'}</p>
                <p className="text-xs text-gray-500">{gem?.label?.replace('Ngọc ','') || 'Chưa có'}</p>
              </div>
            );
          })}
        </div>
        {medalData.currentQCup ? (
          <div className="rounded-xl bg-gradient-to-r from-amber-50 to-yellow-50 border border-amber-200 p-3 flex items-center gap-3">
            <span className="text-3xl">{medalData.currentQCup.icon}</span>
            <div>
              <p className="font-bold text-amber-800">{medalData.currentQCup.label}</p>
              <p className="text-xs text-amber-600">{medalData.currentQCup.suffix}</p>
            </div>
          </div>
        ) : (
          <div className="rounded-xl bg-gray-50 border border-gray-200 p-3 text-center text-gray-400 text-sm">
            Cần 3 Ngọc cùng loại trong quý để nhận Cúp
          </div>
        )}
        {/* Lịch sử cúp */}
        {Object.keys(medalData.cupHistory).length > 0 && (
          <div className="mt-3">
            <p className="text-xs text-gray-500 mb-2">Lịch sử Cúp Quý:</p>
            <div className="flex flex-wrap gap-2">
              {Object.entries(medalData.cupHistory).slice(-8).map(([qk, cup]) => {
                const c = QUARTERLY_CUPS.find(x => x.id === cup?.id);
                return c ? (
                  <span key={qk} className="text-xs bg-amber-50 border border-amber-200 px-2 py-1 rounded-lg text-amber-700">
                    {c.icon} {qk}
                  </span>
                ) : null;
              })}
            </div>
          </div>
        )}
      </div>

      {/* ── STREAK ── */}
      <div className={`rounded-2xl p-4 shadow-sm border-2 ${stats.streak > 0 ? 'bg-gradient-to-r from-orange-50 to-amber-50 border-orange-200' : 'bg-gray-50 border-gray-200'}`}>
        <div className="flex items-center gap-3">
          <span className="text-4xl">{stats.streak > 0 ? '🔥' : '💤'}</span>
          <div>
            <p className="font-black text-2xl text-gray-800">{stats.streak} ngày liên tiếp</p>
            <p className="text-sm text-gray-500">
              {stats.streak > 0
                ? `Đang đạt TUYỆT VỜI+ liên tiếp! Max: ${stats.maxStreak} ngày`
                : 'Hôm nay hãy bắt đầu streak mới nhé!'}
            </p>
            {stats.noBadStreak > 0 && (
              <p className="text-xs text-emerald-600 mt-0.5">🧘 {stats.noBadStreak} ngày không Loại 3</p>
            )}
          </div>
        </div>
      </div>

      {/* ── SO SÁNH TÔI VS TÔI ── */}
      <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
        <h3 className="font-bold text-gray-700 mb-3">📈 Tôi vs Tôi</h3>
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-indigo-50 rounded-xl p-3 text-center">
            <p className="text-xs text-gray-500 mb-1">Tuần này (TB Loại 1)</p>
            <p className="text-2xl font-black text-indigo-600">{avgThis.toFixed(1)}%</p>
          </div>
          <div className="bg-gray-50 rounded-xl p-3 text-center">
            <p className="text-xs text-gray-500 mb-1">Tuần trước (TB Loại 1)</p>
            <p className="text-2xl font-black text-gray-600">{avgLast.toFixed(1)}%</p>
          </div>
        </div>
        <div className={`mt-3 rounded-xl p-2.5 text-center ${weekDiff >= 0 ? 'bg-emerald-50' : 'bg-red-50'}`}>
          <p className={`font-bold text-sm ${weekDiff >= 0 ? 'text-emerald-700' : 'text-red-600'}`}>
            {weekDiff >= 0 ? '📈' : '📉'} Tuần này {weekDiff >= 0 ? 'tốt hơn' : 'kém hơn'} tuần trước {Math.abs(weekDiff).toFixed(1)}%
          </p>
        </div>
      </div>

      {/* ── BIỂU ĐỒ XU HƯỚNG ── */}
      <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-bold text-gray-700">📊 Xu hướng Loại 1</h3>
          <div className="flex gap-1">
            {[7,14,30].map(d=>(
              <button key={d} onClick={()=>setTrendDays(d)}
                className={`px-2.5 py-1 text-xs rounded-lg font-medium transition ${trendDays===d?'bg-indigo-500 text-white':'bg-gray-100 text-gray-500'}`}>
                {d}n
              </button>
            ))}
          </div>
        </div>
        <div style={{width:'100%',height:180}}>
          <ResponsiveContainer>
            <LineChart data={trendData} margin={{left:0,right:10,top:5,bottom:5}}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="date" tick={{fontSize:10}} interval={Math.floor(trendDays/7)} />
              <YAxis tick={{fontSize:10}} domain={[0,100]} tickFormatter={v=>v+'%'} />
              <Tooltip formatter={v=>[v+'%','Loại 1']} />
              <Line type="monotone" dataKey="pct" stroke="#6366f1" strokeWidth={2.5} dot={{r:3,fill:'#6366f1'}} activeDot={{r:5}} />
              <Line type="monotone" data={trendData.map(d=>({...d,threshold:42}))} dataKey="threshold" stroke="#10b981" strokeWidth={1} strokeDasharray="4 3" dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <p className="text-xs text-gray-400 text-center">— — Ngưỡng TUYỆT VỜI (42%)</p>
      </div>

      {/* ── HEATMAP 365 NGÀY ── */}
      <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
        <h3 className="font-bold text-gray-700 mb-1">🗓️ Heatmap 365 ngày</h3>
        <p className="text-xs text-gray-400 mb-3">Xanh đậm = nhiều Loại 1. Đỏ = ít hoặc không có.</p>
        <div className="overflow-x-auto">
          <div className="flex gap-0.5" style={{minWidth: 'max-content'}}>
            {heatmapData.map((week, wi) => (
              <div key={wi} className="flex flex-col gap-0.5">
                {week.map((day, di) => (
                  <div key={di} title={`${day.date}: ${day.pct >= 0 ? day.pct.toFixed(0)+'%' : 'Không có dữ liệu'}`}
                    style={{ width: 11, height: 11, borderRadius: 2, backgroundColor: heatColor(day.pct) }} />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── ĐỒNG HỒ TRÒN 24H ── */}
      <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
        <h3 className="font-bold text-gray-700 mb-3">🕐 Đồng hồ 24 giờ hôm nay</h3>
        {clockData.length === 0 ? (
          <p className="text-center text-gray-400 text-sm py-4">Chưa có dữ liệu hôm nay</p>
        ) : (
          <div className="flex justify-center">
            <svg width="220" height="220" viewBox="0 0 220 220">
              <circle cx="110" cy="110" r="90" fill="#f3f4f6" />
              {clockData.map((seg, i) => {
                const TOTAL = 1440;
                const r = 90, cx = 110, cy = 110;
                const startAngle = (seg.startMin / TOTAL) * 360 - 90;
                const endAngle = (seg.endMin / TOTAL) * 360 - 90;
                const start = { x: cx + r * Math.cos(startAngle * Math.PI/180), y: cy + r * Math.sin(startAngle * Math.PI/180) };
                const end = { x: cx + r * Math.cos(endAngle * Math.PI/180), y: cy + r * Math.sin(endAngle * Math.PI/180) };
                const largeArc = (seg.endMin - seg.startMin) > 720 ? 1 : 0;
                return (
                  <path key={i} d={`M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 1 ${end.x} ${end.y} Z`}
                    fill={seg.color} opacity={0.85}>
                    <title>{seg.label}: {formatDurationShort(seg.mins*60)}</title>
                  </path>
                );
              })}
              <circle cx="110" cy="110" r="50" fill="white" />
              {[0,6,12,18].map(h => {
                const angle = (h/24)*360 - 90;
                const rx = 75;
                return <text key={h} x={110 + rx*Math.cos(angle*Math.PI/180)} y={110 + rx*Math.sin(angle*Math.PI/180)} textAnchor="middle" dominantBaseline="middle" fontSize="9" fill="#9ca3af">{h}h</text>;
              })}
              <text x="110" y="106" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#374151">HÔM</text>
              <text x="110" y="120" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#374151">NAY</text>
            </svg>
          </div>
        )}
        {clockData.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-2">
            {clockData.map((seg, i) => (
              <div key={i} className="flex items-center gap-1">
                <div style={{width:10,height:10,borderRadius:2,backgroundColor:seg.color}} />
                <span className="text-xs text-gray-500">{seg.label} ({formatDurationShort(seg.mins*60)})</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── THÀNH TÍCH ── */}
      <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
        <h3 className="font-bold text-gray-700 mb-3">🏅 Thành tích ({earnedBadges.length}/{BADGE_DEFS.length})</h3>
        {earnedBadges.length > 0 && (
          <div className="mb-4">
            <p className="text-xs font-semibold text-emerald-600 mb-2">✅ Đã đạt được</p>
            <div className="grid grid-cols-2 gap-2">
              {earnedBadges.map(b => (
                <div key={b.id} className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 rounded-xl p-2">
                  <span className="text-2xl">{b.icon}</span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-emerald-800 truncate">{b.name}</p>
                    <p className="text-xs text-gray-500 truncate">{b.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        {lockedBadges.length > 0 && (
          <div>
            <p className="text-xs font-semibold text-gray-400 mb-2">🔒 Chưa đạt</p>
            <div className="grid grid-cols-2 gap-2">
              {lockedBadges.map(b => (
                <div key={b.id} className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-xl p-2 opacity-50">
                  <span className="text-2xl grayscale">{b.icon}</span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-gray-500 truncate">{b.name}</p>
                    <p className="text-xs text-gray-400 truncate">{b.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ── NHẬT KÝ CẢM XÚC ── */}
      <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
        <h3 className="font-bold text-gray-700 mb-2">💭 Nhật ký hôm nay</h3>
        <textarea
          value={journalText || journal[todayKey] || ''}
          onChange={e => setJournalText(e.target.value)}
          placeholder="Hôm nay mình cảm thấy... Mình đã làm được... Ngày mai mình sẽ..."
          rows={3}
          className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-indigo-300"
        />
        <div className="flex items-center justify-between mt-2">
          <p className="text-xs text-gray-400">Được lưu cục bộ, chỉ bạn xem được.</p>
          <button onClick={saveJournal}
            className={`px-3 py-1.5 text-xs font-medium rounded-xl transition ${journalSaved?'bg-green-500 text-white':'bg-indigo-500 hover:bg-indigo-600 text-white'}`}>
            {journalSaved ? '✅ Đã lưu!' : 'Lưu nhật ký'}
          </button>
        </div>
        {Object.entries(journal).filter(([k]) => k !== todayKey).slice(-3).reverse().map(([k, v]) => (
          <div key={k} className="mt-2 border-t border-gray-100 pt-2">
            <p className="text-xs text-gray-400 mb-0.5">{formatDate(k + 'T12:00')}</p>
            <p className="text-xs text-gray-600 italic">"{v}"</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════
// COMPONENT: BÁO CÁO (CÓ PHẦN THỜI GIAN TRỐNG - YC3)
// ═══════════════════════════════════════════════
function Reports({allTasks}){
  const [reportTab,setReportTab]=useState('overview');
  const [chartType,setChartType]=useState('pie');
  const [viewMode,setViewMode]=useState('task');
  const [rangeMode,setRangeMode]=useState('1d');
  const [customFrom,setCustomFrom]=useState('');
  const [customTo,setCustomTo]=useState('');
  const [compareOn,setCompareOn]=useState(false);
  const [cmp2From,setCmp2From]=useState('');
  const [cmp2To,setCmp2To]=useState('');
  const [data1,setData1]=useState([]);
  const [data2,setData2]=useState([]);
  const [untrackedMins1, setUntrackedMins1] = useState(0);
  const [untrackedMins2, setUntrackedMins2] = useState(0);
  const [loading,setLoading]=useState(false);
  const [dailyDates,setDailyDates]=useState([]);
  const [dailyInput,setDailyInput]=useState('');
  const [dailyFilter,setDailyFilter]=useState('all');
  const [dailyData,setDailyData]=useState([]);
  const [dailyLoading,setDailyLoading]=useState(false);

  const getRange=(mode,from,to)=>{
    const now=new Date();
    if(mode==='1d') return{from:daysAgo(1),to:now};
    if(mode==='3d') return{from:daysAgo(3),to:now};
    if(mode==='7d') return{from:daysAgo(7),to:now};
    if(mode==='30d') return{from:daysAgo(30),to:now};
    if(mode==='custom'&&from&&to) return{from:startOfDay(new Date(from)),to:endOfDay(new Date(to))};
    return null;
  };

  // Tính thời gian trống trong khoảng
  const calcUntracked = (logs, rangeFrom, rangeTo) => {
    const totalRangeMins = (rangeTo - rangeFrom) / 60000;
    const trackedMins = logs.reduce((s, log) => {
      if (!log.end_time) return s;
      return s + (new Date(log.end_time) - new Date(log.start_time)) / 60000;
    }, 0);
    return Math.max(0, Math.round(totalRangeMins - trackedMins));
  };

  const aggTask=(logs)=>{
    const map={};
    for(const log of logs){
      if(!log.end_time) continue;
      const secs=(new Date(log.end_time)-new Date(log.start_time))/1000;
      const task=allTasks.find(t=>t.label===log.task_name)||{id:log.task_name,label:log.task_name,color:'#94a3b8'};
      if(!map[task.id]) map[task.id]={name:task.label,value:0,color:task.color};
      map[task.id].value+=Math.round(secs/60);
    }
    return Object.values(map).filter(v=>v.value>0).sort((a,b)=>b.value-a.value);
  };
  const aggCat=(logs)=>{
    const map={good:0,neutral:0,bad:0};
    for(const log of logs){
      if(!log.end_time) continue;
      const mins=(new Date(log.end_time)-new Date(log.start_time))/60000;
      const task=allTasks.find(t=>t.label===log.task_name);
      map[task?.category||'neutral']+=mins;
    }
    return['good','neutral','bad'].filter(c=>map[c]>0).map(c=>({name:CATEGORY_META[c].label,value:Math.round(map[c]),color:CATEGORY_META[c].color}));
  };
  const aggregate=(logs)=>viewMode==='task'?aggTask(logs):aggCat(logs);

  const fetchRange=async(range)=>{
    const{data}=await supabase.from('TimeLogs').select('*').gte('start_time',range.from.toISOString()).lte('start_time',range.to.toISOString()).not('end_time','is',null);
    return data||[];
  };

  // Thêm mục "Chưa ghi nhận" vào data
  const addUntracked = (aggData, untrackedM) => {
    if (untrackedM <= 0) return aggData;
    return [...aggData, { name: 'Chưa ghi nhận', value: untrackedM, color: '#e2e8f0', isUntracked: true }];
  };

  useEffect(()=>{
    if(reportTab!=='overview') return;
    const run=async()=>{
      setLoading(true);
      const r1=getRange(rangeMode,customFrom,customTo);
      if(!r1){setData1([]);setData2([]);setLoading(false);return;}
      const logs1 = await fetchRange(r1);
      const agg1 = aggregate(logs1);
      const untracked1 = calcUntracked(logs1, r1.from, r1.to);
      setData1(addUntracked(agg1, untracked1));
      setUntrackedMins1(untracked1);
      if(compareOn&&cmp2From&&cmp2To){
        const r2=getRange('custom',cmp2From,cmp2To);
        if(r2){
          const logs2 = await fetchRange(r2);
          const agg2 = aggregate(logs2);
          const untracked2 = calcUntracked(logs2, r2.from, r2.to);
          setData2(addUntracked(agg2, untracked2));
          setUntrackedMins2(untracked2);
        } else { setData2([]); setUntrackedMins2(0); }
      } else { setData2([]); setUntrackedMins2(0); }
      setLoading(false);
    };run();
  },[rangeMode,customFrom,customTo,compareOn,cmp2From,cmp2To,reportTab,viewMode]);

  const totalMin=d=>d.reduce((s,x)=>s+x.value,0);
  const mergedBar=()=>{
    const keys=[...new Set([...data1.map(d=>d.name),...data2.map(d=>d.name)])];
    return keys.map(name=>({name,'Kỳ 1':data1.find(d=>d.name===name)?.value||0,'Kỳ 2':data2.find(d=>d.name===name)?.value||0}));
  };
  const RADIAN=Math.PI/180;
  const pieLabel=({cx,cy,midAngle,innerRadius,outerRadius,percent,name})=>{
    if(percent<0.04) return null;
    const r=innerRadius+(outerRadius-innerRadius)*0.55;
    return<text x={cx+r*Math.cos(-midAngle*RADIAN)} y={cy+r*Math.sin(-midAngle*RADIAN)} fill="white" textAnchor="middle" dominantBaseline="central" fontSize={11} fontWeight="700">{(percent*100).toFixed(0)}%</text>;
  };
  const rangeLabel=()=>{
    if(rangeMode==='1d') return'1 ngày qua';if(rangeMode==='3d') return'3 ngày qua';
    if(rangeMode==='7d') return'1 tuần qua';if(rangeMode==='30d') return'1 tháng qua';
    if(customFrom&&customTo) return`${formatDate(customFrom+'T12:00')} – ${formatDate(customTo+'T12:00')}`;return'';
  };

  const addDailyDate=()=>{if(!dailyInput||dailyDates.includes(dailyInput)) return;setDailyDates(prev=>[...prev,dailyInput].sort());setDailyInput('');};
  const removeDailyDate=(d)=>setDailyDates(prev=>prev.filter(x=>x!==d));

  useEffect(()=>{
    if(reportTab!=='daily'||dailyDates.length===0){setDailyData([]);return;}
    const run=async()=>{
      setDailyLoading(true);
      const results=await Promise.all(dailyDates.map(async(ds)=>{
        const dayStart = startOfDay(new Date(ds));
        const dayEnd = endOfDay(new Date(ds));
        const{data}=await supabase.from('TimeLogs').select('*').gte('start_time',dayStart.toISOString()).lte('start_time',dayEnd.toISOString()).not('end_time','is',null);
        const map={};
        let totalTracked = 0;
        for(const log of(data||[])){
          const mins=Math.round((new Date(log.end_time)-new Date(log.start_time))/60000);
          totalTracked += mins;
          const task=allTasks.find(t=>t.label===log.task_name)||{id:log.task_name,label:log.task_name,color:'#94a3b8',category:'neutral'};
          if(!map[task.id]) map[task.id]={taskId:task.id,taskName:task.label,taskColor:task.color,taskCat:task.category,mins:0};
          map[task.id].mins+=mins;
        }
        const untracked = Math.max(0, 1440 - totalTracked);
        return{dateStr:ds,tasks:Object.values(map),untrackedMins:untracked};
      }));
      setDailyData(results);setDailyLoading(false);
    };run();
  },[dailyDates,reportTab]);

  const allDailyNames=[...new Set(dailyData.flatMap(d=>d.tasks.map(t=>t.taskName)))];
  const getTC=(name)=>allTasks.find(t=>t.label===name)?.color||'#94a3b8';
  const buildFull=()=>dailyData.map(({dateStr:ds,tasks,untrackedMins})=>{
    const obj={date:ds.slice(5),_t:0};
    tasks.forEach(t=>{obj[t.taskName]=t.mins;obj._t+=t.mins;});
    if(untrackedMins>0) obj['Chưa ghi nhận']=untrackedMins;
    return obj;
  });
  const buildSingle=()=>{
    const tm=allTasks.find(t=>t.id===dailyFilter);
    return dailyData.map(({dateStr:ds,tasks})=>({date:ds.slice(5),[tm?.label||dailyFilter]:tasks.find(t=>t.taskId===dailyFilter)?.mins||0}));
  };
  const buildCatBar=()=>dailyData.map(({dateStr:ds,tasks,untrackedMins})=>{
    const obj={date:ds.slice(5)};
    ['good','neutral','bad'].forEach(cat=>{obj[CATEGORY_META[cat].label]=tasks.filter(t=>t.taskCat===cat).reduce((s,t)=>s+t.mins,0);});
    if(untrackedMins>0) obj['Chưa ghi nhận']=untrackedMins;
    return obj;
  });

  return(
    <div className="space-y-4">
      <div className="flex gap-1 bg-gray-100 rounded-2xl p-1">
        {[['overview','📊 Tổng quan'],['daily','📅 So sánh ngày']].map(([v,l])=>(
          <button key={v} onClick={()=>setReportTab(v)} className={`flex-1 py-2 text-sm font-medium rounded-xl transition ${reportTab===v?'bg-white text-gray-800 shadow-sm':'text-gray-500 hover:text-gray-700'}`}>{l}</button>
        ))}
      </div>

      {reportTab==='overview'&&(<>
        <div className="flex gap-2">
          {[['task','🎯 Theo hoạt động'],['category','🏷️ Theo loại']].map(([v,l])=>(
            <button key={v} onClick={()=>setViewMode(v)} className={`flex-1 py-2 rounded-xl text-sm font-medium border transition ${viewMode===v?'bg-indigo-500 text-white border-indigo-500':'bg-white text-gray-600 border-gray-200'}`}>{l}</button>
          ))}
        </div>
        <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Khoảng thời gian</p>
          <div className="flex flex-wrap gap-2 mb-3">
            {[['1d','1 ngày'],['3d','3 ngày'],['7d','1 tuần'],['30d','1 tháng'],['custom','Tùy chỉnh']].map(([v,l])=>(
              <button key={v} onClick={()=>setRangeMode(v)} className={`px-3 py-1.5 rounded-xl text-sm font-medium border transition ${rangeMode===v?'bg-indigo-500 text-white border-indigo-500':'bg-white text-gray-600 border-gray-200 hover:border-indigo-300'}`}>{l}</button>
            ))}
          </div>
          {rangeMode==='custom'&&(
            <div className="flex gap-2 items-center flex-wrap">
              <input type="date" value={customFrom} onChange={e=>setCustomFrom(e.target.value)} className="border border-gray-200 rounded-xl px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"/>
              <span className="text-gray-400">→</span>
              <input type="date" value={customTo} onChange={e=>setCustomTo(e.target.value)} className="border border-gray-200 rounded-xl px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"/>
            </div>
          )}
          <div className="mt-3 flex items-center gap-3">
            <button onClick={()=>setCompareOn(!compareOn)} className={`w-10 h-5 rounded-full relative flex-shrink-0 transition-colors ${compareOn?'bg-indigo-500':'bg-gray-300'}`}>
              <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${compareOn?'translate-x-5':'translate-x-0.5'}`}/>
            </button>
            <span className="text-sm text-gray-600">So sánh với kỳ khác</span>
          </div>
          {compareOn&&(
            <div className="flex gap-2 items-center flex-wrap mt-2">
              <span className="text-xs text-gray-500">Kỳ 2:</span>
              <input type="date" value={cmp2From} onChange={e=>setCmp2From(e.target.value)} className="border border-gray-200 rounded-xl px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"/>
              <span className="text-gray-400">→</span>
              <input type="date" value={cmp2To} onChange={e=>setCmp2To(e.target.value)} className="border border-gray-200 rounded-xl px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"/>
            </div>
          )}
        </div>
        <div className="flex gap-2">
          {[['pie','🥧 Tròn'],['bar','📊 Cột']].map(([v,l])=>(
            <button key={v} onClick={()=>setChartType(v)} className={`flex-1 py-2 rounded-xl text-sm font-medium border transition ${chartType===v?'bg-indigo-500 text-white border-indigo-500':'bg-white text-gray-600 border-gray-200'}`}>{l}</button>
          ))}
        </div>
        {loading&&<div className="text-center py-8 text-gray-400">Đang tải...</div>}
        {!loading&&data1.length===0&&<div className="text-center py-10 bg-white rounded-2xl border border-gray-200 text-gray-400"><div className="text-4xl mb-2">📭</div><p>Không có dữ liệu.</p></div>}
        {!loading&&data1.length>0&&(<>
          {/* Thông báo thời gian trống */}
          {untrackedMins1 > 0 && (
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 flex items-center gap-2">
              <span className="text-xl">⬜</span>
              <div>
                <p className="text-sm font-semibold text-slate-700">Thời gian chưa ghi nhận: {formatDurationShort(untrackedMins1 * 60)}</p>
                <p className="text-xs text-slate-500">Chiếm {totalMin(data1) > 0 ? Math.round(untrackedMins1 / totalMin(data1) * 100) : 0}% tổng thời gian kỳ này</p>
              </div>
            </div>
          )}
          {chartType==='pie'&&!compareOn&&(
            <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
              <p className="text-sm font-semibold text-gray-600 mb-1">{rangeLabel()} · {formatDurationShort(totalMin(data1)*60)}</p>
              <div style={{width:'100%',height:300}}><ResponsiveContainer><PieChart><Pie data={data1} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={110} labelLine={false} label={pieLabel}>{data1.map((d,i)=><Cell key={i} fill={d.color}/>)}</Pie><Tooltip formatter={v=>[formatDurationShort(v*60),'']}/><Legend formatter={v=><span style={{fontSize:12}}>{v}</span>}/></PieChart></ResponsiveContainer></div>
            </div>
          )}
          {chartType==='pie'&&compareOn&&(
            <div className="space-y-4">
              {[{data:data1,label:`Kỳ 1 · ${rangeLabel()}`,untracked:untrackedMins1},{data:data2,label:`Kỳ 2 · ${cmp2From&&cmp2To?formatDate(cmp2From+'T12:00')+' – '+formatDate(cmp2To+'T12:00'):'(chưa chọn)'}`,untracked:untrackedMins2}].map((item,idx)=>(
                <div key={idx} className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
                  <p className="text-sm font-semibold text-gray-600 mb-1">{item.label}</p>
                  {item.untracked > 0 && <p className="text-xs text-slate-500 mb-2">⬜ Chưa ghi nhận: {formatDurationShort(item.untracked*60)}</p>}
                  {item.data.length===0?<p className="text-center text-gray-400 text-sm py-6">Không có dữ liệu</p>:(
                    <div style={{width:'100%',height:250}}><ResponsiveContainer><PieChart><Pie data={item.data} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} labelLine={false} label={pieLabel}>{item.data.map((d,i)=><Cell key={i} fill={d.color}/>)}</Pie><Tooltip formatter={v=>[formatDurationShort(v*60),'']}/><Legend formatter={v=><span style={{fontSize:11}}>{v}</span>}/></PieChart></ResponsiveContainer></div>
                  )}
                </div>
              ))}
            </div>
          )}
          {chartType==='bar'&&!compareOn&&(
            <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
              <p className="text-sm font-semibold text-gray-600 mb-3">{rangeLabel()}</p>
              <div style={{width:'100%',height:Math.max(250,data1.length*42+60)}}><ResponsiveContainer><BarChart data={data1} layout="vertical" margin={{left:145,right:20,top:5,bottom:5}}><CartesianGrid strokeDasharray="3 3" horizontal={false}/><XAxis type="number" tick={{fontSize:11}} tickFormatter={v=>v>=60?Math.round(v/60)+'h':v+'m'}/><YAxis type="category" dataKey="name" tick={{fontSize:11}} width={143}/><Tooltip formatter={v=>[formatDurationShort(v*60),'']}/><Bar dataKey="value" radius={[0,6,6,0]}>{data1.map((d,i)=><Cell key={i} fill={d.color}/>)}</Bar></BarChart></ResponsiveContainer></div>
            </div>
          )}
          {chartType==='bar'&&compareOn&&(
            <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
              <p className="text-sm font-semibold text-gray-600 mb-3">So sánh Kỳ 1 vs Kỳ 2</p>
              <div style={{width:'100%',height:Math.max(300,mergedBar().length*52+60)}}><ResponsiveContainer><BarChart data={mergedBar()} layout="vertical" margin={{left:145,right:20,top:5,bottom:5}}><CartesianGrid strokeDasharray="3 3" horizontal={false}/><XAxis type="number" tick={{fontSize:11}} tickFormatter={v=>v>=60?Math.round(v/60)+'h':v+'m'}/><YAxis type="category" dataKey="name" tick={{fontSize:11}} width={143}/><Tooltip formatter={v=>[formatDurationShort(v*60),'']}/><Legend/><Bar dataKey="Kỳ 1" fill="#6366f1" radius={[0,4,4,0]}/><Bar dataKey="Kỳ 2" fill="#f59e0b" radius={[0,4,4,0]}/></BarChart></ResponsiveContainer></div>
            </div>
          )}
          <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
            <p className="text-sm font-semibold text-gray-700 mb-3">Chi tiết</p>
            <div className="space-y-2">{data1.map((d,i)=>(
              <div key={i} className={`flex items-center gap-3 ${d.isUntracked ? 'opacity-60' : ''}`}>
                <div className="w-3 h-3 rounded-full flex-shrink-0" style={{backgroundColor:d.color}}/>
                <span className="flex-1 text-sm text-gray-700">{d.name}{d.isUntracked && ' ⬜'}</span>
                <span className="text-sm font-medium text-gray-600">{formatDurationShort(d.value*60)}</span>
                <span className="text-xs text-gray-400 w-10 text-right">{totalMin(data1)>0?Math.round(d.value/totalMin(data1)*100):0}%</span>
              </div>
            ))}</div>
          </div>
        </>)}
      </>)}

      {reportTab==='daily'&&(<>
        <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
          <p className="text-sm font-bold text-gray-700 mb-3">📅 Chọn các ngày so sánh</p>
          <div className="flex gap-2 flex-wrap items-center mb-3">
            <input type="date" value={dailyInput} onChange={e=>setDailyInput(e.target.value)} onKeyDown={e=>e.key==='Enter'&&addDailyDate()} className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"/>
            <button onClick={addDailyDate} disabled={!dailyInput} className="px-4 py-2 bg-indigo-500 hover:bg-indigo-600 disabled:opacity-40 text-white rounded-xl text-sm font-medium transition">+ Thêm ngày</button>
          </div>
          {dailyDates.length>0?(
            <div className="flex flex-wrap gap-2">
              {dailyDates.map(d=>(
                <span key={d} className="flex items-center gap-1.5 bg-indigo-50 border border-indigo-200 text-indigo-700 text-sm px-3 py-1 rounded-xl">
                  {formatDate(d+'T12:00')}<button onClick={()=>removeDailyDate(d)} className="text-indigo-400 hover:text-red-500 font-bold ml-0.5">✕</button>
                </span>
              ))}
              <button onClick={()=>setDailyDates([])} className="text-xs text-gray-400 hover:text-red-500 px-2 py-1 rounded-lg">Xóa tất cả</button>
            </div>
          ):<p className="text-sm text-gray-400">Thêm ít nhất 1 ngày để xem biểu đồ.</p>}
        </div>
        {dailyDates.length>0&&(
          <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
            <p className="text-sm font-bold text-gray-700 mb-2">🎯 Lọc</p>
            <div className="flex flex-wrap gap-2">
              {[['all','Tất cả'],['_category','🏷️ Theo loại']].map(([v,l])=>(
                <button key={v} onClick={()=>setDailyFilter(v)} className={`px-3 py-1.5 rounded-xl text-sm font-medium border transition ${dailyFilter===v?'bg-indigo-500 text-white border-indigo-500':'bg-white text-gray-600 border-gray-200'}`}>{l}</button>
              ))}
              {allTasks.map(t=>(
                <button key={t.id} onClick={()=>setDailyFilter(t.id)}
                  style={dailyFilter===t.id?{backgroundColor:t.color,borderColor:t.color}:{borderColor:t.color+'55'}}
                  className={`px-3 py-1.5 rounded-xl text-sm font-medium border transition ${dailyFilter===t.id?'text-white':'bg-white text-gray-700'}`}>
                  {t.icon} {t.label}
                </button>
              ))}
            </div>
          </div>
        )}
        {dailyLoading&&<div className="text-center py-8 text-gray-400">Đang tải...</div>}
        {!dailyLoading&&dailyDates.length>0&&dailyData.length>0&&(<>
          <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
            <p className="text-xs text-gray-400 mb-1">Mỗi cột = 1 ngày. Xám nhạt = chưa ghi nhận.</p>
            <div style={{width:'100%',height:320}}>
              <ResponsiveContainer>
                {dailyFilter==='_category'?(
                  <BarChart data={buildCatBar()} margin={{left:10,right:10,top:10,bottom:30}}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false}/>
                    <XAxis dataKey="date" tick={{fontSize:12}} angle={-30} textAnchor="end" interval={0}/>
                    <YAxis tick={{fontSize:11}} tickFormatter={v=>v>=60?Math.round(v/60)+'h':v+'m'} domain={[0,1440]}/>
                    <Tooltip formatter={(v,n)=>[formatDurationShort(v*60),n]} labelFormatter={l=>`Ngày ${l}`}/>
                    <Legend wrapperStyle={{fontSize:11,paddingTop:8}}/>
                    {['good','neutral','bad'].map(cat=><Bar key={cat} dataKey={CATEGORY_META[cat].label} stackId="a" fill={CATEGORY_META[cat].color}/>)}
                    <Bar dataKey="Chưa ghi nhận" stackId="a" fill="#e2e8f0"/>
                  </BarChart>
                ):dailyFilter==='all'?(
                  <BarChart data={buildFull()} margin={{left:10,right:10,top:10,bottom:30}}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false}/>
                    <XAxis dataKey="date" tick={{fontSize:12}} angle={-30} textAnchor="end" interval={0}/>
                    <YAxis tick={{fontSize:11}} tickFormatter={v=>v>=60?Math.round(v/60)+'h':v+'m'} domain={[0,1440]}/>
                    <Tooltip formatter={(v,n)=>[formatDurationShort(v*60),n]} labelFormatter={l=>`Ngày ${l}`}/>
                    <Legend wrapperStyle={{fontSize:11,paddingTop:8}}/>
                    {allDailyNames.map(name=><Bar key={name} dataKey={name} stackId="a" fill={getTC(name)}/>)}
                    <Bar dataKey="Chưa ghi nhận" stackId="a" fill="#e2e8f0"/>
                  </BarChart>
                ):(
                  <BarChart data={buildSingle()} margin={{left:10,right:10,top:10,bottom:30}}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false}/>
                    <XAxis dataKey="date" tick={{fontSize:12}} angle={-30} textAnchor="end" interval={0}/>
                    <YAxis tick={{fontSize:11}} tickFormatter={v=>v>=60?Math.round(v/60)+'h':v+'m'}/>
                    <Tooltip formatter={(v,n)=>[formatDurationShort(v*60),n]} labelFormatter={l=>`Ngày ${l}`}/>
                    <Legend wrapperStyle={{fontSize:11,paddingTop:8}}/>
                    <Bar dataKey={allTasks.find(t=>t.id===dailyFilter)?.label||dailyFilter} fill={allTasks.find(t=>t.id===dailyFilter)?.color||'#6366f1'} radius={[4,4,0,0]}/>
                  </BarChart>
                )}
              </ResponsiveContainer>
            </div>
          </div>
          {/* Tóm tắt thời gian trống từng ngày */}
          <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
            <p className="text-sm font-semibold text-gray-700 mb-2">⬜ Thời gian chưa ghi nhận</p>
            <div className="space-y-2">
              {dailyData.map(({dateStr:ds,untrackedMins})=>(
                <div key={ds} className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">{formatDate(ds+'T12:00')}</span>
                  <div className="flex items-center gap-2">
                    <div className="w-24 h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div className="h-full bg-slate-300 rounded-full" style={{width:`${Math.min(100,(untrackedMins/1440)*100)}%`}}/>
                    </div>
                    <span className={`text-sm font-medium ${untrackedMins>0?'text-slate-600':'text-emerald-600'}`}>
                      {untrackedMins > 0 ? formatDurationShort(untrackedMins*60) : '✅ Đầy đủ'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>)}
      </>)}
    </div>
  );
}

// ═══════════════════════════════════════════════
// COMPONENT: LỊCH SỬ (CÓ CHỈNH SỬA - YC2)
// ═══════════════════════════════════════════════
function History({allTasks,trigger}){
  const [logs,setLogs]=useState([]);
  const [loading,setLoading]=useState(false);
  const [selectMode,setSelectMode]=useState(false);
  const [selected,setSelected]=useState(new Set());
  const [deleting,setDeleting]=useState(false);
  const [editingLog, setEditingLog] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [editMsg, setEditMsg] = useState(null);

  useEffect(()=>{
    const run=async()=>{setLoading(true);const{data}=await supabase.from('TimeLogs').select('*').order('start_time',{ascending:false}).limit(200);setLogs(data||[]);setLoading(false);};run();
  },[trigger]);

  const toggle=(id)=>setSelected(prev=>{const n=new Set(prev);n.has(id)?n.delete(id):n.add(id);return n;});
  const toggleAll=()=>{if(selected.size===logs.length)setSelected(new Set());else setSelected(new Set(logs.map(l=>l.id)));};
  const delSelected=async()=>{
    if(!confirm(`Xóa ${selected.size} bản ghi?`)) return;
    setDeleting(true);await supabase.from('TimeLogs').delete().in('id',[...selected]);
    setLogs(prev=>prev.filter(l=>!selected.has(l.id)));setSelected(new Set());setSelectMode(false);setDeleting(false);
  };
  const delAll=async()=>{
    if(!confirm(`Xóa toàn bộ ${logs.length} bản ghi?`)) return;
    setDeleting(true);await supabase.from('TimeLogs').delete().in('id',logs.map(l=>l.id));
    setLogs([]);setSelected(new Set());setSelectMode(false);setDeleting(false);
  };
  const delOne=async(id)=>{if(!confirm('Xóa bản ghi này?')) return;await supabase.from('TimeLogs').delete().eq('id',id);setLogs(prev=>prev.filter(l=>l.id!==id));};

  const openEdit = (log) => {
    setEditingLog(log);
    const task = allTasks.find(t => t.label === log.task_name);
    setEditForm({
      taskId: task?.id || '',
      customTaskName: task ? '' : log.task_name,
      startDT: toLocalDT(new Date(log.start_time)),
      endDT: log.end_time ? toLocalDT(new Date(log.end_time)) : '',
    });
    setEditMsg(null);
  };

  const saveEdit = async () => {
    const { taskId, customTaskName, startDT, endDT } = editForm;
    if (!startDT) { setEditMsg({ ok: false, text: 'Cần nhập giờ bắt đầu.' }); return; }
    if (endDT && new Date(endDT) <= new Date(startDT)) { setEditMsg({ ok: false, text: 'Giờ kết thúc phải sau giờ bắt đầu.' }); return; }
    const task = allTasks.find(t => t.id === taskId);
    const taskName = task ? task.label : customTaskName || editingLog.task_name;
    setSaving(true);
    const updates = {
      task_name: taskName,
      start_time: new Date(startDT).toISOString(),
      end_time: endDT ? new Date(endDT).toISOString() : null,
    };
    const { error } = await supabase.from('TimeLogs').update(updates).eq('id', editingLog.id);
    setSaving(false);
    if (error) { setEditMsg({ ok: false, text: 'Lỗi: ' + error.message }); return; }
    setLogs(prev => prev.map(l => l.id === editingLog.id ? { ...l, ...updates } : l));
    setEditMsg({ ok: true, text: '✅ Đã lưu!' });
    setTimeout(() => { setEditingLog(null); setEditMsg(null); }, 1000);
  };

  return(
    <div className="space-y-3">
      {/* POPUP CHỈNH SỬA */}
      {editingLog && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-end sm:items-center justify-center p-4" onClick={() => setEditingLog(null)}>
          <div className="bg-white rounded-3xl p-5 w-full max-w-sm shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-gray-800 text-lg">✏️ Chỉnh sửa bản ghi</h3>
              <button onClick={() => setEditingLog(null)} className="text-gray-400 hover:text-gray-600 text-xl">✕</button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-gray-500 mb-1 block font-medium">Hoạt động</label>
                <select
                  value={editForm.taskId}
                  onChange={e => setEditForm(f => ({ ...f, taskId: e.target.value, customTaskName: '' }))}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-300"
                >
                  <option value="">— Nhập tên thủ công —</option>
                  {['good', 'neutral', 'bad'].map(cat => (
                    <optgroup key={cat} label={CATEGORY_META[cat].label}>
                      {allTasks.filter(t => t.category === cat).map(t => (
                        <option key={t.id} value={t.id}>{t.icon} {t.label}</option>
                      ))}
                    </optgroup>
                  ))}
                </select>
                {!editForm.taskId && (
                  <input
                    value={editForm.customTaskName}
                    onChange={e => setEditForm(f => ({ ...f, customTaskName: e.target.value }))}
                    placeholder="Tên hoạt động..."
                    className="mt-2 w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
                  />
                )}
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block font-medium">🕐 Bắt đầu</label>
                <input
                  type="datetime-local"
                  value={editForm.startDT}
                  onChange={e => setEditForm(f => ({ ...f, startDT: e.target.value }))}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
                />
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block font-medium">🕐 Kết thúc</label>
                <input
                  type="datetime-local"
                  value={editForm.endDT}
                  onChange={e => setEditForm(f => ({ ...f, endDT: e.target.value }))}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
                />
                <p className="text-xs text-gray-400 mt-1">Để trống nếu đang chạy</p>
              </div>
            </div>
            {editMsg && (
              <p className={`text-sm mt-3 font-medium ${editMsg.ok ? 'text-green-600' : 'text-red-500'}`}>{editMsg.text}</p>
            )}
            <div className="flex gap-2 mt-4">
              <button onClick={saveEdit} disabled={saving}
                className="flex-1 py-2.5 bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 text-white rounded-xl font-semibold transition text-sm">
                {saving ? 'Đang lưu...' : '💾 Lưu thay đổi'}
              </button>
              <button onClick={() => setEditingLog(null)}
                className="px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-xl font-medium transition text-sm">
                Hủy
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-gray-200 px-4 py-3 shadow-sm flex items-center justify-between gap-3 flex-wrap">
        <h3 className="font-bold text-gray-700">🕓 Lịch sử ({logs.length})</h3>
        <div className="flex gap-2 flex-wrap">
          {!selectMode?(
            <>
              <button onClick={()=>setSelectMode(true)} className="px-3 py-1.5 text-xs font-medium bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-xl transition">☑️ Chọn xóa</button>
              {logs.length>0&&<button onClick={delAll} disabled={deleting} className="px-3 py-1.5 text-xs font-medium bg-red-50 hover:bg-red-100 text-red-600 rounded-xl transition">🗑️ Xóa tất cả</button>}
            </>
          ):(
            <>
              <button onClick={toggleAll} className="px-3 py-1.5 text-xs font-medium bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded-xl transition">{selected.size===logs.length?'Bỏ chọn tất cả':'Chọn tất cả'}</button>
              {selected.size>0&&<button onClick={delSelected} disabled={deleting} className="px-3 py-1.5 text-xs font-medium bg-red-500 hover:bg-red-600 text-white rounded-xl transition">{deleting?'Đang xóa...':`🗑️ Xóa ${selected.size}`}</button>}
              <button onClick={()=>{setSelectMode(false);setSelected(new Set());}} className="px-3 py-1.5 text-xs font-medium bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-xl transition">Hủy</button>
            </>
          )}
        </div>
      </div>
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        {loading&&<div className="text-center py-8 text-gray-400 text-sm">Đang tải...</div>}
        {!loading&&logs.length===0&&<div className="text-center py-10 text-gray-400 text-sm">Chưa có dữ liệu.</div>}
        <div className="divide-y divide-gray-50">
          {logs.map(log=>{
            const task=allTasks.find(t=>t.label===log.task_name);
            const dur=log.end_time?Math.round((new Date(log.end_time)-new Date(log.start_time))/60000):null;
            const isChecked=selected.has(log.id);
            return(
              <div key={log.id} onClick={()=>selectMode&&toggle(log.id)}
                className={`flex items-center gap-3 px-4 py-3 transition group ${selectMode?'cursor-pointer hover:bg-indigo-50':'hover:bg-gray-50'} ${isChecked?'bg-indigo-50':''}`}>
                {selectMode&&(
                  <div className={`w-5 h-5 rounded border-2 flex-shrink-0 flex items-center justify-center ${isChecked?'bg-indigo-500 border-indigo-500':'border-gray-300 bg-white'}`}>
                    {isChecked&&<span className="text-white text-xs font-bold">✓</span>}
                  </div>
                )}
                <span className="text-lg w-7 text-center">{task?.icon||'•'}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <p className="text-sm font-medium text-gray-800 truncate">{log.task_name}</p>
                    {task?.category&&<span className={`text-xs px-1.5 py-0.5 rounded-md flex-shrink-0 ${CATEGORY_META[task.category]?.bg} ${CATEGORY_META[task.category]?.text}`}>{CATEGORY_META[task.category]?.icon}</span>}
                  </div>
                  <p className="text-xs text-gray-400">{formatTime(log.start_time)} → {log.end_time?formatTime(log.end_time):'⏳ Đang chạy'} · {formatDate(log.start_time)}{log.is_manual&&<span className="ml-1 text-amber-500">(thủ công)</span>}</p>
                </div>
                {dur!==null&&<span className="text-xs text-gray-500 font-medium flex-shrink-0">{formatDurationShort(dur*60)}</span>}
                {!selectMode&&(
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition">
                    <button
                      onClick={e=>{e.stopPropagation();openEdit(log);}}
                      className="text-indigo-400 hover:text-indigo-600 text-sm px-1.5 py-0.5 rounded-lg hover:bg-indigo-50 transition"
                      title="Chỉnh sửa"
                    >✏️</button>
                    <button onClick={e=>{e.stopPropagation();delOne(log.id);}} className="text-red-400 hover:text-red-600 text-sm px-1.5 py-0.5 rounded-lg hover:bg-red-50 transition" title="Xóa">✕</button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════
// APP CHÍNH
// ═══════════════════════════════════════════════
export default function App() {
  const [customTasks,setCustomTasks]=useState(()=>{try{return JSON.parse(localStorage.getItem('customTasks')||'[]')}catch{return []}});
  const allTasks=[...DEFAULT_TASKS,...customTasks];

  const addCustomTask=(label,category)=>{
    const colors=['#a855f7','#0ea5e9','#f43f5e','#22c55e','#fb923c','#64748b'];
    const t={id:'custom-'+Date.now(),label,icon:'✏️',color:colors[Math.floor(Math.random()*colors.length)],category:category||'neutral',isCustom:true};
    const updated=[...customTasks,t];setCustomTasks(updated);localStorage.setItem('customTasks',JSON.stringify(updated));
  };
  const removeCustomTask=(id)=>{const updated=customTasks.filter(t=>t.id!==id);setCustomTasks(updated);localStorage.setItem('customTasks',JSON.stringify(updated));};

  const [tab,setTab]=useState('tracker');
  const [activeLog,setActiveLog]=useState(null);
  const [selectedTask,setSelectedTask]=useState(null);
  const [elapsed,setElapsed]=useState(0);
  const [gaps,setGaps]=useState([]);
  const [refreshTick,setRefreshTick]=useState(0);
  const [showAddTask,setShowAddTask]=useState(false);
  const [newTaskLabel,setNewTaskLabel]=useState('');
  const [newTaskCat,setNewTaskCat]=useState('neutral');
  const [showDailySummary,setShowDailySummary]=useState(false);
  const timerRef=useRef(null);
  const summaryShownRef=useRef(false);

  const refresh=()=>setRefreshTick(c=>c+1);

  useEffect(()=>{
    const load=async()=>{
      const{data}=await supabase.from('TimeLogs').select('*').is('end_time',null).order('start_time',{ascending:false}).limit(1);
      if(data&&data.length>0){setActiveLog(data[0]);const task=allTasks.find(t=>t.label===data[0].task_name);if(task)setSelectedTask(task);}
    };load();
  },[]);

  useEffect(()=>{
    clearInterval(timerRef.current);
    if(activeLog){const tick=()=>setElapsed(Math.floor((Date.now()-new Date(activeLog.start_time))/1000));tick();timerRef.current=setInterval(tick,1000);}
    else setElapsed(0);
    return()=>clearInterval(timerRef.current);
  },[activeLog]);

  useEffect(()=>{
    const detect=async()=>{
      const now=new Date();const todayStart=startOfDay(now);
      const{data}=await supabase.from('TimeLogs').select('*').gte('start_time',todayStart.toISOString()).order('start_time',{ascending:true});
      const done=(data||[]).filter(l=>l.end_time);
      if(done.length===0){setGaps([]);return;}
      const MIN_GAP=5*60*1000;
      const intervals=done.map(l=>({s:new Date(l.start_time).getTime(),e:new Date(l.end_time).getTime()})).sort((a,b)=>a.s-b.s);
      const merged=[];
      for(const iv of intervals){if(merged.length===0||iv.s>merged[merged.length-1].e+MIN_GAP)merged.push({s:iv.s,e:iv.e});else merged[merged.length-1].e=Math.max(merged[merged.length-1].e,iv.e);}
      const found=[];const todayMs=todayStart.getTime();
      if(merged[0].s-todayMs>MIN_GAP) found.push({start:todayStart.toISOString(),end:new Date(merged[0].s).toISOString(),duration:Math.floor((merged[0].s-todayMs)/1000)});
      for(let i=0;i<merged.length-1;i++){const gMs=merged[i+1].s-merged[i].e;if(gMs>MIN_GAP)found.push({start:new Date(merged[i].e).toISOString(),end:new Date(merged[i+1].s).toISOString(),duration:Math.floor(gMs/1000)});}
      if(!activeLog){const lastMs=merged[merged.length-1].e;if(now.getTime()-lastMs>MIN_GAP)found.push({start:new Date(lastMs).toISOString(),end:now.toISOString(),duration:Math.floor((now.getTime()-lastMs)/1000)});}
      setGaps(found);
    };detect();
  },[refreshTick,activeLog]);

  useEffect(()=>{
    const check=()=>{
      const h=new Date().getHours();
      if(h===22&&!summaryShownRef.current){setShowDailySummary(true);summaryShownRef.current=true;}
      if(h!==22) summaryShownRef.current=false;
    };
    check();
    const id=setInterval(check,60*1000);return()=>clearInterval(id);
  },[]);

  useEffect(()=>{
    const check=async()=>{
      const h=new Date().getHours();
      if(h!==7) return;
      const key='morning_notif_'+dateStr();
      if(localStorage.getItem(key)) return;
      localStorage.setItem(key,'1');
      const yest=new Date();yest.setDate(yest.getDate()-1);
      const{data}=await supabase.from('TimeLogs').select('*').gte('start_time',startOfDay(yest).toISOString()).lte('start_time',endOfDay(yest).toISOString()).not('end_time','is',null);
      let good=0,total=0;
      for(const log of(data||[])){const mins=(new Date(log.end_time)-new Date(log.start_time))/60000;total+=mins;const task=allTasks.find(t=>t.label===log.task_name);if(task?.category==='good')good+=mins;}
      const pct=total>0?(good/total)*100:0;
      const target=Math.min(pct+5,58);
      alert(`☀️ Chào buổi sáng!\n\nHôm qua bạn đạt ${pct.toFixed(0)}% Loại Tốt.\nHôm nay hãy hướng tới ${target.toFixed(0)}%!\n\n${getQuote(pct)}`);
    };
    const id=setInterval(check,60*1000);return()=>clearInterval(id);
  },[allTasks]);

  const handleSelectTask=(task)=>{if(activeLog) return;setSelectedTask(prev=>prev?.id===task.id?null:task);};

  const handleStart=async()=>{
    if(!selectedTask) return;
    const now=new Date().toISOString();
    const{data}=await supabase.from('TimeLogs').insert({created_at:now,task_name:selectedTask.label,start_time:now,end_time:null,is_manual:false}).select().single();
    setActiveLog(data);refresh();
  };

  const handleStop=async()=>{
    if(!activeLog) return;
    await supabase.from('TimeLogs').update({end_time:new Date().toISOString()}).eq('id',activeLog.id);
    setActiveLog(null);setSelectedTask(null);refresh();
  };

  const handleSwitch=async(task)=>{
    if(!activeLog) return;
    const now=new Date().toISOString();
    await supabase.from('TimeLogs').update({end_time:now}).eq('id',activeLog.id);
    const{data}=await supabase.from('TimeLogs').insert({created_at:now,task_name:task.label,start_time:now,end_time:null,is_manual:false}).select().single();
    setActiveLog(data);setSelectedTask(task);refresh();
  };

  const handleFillGap=async(gap,taskId)=>{
    const task=allTasks.find(t=>t.id===taskId);const now=new Date().toISOString();
    await supabase.from('TimeLogs').insert({created_at:now,task_name:task.label,start_time:gap.start,end_time:gap.end,is_manual:true});
    setGaps(prev=>prev.filter(g=>g.start!==gap.start));refresh();
  };

  const handleAddCustomTask=()=>{if(!newTaskLabel.trim()) return;addCustomTask(newTaskLabel.trim(),newTaskCat);setNewTaskLabel('');setNewTaskCat('neutral');setShowAddTask(false);};

  const activeTaskMeta=activeLog?allTasks.find(t=>t.label===activeLog.task_name):null;
  const tasksByCategory={good:allTasks.filter(t=>t.category==='good'),neutral:allTasks.filter(t=>t.category==='neutral'),bad:allTasks.filter(t=>t.category==='bad')};

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50">
      {showDailySummary&&<DailySummaryPopup allTasks={allTasks} onClose={()=>setShowDailySummary(false)}/>}

      <div className="sticky top-0 z-10 bg-white/90 backdrop-blur-sm border-b border-gray-200 px-4 py-3">
        <div className="max-w-lg mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl">⏱️</span>
            <h1 className="font-bold text-gray-800 text-lg">Quản lý thời gian</h1>
          </div>
          {activeLog&&(
            <div className="flex items-center gap-2 bg-green-50 border border-green-200 rounded-xl px-3 py-1.5">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"/>
              <span className="text-xs text-green-700 font-medium">{activeTaskMeta?.icon} Đang chạy</span>
            </div>
          )}
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 py-4">
        <div className="flex gap-1 bg-gray-100 rounded-2xl p-1 mb-4">
          {[['tracker','⏱️'],['progress','🏅'],['reports','📊'],['history','🕓']].map(([v,l])=>(
            <button key={v} onClick={()=>setTab(v)}
              className={`flex-1 py-2 text-sm font-medium rounded-xl transition ${tab===v?'bg-white text-gray-800 shadow-sm':'text-gray-500 hover:text-gray-700'}`}>
              {l}
            </button>
          ))}
        </div>

        {tab==='tracker'&&(
          <div className="space-y-4">
            <TodayRatingBanner allTasks={allTasks} refreshTick={refreshTick}/>
            <BadTaskAlert activeLog={activeLog} allTasks={allTasks} elapsed={elapsed}/>

            {activeLog?(
              <div className="rounded-2xl p-5 shadow-lg" style={{background:`linear-gradient(135deg, ${activeTaskMeta?.color||'#6366f1'}, ${activeTaskMeta?.color||'#6366f1'}cc)`}}>
                <div className="text-center mb-2">
                  <span className="text-3xl">{activeTaskMeta?.icon}</span>
                  <p className="text-white/70 text-xs uppercase tracking-wider mt-1">Đang thực hiện</p>
                  <p className="text-white font-bold text-xl mt-0.5">{activeLog.task_name}</p>
                  <p className="text-white/60 text-xs mt-1">Bắt đầu lúc {formatTime(activeLog.start_time)}</p>
                </div>
                <TimerDisplay elapsed={elapsed}/>
                <button onClick={handleStop} className="w-full mt-4 py-3 bg-white/20 hover:bg-white/30 border-2 border-white/50 text-white rounded-2xl font-bold text-base transition flex items-center justify-center gap-2">
                  <span className="text-lg">⏹</span> Kết thúc
                </button>
                <div className="mt-4">
                  <p className="text-white/60 text-xs text-center mb-2">Chuyển sang hoạt động khác:</p>
                  <div className="flex flex-wrap gap-1.5 justify-center">
                    {allTasks.filter(t=>t.label!==activeLog.task_name).map(task=>(
                      <button key={task.id} onClick={()=>handleSwitch(task)}
                        className="flex items-center gap-1 px-2.5 py-1.5 bg-white/15 hover:bg-white/25 text-white rounded-xl text-xs transition border border-white/20">
                        {task.icon} {task.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ):(
              <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
                <h3 className="font-bold text-gray-700 mb-4 flex items-center gap-2"><span>🎯</span> Chọn hoạt động & Bắt đầu đếm giờ</h3>
                {(['good','neutral','bad']).map(cat=>(
                  <div key={cat} className="mb-4">
                    <div className={`flex items-center gap-2 text-xs font-semibold uppercase tracking-wider mb-2 ${CATEGORY_META[cat].text}`}>
                      <span>{CATEGORY_META[cat].icon}</span><span>{CATEGORY_META[cat].label}</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {tasksByCategory[cat].map(task=>(
                        <button key={task.id} onClick={()=>handleSelectTask(task)}
                          style={selectedTask?.id===task.id?{backgroundColor:task.color,borderColor:task.color}:{borderColor:task.color+'55'}}
                          className={`flex items-center gap-2 px-3 py-2 rounded-xl border-2 text-sm font-medium transition-all duration-200 ${selectedTask?.id===task.id?'text-white shadow-lg scale-105':'bg-white text-gray-700 hover:shadow-md'}`}>
                          <span>{task.icon}</span><span>{task.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
                {showAddTask?(
                  <div className="border-t border-gray-100 pt-3 mt-1">
                    <p className="text-xs text-gray-500 mb-2">Thêm hoạt động mới:</p>
                    <div className="flex gap-2 flex-wrap mb-2">
                      <input autoFocus value={newTaskLabel} onChange={e=>setNewTaskLabel(e.target.value)} onKeyDown={e=>e.key==='Enter'&&handleAddCustomTask()} placeholder="Tên hoạt động..." className="flex-1 min-w-0 border border-gray-200 rounded-xl px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"/>
                    </div>
                    <div className="flex gap-2 flex-wrap items-center mb-2">
                      <span className="text-xs text-gray-500">Loại:</span>
                      {['good','neutral','bad'].map(cat=>(
                        <button key={cat} onClick={()=>setNewTaskCat(cat)} className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition ${newTaskCat===cat?`${CATEGORY_META[cat].bg} ${CATEGORY_META[cat].text} ${CATEGORY_META[cat].border}`:'bg-white text-gray-500 border-gray-200'}`}>
                          {CATEGORY_META[cat].icon} {CATEGORY_META[cat].label}
                        </button>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <button onClick={handleAddCustomTask} className="px-3 py-1.5 bg-indigo-500 hover:bg-indigo-600 text-white rounded-xl text-sm transition">Thêm</button>
                      <button onClick={()=>{setShowAddTask(false);setNewTaskLabel('');}} className="px-3 py-1.5 bg-gray-200 hover:bg-gray-300 rounded-xl text-sm transition">Hủy</button>
                    </div>
                  </div>
                ):(
                  <button onClick={()=>setShowAddTask(true)} className="mt-1 flex items-center gap-1 px-3 py-2 rounded-xl border-2 border-dashed border-gray-300 text-gray-400 hover:border-indigo-300 hover:text-indigo-500 text-sm transition">+ Thêm mục tùy chỉnh</button>
                )}
                <div className="mt-4">
                  {selectedTask?(
                    <div className="rounded-2xl p-4 text-white text-center" style={{backgroundColor:selectedTask.color}}>
                      <p className="text-white/70 text-xs mb-1">Đã chọn</p>
                      <p className="font-bold text-lg">{selectedTask.icon} {selectedTask.label}</p>
                      <button onClick={handleStart} className="mt-3 w-full py-3 bg-white/25 hover:bg-white/35 border-2 border-white/60 text-white rounded-xl font-bold text-base transition flex items-center justify-center gap-2">
                        <span className="text-xl">▶️</span> Bắt đầu đếm giờ
                      </button>
                    </div>
                  ):(
                    <div className="rounded-xl border-2 border-dashed border-gray-200 p-4 text-center text-gray-400 text-sm">
                      👆 Chọn một hoạt động ở trên rồi bấm <strong>Bắt đầu đếm giờ</strong>
                    </div>
                  )}
                </div>
                {customTasks.length>0&&(
                  <div className="mt-4 pt-3 border-t border-gray-100">
                    <p className="text-xs text-gray-400 mb-2">Mục tùy chỉnh:</p>
                    <div className="flex flex-wrap gap-2">
                      {customTasks.map(t=>(
                        <span key={t.id} className="flex items-center gap-1 text-xs bg-gray-100 px-2 py-1 rounded-lg text-gray-600">
                          {t.icon} {t.label} <span className={`text-xs ${CATEGORY_META[t.category]?.text}`}>{CATEGORY_META[t.category]?.icon}</span>
                          <button onClick={()=>removeCustomTask(t.id)} className="text-red-400 hover:text-red-600 ml-1">✕</button>
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
            <UntrackedAlert gaps={gaps} allTasks={allTasks} onFill={handleFillGap}/>
            <ManualEntry allTasks={allTasks} onSave={refresh}/>
          </div>
        )}

        {tab==='progress'&&<ProgressTab allTasks={allTasks} refreshTick={refreshTick}/>}
        {tab==='reports'&&<Reports allTasks={allTasks}/>}
        {tab==='history'&&<History allTasks={allTasks} trigger={refreshTick}/>}
      </div>
    </div>
  );
}
