export const KG_PER_LB = 0.45359237

function bmiCategory(bmi) {
  if (bmi < 18.5) return 'Underweight'
  if (bmi < 25) return 'Normal'
  if (bmi < 30) return 'Overweight'
  return 'Obese'
}

export function getAssessment(profile) {
  const { age, heightCm, weightKg, gender, activity } = profile
  if (![age, heightCm, weightKg].every(Number.isFinite) || age < 18 || age > 100 || heightCm < 100 || heightCm > 250 || weightKg < 30 || weightKg > 300) return null
  const bmi = weightKg / (heightCm / 100) ** 2
  const bmr = 10 * weightKg + 6.25 * heightCm - 5 * age + (gender === 'female' ? -161 : 5)
  const multiplier = { sedentary: 1.2, light: 1.375, moderate: 1.55, very: 1.725 }[activity]
  if (!multiplier) return null
  return { bmi, bmr, tdee: bmr * multiplier, category: bmiCategory(bmi) }
}

export function getNutrition(profile, goal) {
  const assessment = getAssessment(profile)
  if (!assessment || !Number.isFinite(goal.targetKg) || goal.targetKg < 30 || goal.targetKg > 300 || !Number.isFinite(goal.weeks) || goal.weeks < 4 || goal.weeks > 52) return null
  const weeklyChange = (goal.targetKg - profile.weightKg) / goal.weeks
  const rawCalories = assessment.tdee + weeklyChange * 7700 / 7
  const floor = profile.gender === 'female' ? 1200 : 1500
  const calories = Math.round(Math.max(floor, rawCalories))
  const protein = Math.round(Math.min(profile.weightKg * 1.6, calories * 0.5 / 4))
  const fat = Math.round(calories * 0.28 / 9)
  const carbs = Math.max(0, Math.round((calories - protein * 4 - fat * 9) / 4))
  return { calories, protein, fat, carbs, weeklyChange, limited: rawCalories < floor, floor, rawCalories }
}

export const defaultProfile = { gender: 'male', age: 28, heightCm: 178, weightKg: 78, bodyType: 'mesomorph', activity: 'moderate' }
export const defaultGoal = { type: 'athletic', targetKg: 82, weeks: 16, days: 4, equipment: 'dumbbells' }
