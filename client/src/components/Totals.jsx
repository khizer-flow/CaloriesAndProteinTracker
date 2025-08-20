export default function Totals({ calories, protein, targetCals=2800, targetProtein=125 }) {
  // Ensure calories and protein are numbers
  const safeCalories = typeof calories === 'number' && !isNaN(calories) ? calories : 0;
  const safeProtein = typeof protein === 'number' && !isNaN(protein) ? protein : 0;

  const calorieProgress = Math.min((safeCalories / targetCals) * 100, 100);
  const proteinProgress = Math.min((safeProtein / targetProtein) * 100, 100);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {/* Calories Card */}
      <div className="bg-white rounded-2xl shadow-lg p-6 border-l-4 border-l-orange-400">
        <div className="flex items-center justify-between mb-4">
          <div className="bg-orange-100 p-3 rounded-xl">
            <svg className="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 1.343-4 4.657-4a8 8 0 01.707 1.343M6.343 6.343A8 8 0 1017.657 17.657M6.343 6.343L17.657 17.657" />
            </svg>
          </div>
          <div className="text-right">
            <div className="text-sm font-medium text-gray-500">CALORIES</div>
          </div>
        </div>
        <div className="mb-2">
          <div className="text-3xl font-bold text-gray-800">{safeCalories.toLocaleString()}</div>
          <div className="text-sm text-gray-500">of {targetCals.toLocaleString()} target</div>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-orange-500 h-2 rounded-full transition-all duration-500" 
            style={{ width: `${isNaN(calorieProgress) ? 0 : calorieProgress}%` }}
          ></div>
        </div>
        <div className="text-xs text-gray-500 mt-2">{isNaN(calorieProgress) ? 0 : Math.round(calorieProgress)}% complete</div>
      </div>

      {/* Protein Card */}
      <div className="bg-white rounded-2xl shadow-lg p-6 border-l-4 border-l-blue-400">
        <div className="flex items-center justify-between mb-4">
          <div className="bg-blue-100 p-3 rounded-xl">
            <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
          </div>
          <div className="text-right">
            <div className="text-sm font-medium text-gray-500">PROTEIN</div>
          </div>
        </div>
        <div className="mb-2">
          <div className="text-3xl font-bold text-gray-800">{safeProtein}g</div>
          <div className="text-sm text-gray-500">of {targetProtein}g target</div>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-blue-500 h-2 rounded-full transition-all duration-500" 
            style={{ width: `${isNaN(proteinProgress) ? 0 : proteinProgress}%` }}
          ></div>
        </div>
        <div className="text-xs text-gray-500 mt-2">{isNaN(proteinProgress) ? 0 : Math.round(proteinProgress)}% complete</div>
      </div>

      {/* Daily Cost Card */}
      <div className="bg-white rounded-2xl shadow-lg p-6 border-l-4 border-l-green-400">
        <div className="flex items-center justify-between mb-4">
          <div className="bg-green-100 p-3 rounded-xl">
            <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
            </svg>
          </div>
          <div className="text-right">
            <div className="text-sm font-medium text-gray-500">DAILY COST</div>
          </div>
        </div>
        <div className="mb-2">
          <div className="text-3xl font-bold text-gray-800">₨{Math.round(safeCalories * 0.8).toLocaleString()}</div>
          <div className="text-sm text-gray-500">estimated total</div>
        </div>
        <div className="text-xs text-green-600 font-medium">💰 Budget tracking</div>
      </div>

      {/* Health Score Card */}
      <div className="bg-white rounded-2xl shadow-lg p-6 border-l-4 border-l-purple-400">
        <div className="flex items-center justify-between mb-4">
          <div className="bg-purple-100 p-3 rounded-xl">
            <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </div>
          <div className="text-right">
            <div className="text-sm font-medium text-gray-500">HEALTH SCORE</div>
          </div>
        </div>
        <div className="mb-2">
          <div className="text-3xl font-bold text-gray-800">
            {isNaN(calorieProgress) || isNaN(proteinProgress) ? 0 : Math.round((calorieProgress + proteinProgress) / 2)}%
          </div>
          <div className="text-sm text-gray-500">nutrition goals</div>
        </div>
        <div className={`text-xs font-medium ${
          (isNaN(calorieProgress) || isNaN(proteinProgress)) ? 'text-red-600' :
          Math.round((calorieProgress + proteinProgress) / 2) >= 80 ? 'text-green-600' :
          Math.round((calorieProgress + proteinProgress) / 2) >= 60 ? 'text-yellow-600' :
          'text-red-600'
        }`}>
          {(isNaN(calorieProgress) || isNaN(proteinProgress)) ? '💪 Keep going!' :
            Math.round((calorieProgress + proteinProgress) / 2) >= 80 ? '🎯 Excellent!' :
            Math.round((calorieProgress + proteinProgress) / 2) >= 60 ? '⚡ Good progress' :
            '💪 Keep going!'}
        </div>
      </div>
    </div>
  );
}
