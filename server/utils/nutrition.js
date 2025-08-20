const axios = require('axios');

// Local nutrition/price DB (Pakistan-friendly defaults)
// All calories/protein are per "perX" unit.
const DB = {
  chicken:      { per: '100g', calories: 165, protein: 31, pricePerKg: 540 }, // broiler ~PKR/kg
  rice_cooked:  { per: '100g', calories: 130, protein: 2.7, pricePerKg: 243 },
  egg:          { per: 'unit', calories: 70,  protein: 6,  pricePerUnit: 21 },
  potato:       { per: '100g', calories: 87,  protein: 2,  pricePerKg: 150 },
  milk:         { per: '100ml',calories: 50,  protein: 3.2,pricePerL: 260 },  // 250 ml ~ PKR 65
  paratha:      { per: 'unit', calories: 300, protein: 5,  pricePerUnit: 50 },
  chai:         { per: 'unit', calories: 100, protein: 2,  pricePerUnit: 30 },
  whey_scoop:   { per: 'unit', calories: 130, protein: 24, pricePerUnit: 0 },
};

// Simple alias map
const ALIASES = [
  { keys: ['chicken','chicken breast','chicken broiler'], id: 'chicken' },
  { keys: ['rice','cooked rice','boiled rice'], id: 'rice_cooked' },
  { keys: ['egg','eggs'], id: 'egg' },
  { keys: ['potato','aloo','boiled potato','potatoes'], id: 'potato' },
  { keys: ['milk','doodh'], id: 'milk' },
  { keys: ['paratha','pratha'], id: 'paratha' },
  { keys: ['chai','tea'], id: 'chai' },
  { keys: ['whey','whey scoop','protein'], id: 'whey_scoop' },
];

function findLocalId(name) {
  const n = (name || '').toLowerCase().trim();
  for (const a of ALIASES) {
    if (a.keys.some(k => n.includes(k))) return a.id;
  }
  return null;
}

function computeFromLocal(id, amount, unit) {
  const item = DB[id];
  if (!item) return null;

  let calories = 0, protein = 0, cost = 0;

  if (item.per === '100g' && unit === 'g') {
    calories = item.calories * (amount/100);
    protein  = item.protein  * (amount/100);
    if (item.pricePerKg) cost = item.pricePerKg * (amount/1000);
  } else if (item.per === '100ml' && unit === 'ml') {
    calories = item.calories * (amount/100);
    protein  = item.protein  * (amount/100);
    if (item.pricePerL) cost = item.pricePerL * (amount/1000);
  } else if (item.per === 'unit' && unit === 'unit') {
    calories = item.calories * amount;
    protein  = item.protein  * amount;
    if (item.pricePerUnit) cost = item.pricePerUnit * amount;
  } else {
    // Simple fallback: treat 'g' with per 100g if available
    if (unit === 'g' && item.per === '100g') {
      calories = item.calories * (amount/100);
      protein  = item.protein  * (amount/100);
      if (item.pricePerKg) cost = item.pricePerKg * (amount/1000);
    } else {
      return null; // unsupported combo
    }
  }

  return {
    calories: Math.round(calories),
    protein:  Math.round(protein),
    cost:     Math.round(cost),
    source:   'local',
  };
}

async function computeFromNutritionix(name, amount, unit) {
  const APP_ID = process.env.NUTRITIONIX_APP_ID;
  const APP_KEY = process.env.NUTRITIONIX_APP_KEY;
  if (!APP_ID || !APP_KEY) return null;

  try {
    // Use natural language endpoint
    const query = `${amount}${unit === 'unit' ? '' : unit} ${name}`;
    const { data } = await axios.post(
      'https://trackapi.nutritionix.com/v2/natural/nutrients',
      { query },
      { headers: { 'x-app-id': APP_ID, 'x-app-key': APP_KEY, 'Content-Type':'application/json' } }
    );

    const foods = data?.foods || [];
    const f = foods[0];
    if (!f) return null;

    return {
      calories: Math.round(f.nf_calories || 0),
      protein:  Math.round(f.nf_protein  || 0),
      cost:     0, // price not provided by Nutritionix (you can mix with local PKR map if desired)
      source:   'api',
    };
  } catch (e) {
    return null;
  }
}

async function computeNutrition({ name, amount, unit }) {
  // 1) Try API if keys present
  const api = await computeFromNutritionix(name, amount, unit);
  if (api) return api;

  // 2) Try local
  const id = findLocalId(name);
  if (!id) return null;
  return computeFromLocal(id, amount, unit);
}

module.exports = { computeNutrition, findLocalId, DB };
