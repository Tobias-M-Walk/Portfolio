import type { FoodSearchItem, FoodNutrient } from "../usda_fdc";
//https://www.rapidtables.com/convert/energy/kj-to-cal.html 
//1 Cal = 4.184 kJ
// Extract energy (kcal) from a nutrient list; convert kJ to kcal when needed
export function extractEnergyKcalFromNutrients(
  nutrients?: FoodNutrient[]
): number | undefined {
  if (!nutrients || !nutrients.length) return undefined;
  
  const energy = nutrients.find((n) => n.nutrientId === 1008);
  if (energy && typeof energy.value === "number") {
    
    if (/kj/i.test(energy.unitName)) return Math.round(energy.value / 4.184);
    return Math.round(energy.value);
  }
  
  const byName = nutrients.find((n) => /energy/i.test(n.nutrientName));
  if (byName && typeof byName.value === "number") {
    if (/kj/i.test(byName.unitName)) return Math.round(byName.value / 4.184);
    return Math.round(byName.value);
  }
  
  const byUnit = nutrients.find((n) => /kcal/i.test(n.unitName));
  if (byUnit && typeof byUnit.value === "number")
    return Math.round(byUnit.value);
  return undefined;
}

// Ensure a FoodSearchItem has energyKcal populated when possible
export function enrichWithEnergy<T extends FoodSearchItem>(item: T): T {
  if (item.foodNutrients && typeof item.energyKcal !== "number") {
    const kcal = extractEnergyKcalFromNutrients(item.foodNutrients);
    if (typeof kcal === "number") {
      
      return { ...item, energyKcal: kcal } as T;
    }
  }
  return item;
}