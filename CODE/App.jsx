import { useState, useEffect, useRef, useCallback } from 'react';
import { supabase } from './supabaseClient';
import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid
} from 'recharts';

// ═══════════════════════════════════════════════
// CẤU HÌNH: 12 MỤC CỐ ĐỊNH
// ═══════════════════════════════════════════════
const DEFAULT_TASKS = [
  { id: 'phan-su-ban',   label: 'Phận sự ban',           color: '#6366f1', icon: '🏛️' },
  { id: 'phan-su-dt',    label: 'Phận sự ĐT',            color: '#8b5cf6', icon: '📞' },
  { id: 'bo-thi',        label: 'Bố thí',                color: '#ec4899', icon: '🙏' },
  { id: 'thoi-khoa',     label: 'Thời khóa/nghe Pháp',   color: '#f59e0b', icon: '📿' },
  { id: 'hoc-phtx',      label: 'Học PHTX',              color: '#10b981', icon: '📖' },
  { id: 'hoc-ky-nang',   label: 'Học/làm kỹ năng khác', color: '#14b8a6', icon: '🛠️' },
  { id: 'di-ngu',        label: 'Đi ngủ',                color: '#3b82f6', icon: '😴' },
  { id: 'nghi-ngoi',     label: 'Nghỉ ngơi',             color: '#06b6d4', icon: '☕' },
  { id: 'an-uong',       label: 'Ăn uống/đi dạo',        color: '#84cc16', icon: '🍜' },
  { id: 'di-cong-hanh',  label: 'Đi công hạnh',          color: '#f97316', icon: '🚶' },
  { id: 'tam-goi',       label: 'Tắm gội, giặt giũ',     color: '#06d6a0', icon: '🚿' },
  { id: 'giai-tri',      label: 'Giải trí/MXH',          color: '#ef4444', icon: '📱' },
];

// ═══════════════════════════════════════════════
// HELPER FUNCTIONS
// ═══════════════════════════════════════════════
function formatDuration(seconds) {
  if (!seconds || seconds <= 0) return '0 phút';
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (h === 0) return `${m} phút`;
  if (m === 0) return `${h} giờ`;
  return `${h} giờ ${m} phút`;
}

function formatTime(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
}

function formatDate(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function startOfDay(date = new Date()) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

function endOfDay(date = new Date()) {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d;
}

function daysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(0, 0, 0, 0);
  return d;
}

// ═══════════════════════════════════════════════
// COMPONENT: NÚT HOẠT ĐỘNG
// ═══════════════════════════════════════════════
function TaskButton({ task, isActive, onClick }) {
  return (
    <button
      onClick={() => onClick(task)}
      style={isActive ? { backgroundColor: task.color, borderColor: task.color } : { borderColor: task.color + '55' }}
      className={`flex items-center gap-2 px-3 py-2 rounded-xl border-2 text-sm font-medium transition-all duration-200
        ${isActive ? 'text-white shadow-lg scale-105' : 'bg-white text-gray-700 hover:shadow-md'}`}
    >
      <span>{task.icon}</span>
      <span>{task.label}</span>
      {isActive && <span className="w-2 h-2 rounded-full bg-white/70 animate-pulse" />}
    </button>
  );
}

// ═══════════════════════════════════════════════
// COMPONENT: CẢNH BÁO KHOẢNG TRỐNG
// ═══════════════════════════════════════════════
function UntrackedAlert({ gaps, allTasks, onFill }) {
  const [filling, setFilling] = useState(null);
  const [chosenId, setChosenId] = useState('');

  if (!gaps || gaps.length === 0) return null;

  return (
    <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-4 mb-4">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-xl">⚠️</span>
        <h3 className="font-bold text-amber-800">
          {gaps.length} khoảng thời gian chưa ghi nhận hôm nay
        </h3>
      </div>
      <div className="space-y-2">
        {gaps.map((gap, i) => (
          <div key={i} className="bg-white rounded-xl p-3 border border-amber-200">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <span className="text-amber-700 font-medium text-sm">
                  {formatTime(gap.start)} → {formatTime(gap.end)}
                </span>
                <span className="ml-2 text-gray-400 text-xs">({formatDuration(gap.duration)})</span>
              </div>
              {filling?.start !== gap.start ? (
                <button
                  onClick={() => { setFilling(gap); setChosenId(''); }}
                  className="text-xs px-3 py-1.5 bg-amber-400 hover:bg-amber-500 text-white rounded-lg transition"
                >
                  Nhập dữ liệu
                </button>
              ) : (
                <div className="flex gap-2 flex-wrap items-center">
                  <select
                    value={chosenId}
                    onChange={e => setChosenId(e.target.value)}
                    className="text-sm border border-amber-300 rounded-lg px-2 py-1 bg-white"
                  >
                    <option value="">— Chọn hoạt động —</option>
                    {allTasks.map(t => (
                      <option key={t.id} value={t.id}>{t.icon} {t.label}</option>
                    ))}
                  </select>
                  <button
                    disabled={!chosenId}
                    onClick={() => { onFill(gap, chosenId); setFilling(null); }}
                    className="text-xs px-3 py-1 bg-green-500 hover:bg-green-600 disabled:opacity-40 text-white rounded-lg transition"
                  >
                    Lưu
                  </button>
                  <button
                    onClick={() => setFilling(null)}
                    className="text-xs px-3 py-1 bg-gray-200 hover:bg-gray-300 rounded-lg transition"
                  >
                    Hủy
                  </button>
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
function ManualEntry({ allTasks, onSave }) {
  const today = new Date().toISOString().split('T')[0];
  const [taskId, setTaskId] = useState('');
  const [date, setDate] = useState(today);
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [msg, setMsg] = useState(null);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!taskId || !startTime || !endTime) {
      setMsg({ ok: false, text: 'Vui lòng điền đầy đủ thông tin.' });
      return;
    }
    const start = new Date(`${date}T${startTime}`);
    const end = new Date(`${date}T${endTime}`);
    if (end <= start) {
      setMsg({ ok: false, text: 'Giờ kết thúc phải sau giờ bắt đầu.' });
      return;
    }
    setSaving(true);
    const task = allTasks.find(t => t.id === taskId);
    const { error } = await supabase.from('TimeLogs').insert({
      task_name: task.label,
      task_id: task.id,
      start_time: start.toISOString(),
      end_time: end.toISOString(),
      is_manual: true,
    });
    setSaving(false);
    if (error) { setMsg({ ok: false, text: 'Lỗi: ' + error.message }); return; }
    setMsg({ ok: true, text: '✅ Đã lưu!' });
    setTaskId(''); setStartTime(''); setEndTime('');
    onSave();
    setTimeout(() => setMsg(null), 3000);
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
      <h3 className="font-bold text-gray-700 mb-3 flex items-center gap-2">
        <span>✏️</span> Nhập thủ công
      </h3>
      <div className="space-y-3">
        <div>
          <label className="text-xs text-gray-500 mb-1 block">Hoạt động</label>
          <select
            value={taskId}
            onChange={e => setTaskId(e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-300"
          >
            <option value="">— Chọn hoạt động —</option>
            {allTasks.map(t => <option key={t.id} value={t.id}>{t.icon} {t.label}</option>)}
          </select>
        </div>
        <div>
          <label className="text-xs text-gray-500 mb-1 block">Ngày</label>
          <input type="date" value={date} onChange={e => setDate(e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300" />
        </div>
        <div className="flex gap-2 items-center">
          <div className="flex-1">
            <label className="text-xs text-gray-500 mb-1 block">Từ</label>
            <input type="time" value={startTime} onChange={e => setStartTime(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300" />
          </div>
          <span className="self-end pb-2 text-gray-400">→</span>
          <div className="flex-1">
            <label className="text-xs text-gray-500 mb-1 block">Đến</label>
            <input type="time" value={endTime} onChange={e => setEndTime(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300" />
          </div>
        </div>
      </div>
      {msg && (
        <p className={`text-sm mt-2 ${msg.ok ? 'text-green-600' : 'text-red-500'}`}>{msg.text}</p>
      )}
      <button
        onClick={handleSave}
        disabled={saving}
        className="w-full mt-3 py-2 bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 text-white rounded-xl text-sm font-medium transition"
      >
        {saving ? 'Đang lưu...' : 'Lưu bản ghi'}
      </button>
    </div>
  );
}

// ═══════════════════════════════════════════════
// COMPONENT: BÁO CÁO
// ═══════════════════════════════════════════════
function Reports({ allTasks }) {
  const [chartType, setChartType] = useState('pie');
  const [rangeMode, setRangeMode] = useState('1d');
  const [customFrom, setCustomFrom] = useState('');
  const [customTo, setCustomTo] = useState('');
  const [compareOn, setCompareOn] = useState(false);
  const [cmp2From, setCmp2From] = useState('');
  const [cmp2To, setCmp2To] = useState('');
  const [data1, setData1] = useState([]);
  const [data2, setData2] = useState([]);
  const [loading, setLoading] = useState(false);

  const getRange = (mode, from, to) => {
    const now = new Date();
    if (mode === '1d') return { from: daysAgo(1), to: now };
    if (mode === '3d') return { from: daysAgo(3), to: now };
    if (mode === '7d') return { from: daysAgo(7), to: now };
    if (mode === '30d') return { from: daysAgo(30), to: now };
    if (mode === 'custom' && from && to)
      return { from: startOfDay(new Date(from)), to: endOfDay(new Date(to)) };
    return null;
  };

  const aggregate = (logs) => {
    const map = {};
    for (const log of logs) {
      if (!log.end_time) continue;
      const secs = (new Date(log.end_time) - new Date(log.start_time)) / 1000;
      const task = allTasks.find(t => t.label === log.task_name) ||
        { id: log.task_name, label: log.task_name, color: '#94a3b8', icon: '•' };
      if (!map[task.id]) map[task.id] = { name: task.label, value: 0, color: task.color };
      map[task.id].value += Math.round(secs / 60);
    }
    return Object.values(map).filter(v => v.value > 0).sort((a, b) => b.value - a.value);
  };

  const fetchRange = async (range) => {
    const { data } = await supabase.from('TimeLogs')
      .select('*')
      .gte('start_time', range.from.toISOString())
      .lte('start_time', range.to.toISOString())
      .not('end_time', 'is', null);
    return data || [];
  };

  useEffect(() => {
    const run = async () => {
      setLoading(true);
      const r1 = getRange(rangeMode, customFrom, customTo);
      if (!r1) { setData1([]); setData2([]); setLoading(false); return; }
      const logs1 = await fetchRange(r1);
      setData1(aggregate(logs1));

      if (compareOn && cmp2From && cmp2To) {
        const r2 = getRange('custom', cmp2From, cmp2To);
        if (r2) {
          const logs2 = await fetchRange(r2);
          setData2(aggregate(logs2));
        }
      } else {
        setData2([]);
      }
      setLoading(false);
    };
    run();
  }, [rangeMode, customFrom, customTo, compareOn, cmp2From, cmp2To]);

  const totalMin = (d) => d.reduce((s, x) => s + x.value, 0);

  const mergedForBar = () => {
    const keys = [...new Set([...data1.map(d => d.name), ...data2.map(d => d.name)])];
    return keys.map(name => ({
      name,
      'Kỳ 1': data1.find(d => d.name === name)?.value || 0,
      'Kỳ 2': data2.find(d => d.name === name)?.value || 0,
    }));
  };

  const RADIAN = Math.PI / 180;
  const renderPieLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
    if (percent < 0.04) return null;
    const r = innerRadius + (outerRadius - innerRadius) * 0.55;
    const x = cx + r * Math.cos(-midAngle * RADIAN);
    const y = cy + r * Math.sin(-midAngle * RADIAN);
    return (
      <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize={11} fontWeight="700">
        {(percent * 100).toFixed(0)}%
      </text>
    );
  };

  const rangeLabel = () => {
    if (rangeMode === '1d') return '1 ngày qua';
    if (rangeMode === '3d') return '3 ngày qua';
    if (rangeMode === '7d') return '1 tuần qua';
    if (rangeMode === '30d') return '1 tháng qua';
    if (customFrom && customTo) return `${formatDate(customFrom + 'T12:00:00')} – ${formatDate(customTo + 'T12:00:00')}`;
    return '';
  };

  return (
    <div className="space-y-4">
      {/* Bộ lọc thời gian */}
      <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Khoảng thời gian</p>
        <div className="flex flex-wrap gap-2 mb-3">
          {[['1d','1 ngày'],['3d','3 ngày'],['7d','1 tuần'],['30d','1 tháng'],['custom','Tùy chỉnh']].map(([v, l]) => (
            <button key={v} onClick={() => setRangeMode(v)}
              className={`px-3 py-1.5 rounded-xl text-sm font-medium border transition
                ${rangeMode === v ? 'bg-indigo-500 text-white border-indigo-500' : 'bg-white text-gray-600 border-gray-200 hover:border-indigo-300'}`}>
              {l}
            </button>
          ))}
        </div>
        {rangeMode === 'custom' && (
          <div className="flex gap-2 items-center flex-wrap">
            <input type="date" value={customFrom} onChange={e => setCustomFrom(e.target.value)}
              className="border border-gray-200 rounded-xl px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300" />
            <span className="text-gray-400">→</span>
            <input type="date" value={customTo} onChange={e => setCustomTo(e.target.value)}
              className="border border-gray-200 rounded-xl px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300" />
          </div>
        )}

        {/* So sánh */}
        <div className="mt-3 flex items-center gap-3">
          <button onClick={() => setCompareOn(!compareOn)}
            className={`w-10 h-5 rounded-full transition-colors relative flex-shrink-0
              ${compareOn ? 'bg-indigo-500' : 'bg-gray-300'}`}>
            <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform
              ${compareOn ? 'translate-x-5' : 'translate-x-0.5'}`} />
          </button>
          <span className="text-sm text-gray-600">So sánh với kỳ khác</span>
        </div>
        {compareOn && (
          <div className="flex gap-2 items-center flex-wrap mt-2">
            <span className="text-xs text-gray-500">Kỳ 2:</span>
            <input type="date" value={cmp2From} onChange={e => setCmp2From(e.target.value)}
              className="border border-gray-200 rounded-xl px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300" />
            <span className="text-gray-400">→</span>
            <input type="date" value={cmp2To} onChange={e => setCmp2To(e.target.value)}
              className="border border-gray-200 rounded-xl px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300" />
          </div>
        )}
      </div>

      {/* Loại biểu đồ */}
      <div className="flex gap-2">
        <button onClick={() => setChartType('pie')}
          className={`flex-1 py-2 rounded-xl text-sm font-medium border transition
            ${chartType === 'pie' ? 'bg-indigo-500 text-white border-indigo-500' : 'bg-white text-gray-600 border-gray-200'}`}>
          🥧 Biểu đồ tròn
        </button>
        <button onClick={() => setChartType('bar')}
          className={`flex-1 py-2 rounded-xl text-sm font-medium border transition
            ${chartType === 'bar' ? 'bg-indigo-500 text-white border-indigo-500' : 'bg-white text-gray-600 border-gray-200'}`}>
          📊 Biểu đồ cột
        </button>
      </div>

      {loading && (
        <div className="text-center py-10 text-gray-400">Đang tải dữ liệu...</div>
      )}

      {!loading && data1.length === 0 && (
        <div className="text-center py-10 bg-white rounded-2xl border border-gray-200 text-gray-400">
          <div className="text-4xl mb-2">📭</div>
          <p>Không có dữ liệu trong khoảng này.</p>
        </div>
      )}

      {!loading && data1.length > 0 && (
        <>
          {/* PIE — không so sánh */}
          {chartType === 'pie' && !compareOn && (
            <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
              <p className="text-sm font-semibold text-gray-600 mb-1">
                {rangeLabel()} · Tổng {formatDuration(totalMin(data1) * 60)}
              </p>
              <div style={{ width: '100%', height: 300 }}>
                <ResponsiveContainer>
                  <PieChart>
                    <Pie data={data1} dataKey="value" nameKey="name"
                      cx="50%" cy="50%" outerRadius={110} labelLine={false} label={renderPieLabel}>
                      {data1.map((d, i) => <Cell key={i} fill={d.color} />)}
                    </Pie>
                    <Tooltip formatter={v => [formatDuration(v * 60), 'Thời gian']} />
                    <Legend formatter={v => <span style={{ fontSize: 12 }}>{v}</span>} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* PIE — có so sánh */}
          {chartType === 'pie' && compareOn && (
            <div className="grid grid-cols-1 gap-4">
              {[
                { data: data1, label: `Kỳ 1 · ${rangeLabel()}` },
                { data: data2, label: `Kỳ 2 · ${cmp2From && cmp2To ? formatDate(cmp2From + 'T12:00') + ' – ' + formatDate(cmp2To + 'T12:00') : '(chưa chọn)'}` },
              ].map((item, idx) => (
                <div key={idx} className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
                  <p className="text-sm font-semibold text-gray-600 mb-1">
                    {item.label} · {formatDuration(totalMin(item.data) * 60)}
                  </p>
                  {item.data.length === 0
                    ? <p className="text-center text-gray-400 text-sm py-8">Không có dữ liệu</p>
                    : (
                      <div style={{ width: '100%', height: 260 }}>
                        <ResponsiveContainer>
                          <PieChart>
                            <Pie data={item.data} dataKey="value" nameKey="name"
                              cx="50%" cy="50%" outerRadius={90} labelLine={false} label={renderPieLabel}>
                              {item.data.map((d, i) => <Cell key={i} fill={d.color} />)}
                            </Pie>
                            <Tooltip formatter={v => [formatDuration(v * 60), '']} />
                            <Legend formatter={v => <span style={{ fontSize: 11 }}>{v}</span>} />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                    )}
                </div>
              ))}
            </div>
          )}

          {/* BAR — không so sánh */}
          {chartType === 'bar' && !compareOn && (
            <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
              <p className="text-sm font-semibold text-gray-600 mb-3">
                {rangeLabel()} · Tổng {formatDuration(totalMin(data1) * 60)}
              </p>
              <div style={{ width: '100%', height: Math.max(250, data1.length * 42 + 60) }}>
                <ResponsiveContainer>
                  <BarChart data={data1} layout="vertical"
                    margin={{ left: 130, right: 20, top: 5, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                    <XAxis type="number" tick={{ fontSize: 11 }}
                      tickFormatter={v => v >= 60 ? Math.round(v / 60) + 'h' : v + 'm'} />
                    <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={128} />
                    <Tooltip formatter={v => [formatDuration(v * 60), 'Thời gian']} />
                    <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                      {data1.map((d, i) => <Cell key={i} fill={d.color} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* BAR — có so sánh */}
          {chartType === 'bar' && compareOn && (
            <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
              <p className="text-sm font-semibold text-gray-600 mb-3">So sánh Kỳ 1 vs Kỳ 2</p>
              <div style={{ width: '100%', height: Math.max(300, mergedForBar().length * 52 + 60) }}>
                <ResponsiveContainer>
                  <BarChart data={mergedForBar()} layout="vertical"
                    margin={{ left: 130, right: 20, top: 5, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                    <XAxis type="number" tick={{ fontSize: 11 }}
                      tickFormatter={v => v >= 60 ? Math.round(v / 60) + 'h' : v + 'm'} />
                    <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={128} />
                    <Tooltip formatter={v => [formatDuration(v * 60), '']} />
                    <Legend />
                    <Bar dataKey="Kỳ 1" fill="#6366f1" radius={[0, 4, 4, 0]} />
                    <Bar dataKey="Kỳ 2" fill="#f59e0b" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Bảng chi tiết */}
          <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
            <p className="text-sm font-semibold text-gray-700 mb-3">Chi tiết</p>
            <div className="space-y-2">
              {data1.map((d, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: d.color }} />
                  <span className="flex-1 text-sm text-gray-700">{d.name}</span>
                  <span className="text-sm font-medium text-gray-600">{formatDuration(d.value * 60)}</span>
                  <span className="text-xs text-gray-400 w-10 text-right">
                    {totalMin(data1) > 0 ? Math.round(d.value / totalMin(data1) * 100) : 0}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════
// COMPONENT: LỊCH SỬ
// ═══════════════════════════════════════════════
function History({ allTasks, trigger }) {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const run = async () => {
      setLoading(true);
      const { data } = await supabase.from('TimeLogs')
        .select('*').order('start_time', { ascending: false }).limit(40);
      setLogs(data || []);
      setLoading(false);
    };
    run();
  }, [trigger]);

  const handleDelete = async (id) => {
    if (!confirm('Xóa bản ghi này?')) return;
    await supabase.from('TimeLogs').delete().eq('id', id);
    setLogs(prev => prev.filter(l => l.id !== id));
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
      <div className="p-4 border-b border-gray-100">
        <h3 className="font-bold text-gray-700">🕓 Lịch sử gần đây</h3>
      </div>
      {loading && <div className="text-center py-8 text-gray-400 text-sm">Đang tải...</div>}
      {!loading && logs.length === 0 && (
        <div className="text-center py-10 text-gray-400 text-sm">Chưa có dữ liệu.</div>
      )}
      <div className="divide-y divide-gray-50">
        {logs.map(log => {
          const task = allTasks.find(t => t.label === log.task_name);
          const dur = log.end_time
            ? Math.round((new Date(log.end_time) - new Date(log.start_time)) / 60000)
            : null;
          return (
            <div key={log.id} className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 group">
              <span className="text-lg w-7 text-center">{task?.icon || '•'}</span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-800 truncate">{log.task_name}</p>
                <p className="text-xs text-gray-400">
                  {formatTime(log.start_time)} → {log.end_time ? formatTime(log.end_time) : '⏳ Đang chạy'}
                  {' · '}{formatDate(log.start_time)}
                  {log.is_manual && <span className="ml-1 text-amber-500">(thủ công)</span>}
                </p>
              </div>
              {dur !== null && (
                <span className="text-xs text-gray-500 font-medium flex-shrink-0">
                  {formatDuration(dur * 60)}
                </span>
              )}
              <button
                onClick={() => handleDelete(log.id)}
                className="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-600 text-sm ml-1 transition"
              >
                ✕
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════
// APP CHÍNH
// ═══════════════════════════════════════════════
function App() {
  // ── Custom tasks (lưu localStorage) ──
  const [customTasks, setCustomTasks] = useState(() => {
    try { return JSON.parse(localStorage.getItem('customTasks') || '[]'); }
    catch { return []; }
  });
  const allTasks = [...DEFAULT_TASKS, ...customTasks];

  const addCustomTask = (label) => {
    const t = {
      id: 'custom-' + Date.now(),
      label,
      color: '#' + Math.floor(Math.random() * 0xffffff).toString(16).padStart(6, '0'),
      icon: '✏️',
      isCustom: true,
    };
    const updated = [...customTasks, t];
    setCustomTasks(updated);
    localStorage.setItem('customTasks', JSON.stringify(updated));
  };
  const removeCustomTask = (id) => {
    const updated = customTasks.filter(t => t.id !== id);
    setCustomTasks(updated);
    localStorage.setItem('customTasks', JSON.stringify(updated));
  };

  // ── State chính ──
  const [tab, setTab] = useState('tracker');
  const [activeLog, setActiveLog] = useState(null);
  const [elapsed, setElapsed] = useState(0);
  const [gaps, setGaps] = useState([]);
  const [refreshTick, setRefreshTick] = useState(0);
  const [showAddTask, setShowAddTask] = useState(false);
  const [newTaskLabel, setNewTaskLabel] = useState('');
  const timerRef = useRef(null);

  const refresh = () => setRefreshTick(c => c + 1);

  // Khôi phục phiên đang chạy khi mở app
  useEffect(() => {
    const load = async () => {
      const { data } = await supabase.from('TimeLogs')
        .select('*').is('end_time', null)
        .order('start_time', { ascending: false }).limit(1);
      if (data && data.length > 0) setActiveLog(data[0]);
    };
    load();
  }, []);

  // Bộ đếm giây
  useEffect(() => {
    clearInterval(timerRef.current);
    if (activeLog) {
      const tick = () => setElapsed(Math.floor((Date.now() - new Date(activeLog.start_time)) / 1000));
      tick();
      timerRef.current = setInterval(tick, 1000);
    } else {
      setElapsed(0);
    }
    return () => clearInterval(timerRef.current);
  }, [activeLog]);

  // Phát hiện khoảng trống
  useEffect(() => {
    const detect = async () => {
      const now = new Date();
      const todayStart = startOfDay(now);
      const { data } = await supabase.from('TimeLogs')
        .select('*').gte('start_time', todayStart.toISOString())
        .order('start_time', { ascending: true });

      const done = (data || []).filter(l => l.end_time);
      if (done.length === 0) return;

      const found = [];
      const MIN_GAP = 5 * 60 * 1000; // 5 phút

      // Từ đầu ngày đến bản ghi đầu tiên
      const firstStart = new Date(done[0].start_time);
      if (firstStart - todayStart > MIN_GAP)
        found.push({ start: todayStart.toISOString(), end: done[0].start_time, duration: Math.floor((firstStart - todayStart) / 1000) });

      // Giữa các bản ghi
      for (let i = 0; i < done.length - 1; i++) {
        const gapStart = new Date(done[i].end_time);
        const gapEnd = new Date(done[i + 1].start_time);
        if (gapEnd - gapStart > MIN_GAP)
          found.push({ start: done[i].end_time, end: done[i + 1].start_time, duration: Math.floor((gapEnd - gapStart) / 1000) });
      }

      // Từ bản ghi cuối đến bây giờ (nếu không có phiên đang chạy)
      if (!activeLog) {
        const lastEnd = new Date(done[done.length - 1].end_time);
        if (now - lastEnd > MIN_GAP)
          found.push({ start: done[done.length - 1].end_time, end: now.toISOString(), duration: Math.floor((now - lastEnd) / 1000) });
      }
      setGaps(found);
    };
    detect();
  }, [refreshTick, activeLog]);

  // Bắt đầu hoạt động
  const handleStart = async (task) => {
    if (activeLog) {
      await supabase.from('TimeLogs').update({ end_time: new Date().toISOString() }).eq('id', activeLog.id);
    }
    const { data } = await supabase.from('TimeLogs').insert({
      task_name: task.label,
      task_id: task.id,
      start_time: new Date().toISOString(),
      end_time: null,
      is_manual: false,
    }).select().single();
    setActiveLog(data);
    refresh();
  };

  // Kết thúc hoạt động
  const handleStop = async () => {
    if (!activeLog) return;
    await supabase.from('TimeLogs').update({ end_time: new Date().toISOString() }).eq('id', activeLog.id);
    setActiveLog(null);
    refresh();
  };

  // Lấp khoảng trống
  const handleFillGap = async (gap, taskId) => {
    const task = allTasks.find(t => t.id === taskId);
    await supabase.from('TimeLogs').insert({
      task_name: task.label,
      task_id: task.id,
      start_time: gap.start,
      end_time: gap.end,
      is_manual: true,
    });
    setGaps(prev => prev.filter(g => g.start !== gap.start));
    refresh();
  };

  const handleAddCustomTask = () => {
    if (!newTaskLabel.trim()) return;
    addCustomTask(newTaskLabel.trim());
    setNewTaskLabel('');
    setShowAddTask(false);
  };

  const activeTaskMeta = activeLog
    ? allTasks.find(t => t.label === activeLog.task_name)
    : null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50">
      {/* HEADER */}
      <div className="sticky top-0 z-10 bg-white/90 backdrop-blur-sm border-b border-gray-200 px-4 py-3">
        <div className="max-w-lg mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl">⏱️</span>
            <h1 className="font-bold text-gray-800 text-lg">Quản lý thời gian</h1>
          </div>
          {activeLog && (
            <div className="flex items-center gap-2 bg-green-50 border border-green-200 rounded-xl px-3 py-1.5">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <span className="text-xs text-green-700 font-medium">
                {activeTaskMeta?.icon} {formatDuration(elapsed)}
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 py-4">
        {/* TABS */}
        <div className="flex gap-1 bg-gray-100 rounded-2xl p-1 mb-4">
          {[['tracker','⏱️ Ghi nhận'],['reports','📊 Báo cáo'],['history','🕓 Lịch sử']].map(([v, l]) => (
            <button key={v} onClick={() => setTab(v)}
              className={`flex-1 py-2 text-sm font-medium rounded-xl transition
                ${tab === v ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
              {l}
            </button>
          ))}
        </div>

        {/* ── TAB: GHI NHẬN ── */}
        {tab === 'tracker' && (
          <div className="space-y-4">
            {/* Card phiên đang chạy */}
            {activeLog && (
              <div
                className="rounded-2xl p-4 text-white shadow-lg"
                style={{ backgroundColor: activeTaskMeta?.color || '#6366f1' }}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white/70 text-xs uppercase tracking-wider mb-1">Đang thực hiện</p>
                    <p className="text-xl font-bold">{activeTaskMeta?.icon} {activeLog.task_name}</p>
                    <p className="text-white/70 text-sm mt-1">Bắt đầu lúc {formatTime(activeLog.start_time)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-3xl font-bold tabular-nums">{formatDuration(elapsed)}</p>
                    <button
                      onClick={handleStop}
                      className="mt-2 px-4 py-1.5 bg-white/20 hover:bg-white/30 rounded-xl text-sm font-medium border border-white/30 transition"
                    >
                      ⏹ Kết thúc
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Cảnh báo khoảng trống */}
            <UntrackedAlert gaps={gaps} allTasks={allTasks} onFill={handleFillGap} />

            {/* Lưới nút hoạt động */}
            <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-bold text-gray-700">🎯 Chọn hoạt động</h3>
                <span className="text-xs text-gray-400">Bấm để bắt đầu / chuyển đổi</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {allTasks.map(task => (
                  <TaskButton
                    key={task.id}
                    task={task}
                    isActive={activeLog?.task_name === task.label}
                    onClick={handleStart}
                  />
                ))}
                {showAddTask ? (
                  <div className="flex gap-2 w-full mt-1">
                    <input
                      autoFocus
                      value={newTaskLabel}
                      onChange={e => setNewTaskLabel(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && handleAddCustomTask()}
                      placeholder="Tên hoạt động mới..."
                      className="flex-1 border border-gray-200 rounded-xl px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
                    />
                    <button onClick={handleAddCustomTask}
                      className="px-3 py-1.5 bg-indigo-500 hover:bg-indigo-600 text-white rounded-xl text-sm transition">
                      Thêm
                    </button>
                    <button onClick={() => setShowAddTask(false)}
                      className="px-3 py-1.5 bg-gray-200 hover:bg-gray-300 rounded-xl text-sm transition">
                      Hủy
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setShowAddTask(true)}
                    className="flex items-center gap-1 px-3 py-2 rounded-xl border-2 border-dashed border-gray-300 text-gray-400 hover:border-indigo-300 hover:text-indigo-500 text-sm transition"
                  >
                    + Thêm mục
                  </button>
                )}
              </div>

              {/* Xóa mục tùy chỉnh */}
              {customTasks.length > 0 && (
                <div className="mt-3 pt-3 border-t border-gray-100">
                  <p className="text-xs text-gray-400 mb-2">Mục tùy chỉnh:</p>
                  <div className="flex flex-wrap gap-2">
                    {customTasks.map(t => (
                      <span key={t.id}
                        className="flex items-center gap-1 text-xs bg-gray-100 px-2 py-1 rounded-lg text-gray-600">
                        {t.icon} {t.label}
                        <button onClick={() => removeCustomTask(t.id)}
                          className="text-red-400 hover:text-red-600 ml-1">✕</button>
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Nhập thủ công */}
            <ManualEntry allTasks={allTasks} onSave={refresh} />
          </div>
        )}

        {/* ── TAB: BÁO CÁO ── */}
        {tab === 'reports' && <Reports allTasks={allTasks} />}

        {/* ── TAB: LỊCH SỬ ── */}
        {tab === 'history' && <History allTasks={allTasks} trigger={refreshTick} />}
      </div>
    </div>
  );
}

export default App;
