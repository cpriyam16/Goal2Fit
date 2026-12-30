const DATA_URL = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/dist/exercises.json'

// Exercise images are individually credited and licensed by wger contributors.
const imageBase = 'https://wger.de/media/exercise-images/'
const images = {
  Pushups: ['1551/a6a9e561-3965-45c6-9f2b-ee671e1a3a45.png', 'Settebello'],
  'Push-Ups_-_Close_Triceps_Position': ['1086/b2ee8d9b-0480-4992-8494-c223b37c2696.jpg', 'philip'],
  Bodyweight_Squat: ['1963/db285682-1ab3-4be0-ae00-5117ecce1ee6.png', 'Author not listed'],
  Bodyweight_Walking_Lunge: ['984/5c7ffe68-e7b2-47f3-a22a-f9cc28640432.png', 'Franpol'],
  Butt_Lift_Bridge: ['265/7528acb4-b2cc-4b75-b6ae-d514cbd4f78b.png', 'Author not listed'],
  Plank: ['458/b7bd9c28-9f1d-4647-bd17-ab6a3adf5770.png', 'utkb'],
  Crunches: ['91/Crunches-1.png', 'Author not listed', 3],
  Dumbbell_Bench_Press: ['97/Dumbbell-bench-press-1.png', 'Everkinetic', 3],
  'One-Arm_Dumbbell_Row': ['81/a751a438-ae2d-4751-8d61-cef0e9292174.png', 'Franpol'],
  Dumbbell_Shoulder_Press: ['123/dumbbell-shoulder-press-large-1.png', 'Everkinetic', 3],
  Hammer_Curls: ['86/Bicep-hammer-curl-1.png', 'Everkinetic', 3],
  Dumbbell_Rear_Lunge: ['1651/04ab2679-a04d-4d05-9c85-0d36e898328c.webp', 'AlucardEvil40'],
  Barbell_Full_Squat: ['1801/60043328-1cfb-4289-9865-aaf64d5aaa28.jpg', 'Workout Guru'],
  Barbell_Deadlift: ['184/1709c405-620a-4d07-9658-fade2b66a2df.jpeg', 'philip'],
  'Barbell_Bench_Press_-_Medium_Grip': ['192/Bench-press-1.png', 'Everkinetic', 3],
  Barbell_Curl: ['74/Bicep-curls-1.png', 'Everkinetic', 3],
  Barbell_Shoulder_Press: ['119/seated-barbell-shoulder-press-large-1.png', 'Everkinetic', 3],
  Bent_Over_Barbell_Row: ['109/Barbell-rear-delt-row-1.png', 'Everkinetic', 3],
  High_Knees: ['983/16245344-9957-4a24-8d61-f9939ed5f964.png', 'Author not listed'],
  Jumping_Jacks: ['320/6c9124b6-3551-47a8-9c22-20141c8b9c53.png', 'Author not listed'],
  One_Knee_To_Chest: ['1452/85a6b9de-4eec-445b-8ebb-f1950b076aba.png', 'Davidgj32'],
  Kneeling_Hip_Flexor: ['1867/767631e5-10d2-46b8-b03f-cc298f96963b.png', 'Davidgj32'],
  Seated_Calf_Stretch: ['1274/bcffdf52-3c36-4b0c-b787-fb84f20bf82d.png', 'erikocobra'],
}

let library

export async function fetchExercises(signal = new AbortController().signal) {
  if (library) return library
  const response = await fetch(DATA_URL, { signal: AbortSignal.any([signal, AbortSignal.timeout(15000)]) })
  if (!response.ok) throw new Error(`Exercise library unavailable (${response.status}).`)
  const data = await response.json()
  if (!Array.isArray(data)) throw new Error('The exercise library returned an unexpected format.')
  const items = data.filter((item) => item && Object.hasOwn(images, item.id) && typeof item.name === 'string'
    && Array.isArray(item.primaryMuscles) && item.primaryMuscles.length && item.primaryMuscles.every((muscle) => typeof muscle === 'string')
    && Array.isArray(item.instructions) && item.instructions.length && item.instructions.every((text) => typeof text === 'string')).map((item) => {
    const [path, author, version = 4] = images[item.id]
    return { ...item, image: `${imageBase}${path}`, imageAuthor: author, imageLicense: `CC BY-SA ${version}.0`, imageLicenseUrl: `https://creativecommons.org/licenses/by-sa/${version}.0/` }
  })
  if (!items.length) throw new Error('No illustrated exercises were found in the library.')
  items.push({
    id: 'g2f-bird-dog', name: 'Bird Dog', category: 'strength', equipment: 'body only', level: 'beginner', primaryMuscles: ['lower back'],
    instructions: ['Start on your hands and knees with your spine in a neutral position.', 'Extend one arm forward and the opposite leg behind you without rotating your hips.', 'Pause briefly, return with control, and repeat on the other side.'],
    image: `${imageBase}1572/3d14e761-a73d-49da-8804-f3016a7573ff.png`, imageAuthor: 'Settebello', imageLicense: 'CC BY-SA 4.0', imageLicenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
  })
  library = items
  return library
}

const equipmentAllowed = {
  bodyweight: ['body only'],
  dumbbells: ['body only', 'dumbbell'],
  gym: ['body only', 'dumbbell', 'barbell', 'cable', 'machine', 'e-z curl bar', 'kettlebells', 'medicine ball', 'exercise ball'],
}

const groups = {
  Push: ['chest', 'shoulders', 'triceps'],
  Pull: ['lats', 'middle back', 'biceps'],
  Legs: ['quadriceps', 'hamstrings', 'glutes', 'calves'],
  Upper: ['chest', 'lats', 'middle back', 'shoulders', 'biceps'],
  Lower: ['quadriceps', 'hamstrings', 'glutes', 'abdominals'],
  'Full body': ['quadriceps', 'chest', 'middle back', 'abdominals'],
}
const splits = {
  3: ['Full body', 'Full body', 'Full body'],
  4: ['Upper', 'Lower', 'Upper', 'Lower'],
  5: ['Push', 'Pull', 'Legs', 'Upper', 'Lower'],
  6: ['Push', 'Pull', 'Legs', 'Push', 'Pull', 'Legs'],
}
const weekdays = { 3: ['Mon', 'Wed', 'Fri'], 4: ['Mon', 'Tue', 'Thu', 'Fri'], 5: ['Mon', 'Tue', 'Wed', 'Fri', 'Sat'], 6: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] }

export function eligibleExercises(exercises, equipment) {
  const allowed = equipmentAllowed[equipment] || []
  const extraEquipment = [
    /\b(pull[\s-]?ups?|chin[\s-]?ups?|dip bars?|parallel bars?)\b/i,
    /\b(cable|barbell|kettlebell|medicine ball|exercise ball|resistance band|machine)\b/i,
  ]
  const bodyweightExtras = /\b(bench|chair|box|step|wall|rack)\b/i
  return exercises.filter((exercise) => {
    if (!allowed.includes(exercise.equipment) || exercise.level === 'expert') return false
    if (equipment === 'gym') return true
    if (images[exercise.id]) return true
    const text = `${exercise.name} ${(exercise.instructions || []).join(' ')}`
    return !extraEquipment.some((pattern) => pattern.test(text)) && (equipment !== 'bodyweight' || !bodyweightExtras.test(text))
  })
}

export function createRoutine(exercises, goal, week = 0) {
  const available = eligibleExercises(exercises, goal.equipment)
  const preferredMechanic = goal.type === 'bulk' || goal.type === 'athletic' ? 'compound' : 'isolation'
  const pool = available.filter((exercise) => exercise.category === 'strength').sort((a, b) => Number(b.mechanic === preferredMechanic) - Number(a.mechanic === preferredMechanic))
  const days = splits[goal.days] || splits[4]
  return days.map((name, dayIndex) => {
    const selected = []
    const cardio = available.filter((exercise) => exercise.category === 'cardio')
    if (cardio.length) selected.push(cardio[(week + dayIndex) % cardio.length])
    const muscles = goal.equipment === 'bodyweight' && ['Pull', 'Upper', 'Full body'].includes(name) ? [...groups[name], 'lower back'] : groups[name]
    muscles.forEach((muscle, muscleIndex) => {
      const options = pool.filter((exercise) => exercise.primaryMuscles.includes(muscle) && !selected.some((item) => item.id === exercise.id))
      if (options.length) selected.push(options[(week + dayIndex * 3 + muscleIndex) % options.length])
    })
    const stretches = available.filter((exercise) => exercise.category === 'stretching')
    if (stretches.length) selected.push(stretches[(week + dayIndex) % stretches.length])
    return { id: `day-${dayIndex}`, name, weekday: weekdays[days.length][dayIndex], exercises: selected }
  })
}

export function alternatives(exercises, selected, equipment) {
  const muscle = selected.primaryMuscles[0]
  return eligibleExercises(exercises, equipment).filter((exercise) => exercise.id !== selected.id && exercise.category === selected.category && (selected.category === 'cardio' || exercise.primaryMuscles.includes(muscle)))
}

export function prescription(goalType, exercise) {
  if (exercise?.category === 'cardio') return { sets: 2, reps: '30–45 sec', rest: 30, kind: 'time' }
  if (exercise?.category === 'stretching') return { sets: 2, reps: '20–30 sec / side', rest: 15, kind: 'time' }
  if (exercise?.id === 'Plank') return { sets: 3, reps: '20–45 sec', rest: 60, kind: 'time' }
  if (goalType === 'bulk') return { sets: 4, reps: '6–8', rest: 90 }
  if (goalType === 'fatloss') return { sets: 3, reps: '12–15', rest: 45 }
  if (goalType === 'lean') return { sets: 3, reps: '12–15', rest: 60 }
  return { sets: 3, reps: '8–12', rest: 75 }
}
