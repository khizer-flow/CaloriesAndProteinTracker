import { useState } from 'react';
import { api, todayLocalISO } from '../api';
import Pill from './Pill';

export default function FoodForm({ onAdded }) {
  const [date, setDate] = useState(todayLocalISO());
  const [name, setName] = useState('');
  const [amount, setAmount] = useState(200);
  const [unit, setUnit] = useState('g');
  const [isCustom, setIsCustom] = useState(false);
  const [customCalories, setCustomCalories] = useState('');
  const [customProtein, setCustomProtein] = useState('');
  const [customCost, setCustomCost] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const quick = [
    { label: 'Chicken 200g', name:'chicken breast', amount:200, unit:'g' },
    { label: 'Rice 1 cup', name:'cooked rice', amount:150, unit:'g' },
    { label: 'Egg x2', name:'egg', amount:2, unit:'unit' },
    { label: 'Milk 250ml', name:'milk', amount:250, unit:'ml' },
    { label: 'Paratha', name:'paratha', amount:1, unit:'unit' },
    { label: 'Potato 200g', name:'potato', amount:200, unit:'g' },
    { label: 'Whey scoop', name:'whey scoop', amount:1, unit:'unit' },
  ];

  async function addFood(e) {
    e.preventDefault();
    
    // Validation
    if (!name || name.trim() === '') {
      alert('Please enter a food name');
      return;
    }
    
    if (!amount || amount <= 0) {
      alert('Please enter a valid amount');
      return;
    }
    
    // Clear any previous messages
    setSuccessMessage('');
    
    try {
      const requestData = {
        date,
        name,
        amount: Number(amount),
        unit
      };
      
      // Add custom nutrition values if user chose custom entry
      if (isCustom) {
        if (!customCalories || !customProtein) {
          alert('Please enter both calories and protein for custom foods');
          return;
        }
        requestData.customCalories = Number(customCalories);
        requestData.customProtein = Number(customProtein);
        requestData.customCost = Number(customCost) || 0;
      }
      
      const { data } = await api.post('/foods', requestData);
      
      // Show success message based on food source
      if (data.isCustom || data.source === 'custom') {
        setSuccessMessage(`✅ Custom food "${name}" added successfully with your nutrition values!`);
      } else if (data.source === 'api') {
        setSuccessMessage(`✅ Food "${name}" added from Nutritionix API!`);
      } else {
        setSuccessMessage(`✅ Food "${name}" added from local Pakistan database!`);
      }
      
      // Clear form
      setName('');
      setAmount(200);
      setUnit('g');
      setIsCustom(false);
      setCustomCalories('');
      setCustomProtein('');
      setCustomCost('');
      
      // Hide success message after 5 seconds
      setTimeout(() => setSuccessMessage(''), 5000);
      
      onAdded?.(data);
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Failed to add food';
      alert(errorMessage);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-8">
      <div className="flex items-center mb-6">
        <div className="bg-emerald-100 p-3 rounded-xl mr-4">
          <svg className="w-6 h-6 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
        </div>
        <h2 className="text-2xl font-bold text-gray-800">Add Food</h2>
      </div>

      {/* Success Message */}
      {successMessage && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-xl mb-6">
          {successMessage}
        </div>
      )}

      <form onSubmit={addFood} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">Date</label>
            <input 
              type="date" 
              value={date} 
              onChange={e=>setDate(e.target.value)}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all duration-200" 
            />
          </div>
          
          <div className="space-y-2 md:col-span-1 lg:col-span-2">
            <label className="block text-sm font-medium text-gray-700">Food Name</label>
            <input 
              placeholder="e.g., chicken breast" 
              value={name}
              onChange={e=>setName(e.target.value)} 
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all duration-200" 
            />
          </div>
          
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">Amount</label>
            <input 
              type="number" 
              min="1" 
              value={amount}
              onChange={e=>setAmount(e.target.value)} 
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all duration-200" 
            />
          </div>
          
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">Unit</label>
            <select 
              value={unit} 
              onChange={e=>setUnit(e.target.value)}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all duration-200">
              <option value="g">grams (g)</option>
              <option value="ml">milliliters (ml)</option>
              <option value="unit">units</option>
            </select>
          </div>
        </div>

        {/* Custom Entry Toggle */}
        <div className="flex items-center space-x-3">
          <button
            type="button"
            onClick={() => setIsCustom(!isCustom)}
            className={`px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
              isCustom 
                ? 'bg-purple-100 text-purple-700 border border-purple-200' 
                : 'bg-gray-100 text-gray-600 border border-gray-200 hover:bg-gray-200'
            }`}
          >
            {isCustom ? 'Using Custom Values' : 'Enter Custom Nutrition'}
          </button>
          {!isCustom && (
            <span className="text-sm text-gray-500">
              💡 Auto-calculate from database
            </span>
          )}
        </div>

        {/* Custom Nutrition Fields */}
        {isCustom && (
          <div className="bg-purple-50 rounded-lg p-3">
            <h3 className="text-sm font-medium text-purple-700 mb-3">Custom Nutrition Values</h3>
            
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-purple-700 mb-1">Calories *</label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={customCalories}
                  onChange={e=>setCustomCalories(e.target.value)}
                  placeholder="250"
                  className="w-full px-2 py-2 border border-purple-200 rounded text-sm focus:ring-1 focus:ring-purple-500 focus:border-transparent"
                />
              </div>
              
              <div>
                <label className="block text-xs font-medium text-purple-700 mb-1">Protein (g) *</label>
                <input
                  type="number"
                  min="0"
                  step="0.1"
                  value={customProtein}
                  onChange={e=>setCustomProtein(e.target.value)}
                  placeholder="25"
                  className="w-full px-2 py-2 border border-purple-200 rounded text-sm focus:ring-1 focus:ring-purple-500 focus:border-transparent"
                />
              </div>
              
              <div>
                <label className="block text-xs font-medium text-purple-700 mb-1">Cost (PKR)</label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={customCost}
                  onChange={e=>setCustomCost(e.target.value)}
                  placeholder="50"
                  className="w-full px-2 py-2 border border-purple-200 rounded text-sm focus:ring-1 focus:ring-purple-500 focus:border-transparent"
                />
              </div>
            </div>
            
            <div className="text-xs text-purple-600 mt-2">
              Will be marked as custom food in your log
            </div>
          </div>
        )}
        
        <button
          type="submit"
          className="bg-emerald-500 hover:bg-emerald-600 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200"
        >
          {isCustom ? 'Add Custom Food' : 'Add Food'}
        </button>
      </form>

      <div className="mt-8">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Quick Add</h3>
        <div className="flex flex-wrap gap-3">
          {quick.map((q,i)=>(
            <Pill key={i} onClick={()=>{ setName(q.name); setAmount(q.amount); setUnit(q.unit); }}>
              {q.label}
            </Pill>
          ))}
        </div>
      </div>
    </div>
  );
}
