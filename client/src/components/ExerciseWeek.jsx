import { useEffect, useState } from 'react';
import { api, startOfWeek, addDays, toISO } from '../api';

function formatDate(dateISO) {
  const date = new Date(dateISO);
  return {
    dayName: date.toLocaleDateString('en-US', { weekday: 'short' }),
    dayNum: date.getDate(),
    month: date.toLocaleDateString('en-US', { month: 'short' }),
    isToday: dateISO === new Date().toISOString().split('T')[0],
  };
}

export default function ExerciseWeek() {
  const start = startOfWeek();
  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i));
  const [map, setMap] = useState({});

  async function load() {
    const startISO = toISO(days[0]);
    const endISO = toISO(days[6]);
    const { data } = await api.get('/exercises', { params: { start: startISO, end: endISO } });
    const m = {};
    data.forEach(d => { m[d.date] = d.activity; });
    setMap(m);
  }
  useEffect(() => { load(); /* eslint-disable-next-line */ }, []);

  async function save(dateISO, activity) {
    await api.put('/exercises', { date: dateISO, activity });
    setMap(prev => ({ ...prev, [dateISO]: activity }));
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full bg-white rounded-xl shadow-md">
        <thead>
          <tr>
            {days.map((d, i) => {
              const iso = toISO(d);
              const { dayName, dayNum, month, isToday } = formatDate(iso);
              return (
                <th
                  key={i}
                  className={`py-3 px-2 text-center font-semibold text-sm ${
                    isToday ? 'bg-orange-100 text-orange-700' : 'bg-gray-50 text-gray-700'
                  }`}
                >
                  <div>{dayName}</div>
                  <div className={`mt-1 text-lg font-bold ${isToday ? 'text-orange-600' : 'text-gray-800'}`}>{dayNum}</div>
                  <div className="text-xs text-gray-500">{month}</div>
                  {isToday && <div className="text-xs text-orange-600 font-medium mt-1">📅 Today</div>}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          <tr>
            {days.map((d, i) => {
              const iso = toISO(d);
              return (
                <td key={i} className="align-top px-2 py-2">
                  <textarea
                    rows={3}
                    className={`w-full border rounded-lg p-2 text-sm resize-none transition-all duration-200 ${
                      iso === new Date().toISOString().split('T')[0]
                        ? 'border-orange-200 focus:border-orange-400 focus:ring-2 focus:ring-orange-200'
                        : 'border-gray-200 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-200'
                    } focus:outline-none`}
                    placeholder="e.g., Push workout, 5km run, Rest day"
                    value={map[iso] || ''}
                    onChange={e => setMap(prev => ({ ...prev, [iso]: e.target.value }))}
                    onBlur={e => save(iso, e.target.value)}
                  />
                </td>
              );
            })}
          </tr>
        </tbody>
      </table>
    </div>
  );
}
