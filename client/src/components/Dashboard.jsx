import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import FoodForm from './FoodForm';
import FoodTable from './FoodTable';
import ExerciseWeek from './ExerciseWeek';
import Totals from './Totals';
import { api, todayLocalISO } from '../api';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [totals, setTotals] = useState({ calories: 0, protein: 0, cost: 0 });
  const [date] = useState(todayLocalISO());

  async function refreshTotals() {
    try {
      const { data } = await api.get('/foods/totals', { params: { date } });
      setTotals(data);
    } catch (error) {
      console.error('Error fetching totals:', error);
    }
  }

  useEffect(() => {
    refreshTotals();
    // eslint-disable-next-line
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header with User Info */}
        <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
          {/* Top Row - Logout Button */}
          <div className="flex justify-end mb-6">
            <button
              onClick={logout}
              className="inline-flex items-center px-4 py-2 bg-red-100 hover:bg-red-200 text-red-700 rounded-xl font-medium transition-colors duration-200"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              Logout
            </button>
          </div>
          
          {/* Main Content Row */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-4xl font-bold text-gray-800 mb-2">
                Welcome back, {user?.name}! 👋
              </h1>
              <p className="text-lg text-gray-600">Track your calories, protein & exercises</p>
            </div>
            <div className="mt-4 md:mt-0">
              <div className="text-right">
                <div className="text-sm font-medium text-gray-500">Your Goals</div>
                <div className="text-lg font-semibold text-gray-700">
                  {user?.targetCalories} cal • {user?.targetProtein}g protein
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Daily Totals */}
        <div className="mb-8">
          <Totals 
            calories={totals.calories} 
            protein={totals.protein}
            targetCals={user?.targetCalories || 2800}
            targetProtein={user?.targetProtein || 125}
          />
        </div>

        {/* Food Form */}
        <div className="mb-8">
          <FoodForm onAdded={refreshTotals} />
        </div>

        {/* Food Table */}
        <div className="mb-8">
          <FoodTable />
        </div>

        {/* Exercise Section */}
        <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
          <div className="flex items-center mb-6">
            <div className="bg-orange-100 p-3 rounded-xl mr-4">
              <svg className="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-800">Weekly Exercise</h2>
          </div>
          <ExerciseWeek />
        </div>

        {/* Footer */}
        <div className="text-center">
          <div className="inline-flex items-center px-6 py-3 bg-white/50 backdrop-blur-sm rounded-full text-sm text-gray-600 shadow-sm">
            💡 Tip: Enable Nutritionix in server/.env for expanded food database
          </div>
        </div>
      </div>
    </div>
  );
}
