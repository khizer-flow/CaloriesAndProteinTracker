import { useEffect, useState } from 'react';
import { api, todayLocalISO } from '../api';

export default function FoodTable() {
  const [date, setDate] = useState(todayLocalISO());
  const [rows, setRows] = useState([]);
  const [totals, setTotals] = useState({ calories:0, protein:0, cost:0 });

  async function load() {
    const r = await api.get('/foods', { params: { date } });
    setRows(r.data);
    const t = await api.get('/foods/totals', { params: { date } });
    setTotals(t.data);
  }

  useEffect(()=>{ load(); /* eslint-disable-next-line */ }, [date]);

  async function remove(id) {
    await api.delete(`/foods/${id}`);
    load();
  }

  return (
    <div className="bg-white rounded-2xl shadow-lg p-8">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
        <div className="flex items-center mb-4 md:mb-0">
          <div className="bg-blue-100 p-3 rounded-xl mr-4">
            <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v6a2 2 0 002 2h6a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-800">Daily Food Log</h2>
        </div>
        <div className="flex items-center space-x-2">
          <label className="text-sm font-medium text-gray-500">Date:</label>
          <input 
            type="date" 
            value={date} 
            onChange={e=>setDate(e.target.value)}
            className="px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200" 
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full">
          <thead>
            <tr className="bg-gray-50 rounded-xl">
              <th className="py-4 px-6 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider rounded-l-xl">Food Item</th>
              <th className="py-4 px-6 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Amount</th>
              <th className="py-4 px-6 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Calories</th>
              <th className="py-4 px-6 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Protein</th>
              <th className="py-4 px-6 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Cost (PKR)</th>
              <th className="py-4 px-6 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider rounded-r-xl">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {rows.map((r, index)=>(
              <tr key={r._id} className="hover:bg-gray-50 transition-colors duration-200">
                <td className="py-4 px-6">
                  <div className="flex items-center">
                    <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center mr-3">
                      <span className="text-emerald-600 font-semibold text-sm">{index + 1}</span>
                    </div>
                    <div>
                      <div className="font-medium text-gray-900 capitalize">{r.name}</div>
                      <div className="mt-1">
                        {r.source === 'custom' ? (
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-700">
                            ✍️ Custom Entry
                          </span>
                        ) : r.source === 'api' ? (
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                            🌐 Nutritionix API
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
                            📍 Local Database
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="py-4 px-6">
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                    {r.amount} {r.unit}
                  </span>
                </td>
                <td className="py-4 px-6">
                  <div className="text-lg font-semibold text-gray-900">{r.calories}</div>
                  <div className="text-sm text-gray-500">kcal</div>
                </td>
                <td className="py-4 px-6">
                  <div className="text-lg font-semibold text-gray-900">{r.protein}g</div>
                  <div className="text-sm text-gray-500">protein</div>
                </td>
                <td className="py-4 px-6">
                  <div className="text-lg font-semibold text-green-600">₨{Math.round(r.cost||0)}</div>
                  <div className="text-sm text-gray-500">cost</div>
                </td>
                <td className="py-4 px-6">
                  <button 
                    onClick={()=>remove(r._id)} 
                    className="inline-flex items-center px-3 py-1.5 bg-red-100 hover:bg-red-200 text-red-700 text-sm font-medium rounded-lg transition-colors duration-200">
                    <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                    Remove
                  </button>
                </td>
              </tr>
            ))}
            {rows.length===0 && (
              <tr>
                <td colSpan="6" className="py-12 text-center">
                  <div className="flex flex-col items-center">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                      <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v6a2 2 0 002 2h6a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                      </svg>
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mb-1">No foods logged yet</h3>
                    <p className="text-gray-500">Start by adding your first meal above!</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {rows.length > 0 && (
        <div className="mt-6 bg-gradient-to-r from-gray-50 to-blue-50 rounded-xl p-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-800">{totals.calories}</div>
              <div className="text-sm text-gray-600">Total Calories</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-800">{totals.protein}g</div>
              <div className="text-sm text-gray-600">Total Protein</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">₨{Math.round(totals.cost)}</div>
              <div className="text-sm text-gray-600">Total Cost</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{rows.length}</div>
              <div className="text-sm text-gray-600">Food Items</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
