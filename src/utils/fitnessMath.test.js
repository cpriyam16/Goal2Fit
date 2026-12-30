import { test } from 'node:test'
import assert from 'node:assert/strict'
import { defaultGoal, defaultProfile, getAssessment, getNutrition } from './fitnessMath.js'
import { alternatives, createRoutine, eligibleExercises, prescription } from './exerciseApi.js'
import { currentPlanWeek, migrateLegacyChecklist, mondayOfWeek, needsNewSchedule, todayInPlan, weekStart } from './planSchedule.js'

test('target weight edits keep the schedule but changes to workout structure require replacement', () => {
  assert.equal(needsNewSchedule(defaultGoal, { ...defaultGoal, targetKg: 79 }), false)
  for (const change of [{ type: 'lean' }, { weeks: 8 }, { days: 6 }, { equipment: 'gym' }]) {
    assert.equal(needsNewSchedule(defaultGoal, { ...defaultGoal, ...change }), true)
  }
})

test('today shortcut uses local dates and never labels a clamped week as current', () => {
  const today = (day) => todayInPlan('2026-12-28', 4, new Date(2026, 11, day, 23, 59))
  assert.equal(today(27), null)
  assert.deepEqual(today(28), { week: 0, weekday: 'Mon' })
  assert.deepEqual(today(55), { week: 3, weekday: 'Sun' })
  assert.equal(today(56), null)
})

test('assessment uses Mifflin–St Jeor and the selected activity multiplier', () => {
  const result = getAssessment(defaultProfile)
  assert.equal(result.bmr, 10 * 78 + 6.25 * 178 - 5 * 28 + 5)
  assert.equal(result.tdee, result.bmr * 1.55)
  assert.equal(result.category, 'Normal')
  assert.equal(getAssessment({ ...defaultProfile, age: 17 }), null)
  const categories = [[73.96, 'Underweight'], [74, 'Normal'], [100, 'Overweight'], [120, 'Obese']]
  for (const [weightKg, category] of categories) {
    assert.equal(getAssessment({ ...defaultProfile, heightCm: 200, weightKg }).category, category)
  }
})

test('four-week month planner spans the chosen duration and persists week identity', () => {
  const start = mondayOfWeek(new Date(2027, 0, 1))
  assert.equal(start, '2026-12-28')
  assert.equal(weekStart(start, 4).getDate(), 25)
  assert.equal(currentPlanWeek(start, 8, new Date(2027, 0, 25)), 4)
  assert.equal(currentPlanWeek(start, 8, new Date(2028, 0, 1)), 7)
  assert.deepEqual(migrateLegacyChecklist({ 'day-0': true }, '2026-12-28', new Date(2027, 0, 1)), { '0:day-0': true })
  assert.deepEqual(migrateLegacyChecklist({ 'day-0': true }, '2026-12-21', new Date(2027, 0, 1)), {})
  assert.equal(createRoutine([], { ...defaultGoal, days: 3 }, 7).length, 3)
})

test('cardio, strength and stretching are scheduled and have appropriate prescriptions', () => {
  const base = { equipment: 'body only', level: 'beginner', instructions: [], primaryMuscles: ['quadriceps'] }
  const entries = [{ ...base, id: 'cardio', category: 'cardio' }, { ...base, id: 'strength', category: 'strength' }, { ...base, id: 'stretch', category: 'stretching' }]
  const routine = createRoutine(entries, { ...defaultGoal, equipment: 'bodyweight', days: 3 })
  assert.deepEqual(routine[0].exercises.map((item) => item.category), ['cardio', 'strength', 'stretching'])
  assert.equal(prescription('athletic', entries[0]).kind, 'time')
  assert.equal(prescription('athletic', entries[2]).kind, 'time')
})

test('nutrition guards calories and keeps macros within the calorie budget', () => {
  const profile = { ...defaultProfile, weightKg: 300, activity: 'sedentary' }
  const result = getNutrition(profile, { ...defaultGoal, targetKg: 30, weeks: 4 })
  assert.equal(result.limited, true)
  assert.equal(result.calories, 1500)
  assert.ok(Math.abs(result.protein * 4 + result.carbs * 4 + result.fat * 9 - result.calories) <= 7)
  assert.ok(Math.abs(result.weeklyChange) > 1)
  assert.equal(getNutrition(profile, { ...defaultGoal, weeks: 0 }), null)
})

test('routines honor equipment, split length, and same-muscle swaps', () => {
  const entry = (id, muscle, equipment) => ({ id, name: id, primaryMuscles: [muscle], equipment, category: 'strength', level: 'beginner' })
  const data = [entry('a', 'quadriceps', 'body only'), entry('b', 'quadriceps', 'body only'), entry('c', 'chest', 'dumbbell'), entry('d', 'chest', 'barbell')]
  assert.deepEqual(eligibleExercises(data, 'bodyweight').map((x) => x.id), ['a', 'b'])
  assert.equal(createRoutine(data, { ...defaultGoal, days: 6 }).length, 6)
  assert.deepEqual(alternatives(data, data[0], 'bodyweight').map((x) => x.id), ['b'])
  assert.equal(eligibleExercises([{ ...data[0], name: 'Pullups' }], 'bodyweight').length, 0)
  for (const name of ['Chin-up', 'Parallel bars', 'Barbell lift', 'Resistance band row']) {
    assert.equal(eligibleExercises([{ ...data[0], name }], 'bodyweight').length, 0)
  }
})
