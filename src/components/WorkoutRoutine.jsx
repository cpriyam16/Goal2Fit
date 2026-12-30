import { useEffect, useMemo, useState } from 'react'
import { ArrowLeftRight, Check, ChevronDown, Dumbbell, Play, RotateCw } from 'lucide-react'
import { alternatives, createRoutine, fetchExercises, prescription } from '../utils/exerciseApi'
import { todayInPlan, weekLabel } from '../utils/planSchedule'
import ExerciseModal from './ExerciseModal'

const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

function ExerciseImage({ exercise }) {
  const [failed, setFailed] = useState(false)
  return <div className="exercise-art">{failed ? <span className="image-fallback">Image unavailable</span> : <img src={exercise.image} alt={`${exercise.name} exercise illustration`} loading="lazy" onError={() => setFailed(true)} />}</div>
}

function ExerciseList({ day, dayKey, exercises, goal, swaps, setSwaps, startTimer, setModal }) {
  const changeExercise = (exercise, index) => {
    const options = alternatives(exercises, exercise, goal.equipment).filter((item) => !day.exercises.some((original, i) => i !== index && (swaps[`${dayKey}-${i}`] || original.id) === item.id))
    if (options.length) setSwaps((previous) => ({ ...previous, [`${dayKey}-${index}`]: options[0].id }))
  }
  return <div className="exercise-list">{day.exercises.map((original, index) => {
    const exercise = exercises.find((item) => item.id === swaps[`${dayKey}-${index}`]) || original
    const rules = prescription(goal.type, exercise)
    const hasAlternative = alternatives(exercises, exercise, goal.equipment).some((item) => !day.exercises.some((other, i) => i !== index && (swaps[`${dayKey}-${i}`] || other.id) === item.id))
    return <article className="exercise-card" key={`${dayKey}-${index}`}>
      <ExerciseImage key={exercise.id} exercise={exercise} />
      <div className="exercise-info"><span className="exercise-muscle">{exercise.category} · {exercise.primaryMuscles[0]}</span><h4>{exercise.name}</h4><div className="exercise-meta"><span><strong>{rules.sets}</strong> sets</span><i /><span><strong>{rules.reps}</strong>{rules.kind === 'time' ? '' : ' reps'}</span><i /><button onClick={() => startTimer(rules.rest)}><Play size={11} fill="currentColor" /> {rules.rest}s rest</button></div><p className="image-credit">Image: {exercise.imageAuthor} / <a href={exercise.image} target="_blank" rel="noreferrer">wger</a> · <a href={exercise.imageLicenseUrl} target="_blank" rel="noreferrer">{exercise.imageLicense}</a> · unmodified</p></div>
      <div className="exercise-actions"><button title="Swap exercise" aria-label={`Swap ${exercise.name}`} disabled={!hasAlternative} onClick={() => changeExercise(exercise, index)}><ArrowLeftRight size={16} /></button><button className="details-button" onClick={() => setModal(exercise)}>Details <ChevronDown size={14} /></button></div>
    </article>
  })}</div>
}

export default function WorkoutRoutine({ goal, completed, setCompleted, swaps, setSwaps, startTimer, selectedWeek, setSelectedWeek, planStart }) {
  const [exercises, setExercises] = useState([])
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const loading = !error && !exercises.length
  useEffect(() => {
    const controller = new AbortController()
    fetchExercises(controller.signal).then((items) => {
      if (!controller.signal.aborted) setExercises(items)
    }).catch((reason) => {
      if (!controller.signal.aborted) setError(reason.name === 'TimeoutError' ? 'Request timed out. Check your connection.' : reason.message)
    })
    return () => controller.abort()
  }, [attempt])
  const retry = () => { setError(''); setAttempt((value) => value + 1) }
  const today = todayInPlan(planStart, goal.weeks)
  const [selectedDay, setSelectedDay] = useState('Mon')
  const [modal, setModal] = useState(null)
  const routine = useMemo(() => createRoutine(exercises, goal, selectedWeek), [exercises, goal, selectedWeek])
  const day = routine.find((item) => item.weekday === selectedDay)
  const dayKey = day && `${selectedWeek}:${day.id}`
  const month = Math.floor(selectedWeek / 4)
  return <section className="workout-section">
    <div className="workout-heading"><div><span className="eyebrow"><span className="dot" /> TRAINING CALENDAR</span><h2>Weekly workouts<span className="accent">.</span></h2></div><span className="outline-pill"><Dumbbell size={14} /> {goal.days}-DAY SPLIT</span></div>
    <div className="planner-controls">
      <label>TRAINING MONTH<select value={month} onChange={(event) => setSelectedWeek(Number(event.target.value) * 4)}>{Array.from({ length: goal.weeks / 4 }, (_, i) => <option value={i} key={i}>Month {i + 1}</option>)}</select></label>
      <fieldset className="planner-weeks" aria-label="Select week within month">{[0, 1, 2, 3].map((i) => <button key={i} className={selectedWeek % 4 === i ? 'active' : ''} aria-pressed={selectedWeek % 4 === i} onClick={() => setSelectedWeek(month * 4 + i)}>Week {i + 1}</button>)}</fieldset>
      <span className="planner-date">{weekLabel(planStart, selectedWeek)}</span>
      {today && <button className="today-button" onClick={() => { setSelectedWeek(today.week); setSelectedDay(today.weekday) }}>Today</button>}
    </div>
    {loading && <div className="skeleton-grid" aria-label="Loading exercises"><div /><div /><div /></div>}
    {!loading && error && <div className="panel notice"><p>Couldn't load the exercise library: {error}</p><button className="secondary-button" onClick={retry}><RotateCw size={15} /> Try again</button></div>}
    {!loading && !error && <>
      <fieldset className="day-tabs" aria-label="Workout day">{weekdays.map((weekday) => {
        const scheduled = routine.find((item) => item.weekday === weekday)
        const key = scheduled && `${selectedWeek}:${scheduled.id}`
        const isToday = today?.week === selectedWeek && today.weekday === weekday
        return <button aria-current={isToday ? 'date' : undefined} aria-pressed={selectedDay === weekday} key={weekday} className={selectedDay === weekday ? 'active' : ''} onClick={() => setSelectedDay(weekday)}><span>{weekday}</span><strong>{scheduled?.name || 'Rest'}</strong>{key && completed[key] && <><Check size={15} /><span className="sr-only">Completed</span></>}</button>
      })}</fieldset>
      {!day ? <div className="rest-day panel"><h3>Rest & recover</h3><p>Take a recovery day. Gentle movement is optional.</p></div> : <>
        <div className="day-heading"><div><span className="eyebrow muted">MONTH {month + 1} / WEEK {selectedWeek % 4 + 1} / {day.weekday.toUpperCase()}</span><h3>{day.name} workout</h3><p>{day.exercises.length} movements · cardio, strength & stretching</p></div><button className={`complete-button ${completed[dayKey] ? 'done' : ''}`} onClick={() => setCompleted((prev) => ({ ...prev, [dayKey]: !prev[dayKey] }))}><Check size={16} /> {completed[dayKey] ? 'Completed' : 'Mark complete'}</button></div>
        {day.exercises.length === 0 && <p className="warning">No matching exercises are available for this equipment. Try another equipment option.</p>}
        {goal.equipment === 'bodyweight' && (day.name === 'Pull' || day.name === 'Upper' || day.name === 'Full body') && <p className="planner-note">Bodyweight pulling options are limited without a bar. Consider adding equipment for balanced back training.</p>}
        <ExerciseList day={day} dayKey={dayKey} exercises={exercises} goal={goal} swaps={swaps} setSwaps={setSwaps} startTimer={startTimer} setModal={setModal} />
      </>}
      <p className="microcopy">Start comfortably and progress gradually. Images may be unavailable if their host is offline. Review instructions and use appropriate form.</p>
    </>}
    {modal && <ExerciseModal exercise={modal} onClose={() => setModal(null)} />}
  </section>
}
