import { useEffect, useMemo, useState } from 'react'
import { Activity, ArrowUpRight, Check, ChevronRight, CircleHelp, Flame, Pause, Pencil, Play, RotateCcw, Sparkles, Target, Timer, TrendingUp, Zap } from 'lucide-react'
import ProfileForm from './components/ProfileForm'
import GoalPlanner from './components/GoalPlanner'
import BodyVisualizer from './components/BodyVisualizer'
import WorkoutRoutine from './components/WorkoutRoutine'
import Modal from './components/Modal'
import { defaultGoal, defaultProfile, getAssessment, getNutrition, KG_PER_LB } from './utils/fitnessMath'
import { currentPlanWeek, migrateLegacyChecklist, mondayOfWeek, needsNewSchedule } from './utils/planSchedule'

const STORAGE_KEY = 'g2f-plan-v1'
function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const data = raw ? JSON.parse(raw) : {}
    if (!data || typeof data !== 'object' || Array.isArray(data)
      || (data.planStart != null && (typeof data.planStart !== 'string' || mondayOfWeek(new Date(`${data.planStart}T12:00:00`)) !== data.planStart))
      || (data.profile && !validFields(data.profile, defaultProfile))
      || (data.goal && !validFields(data.goal, defaultGoal))
      || (data.goal?.days != null && ![3, 4, 5, 6].includes(data.goal.days))
      || (data.goal?.equipment != null && !['bodyweight', 'dumbbells', 'gym'].includes(data.goal.equipment))
      || (data.goal?.type != null && !Object.hasOwn(labels, data.goal.type))
      || (data.units && (!['kg', 'lbs'].includes(data.units.weight) || !['cm', 'ft'].includes(data.units.height)))
      || (data.profile?.gender != null && !['male', 'female'].includes(data.profile.gender))
      || (data.profile?.activity != null && !['sedentary', 'light', 'moderate', 'very'].includes(data.profile.activity))
      || (data.profile?.bodyType != null && !['ectomorph', 'mesomorph', 'endomorph'].includes(data.profile.bodyType))) return { storageError: true }
    return data
  } catch {
    return { storageError: true }
  }
}

function validFields(record, defaults) {
  return typeof record === 'object' && !Array.isArray(record) && Object.entries(defaults).every(([key, value]) =>
    !Object.hasOwn(record, key) || (typeof value === 'number' ? Number.isFinite(record[key]) : typeof record[key] === 'string'))
}
const labels = { lean: 'Lean & toned', athletic: 'Athletic muscle gain', fatloss: 'Fat loss & conditioning', bulk: 'Strength & bulk' }

function AssessmentPanel({ profile, assessment, goal, nutrition, step, units }) {
  const targetBmi = goal.targetKg / (profile.heightCm / 100) ** 2
  const targetType = goal.type === 'lean' || goal.type === 'fatloss' ? 'ectomorph' : 'mesomorph'
  const formatWeight = (kg) => `${(units.weight === 'lbs' ? kg / KG_PER_LB : kg).toFixed(1)} ${units.weight.toUpperCase()}`
  return <aside id="assessment" tabIndex={-1} className="assessment panel">
    <div className="aside-top"><div><span className="eyebrow"><span className="dot" /> YOUR BODY ASSESSMENT</span><h3>{step === 'profile' ? 'Your starting point' : 'See the bigger picture'}</h3></div><Activity size={18} /></div>
    <div className={`visualizer ${step !== 'profile' ? 'comparison' : ''}`}>
      <div className="visualizer-grid" />
      {step === 'profile' ? <><div className="visualizer-label">CURRENT PROFILE <span>01</span></div><BodyVisualizer gender={profile.gender} bmi={assessment?.bmi || 24} bodyType={profile.bodyType} /><div className="visualizer-bottom"><span>{profile.bodyType.toUpperCase()} · BMI {assessment?.bmi.toFixed(1) || '—'}</span><span>✳</span></div></> : <div className="body-comparison"><div><BodyVisualizer gender={profile.gender} bmi={assessment?.bmi || 24} bodyType={profile.bodyType} /><span>CURRENT · {formatWeight(profile.weightKg)}</span></div><ChevronRight size={17} /><div><BodyVisualizer gender={profile.gender} bmi={Number.isFinite(targetBmi) ? targetBmi : 24} bodyType={targetType} target /><span>TARGET · {formatWeight(goal.targetKg)}</span></div></div>}
    </div>
    <p className="visualizer-note">Illustrative only. Body shape and results vary.</p>
    <div className="metrics-title"><span>YOUR METRICS</span><span>LIVE <i className="dot" /></span></div>
    <div className="metric-row"><div className="metric-icon"><Activity size={17} /></div><div><span>Body mass index</span><strong>{assessment ? assessment.bmi.toFixed(1) : '—'} <small>BMI</small></strong></div><em>{assessment?.category || '—'}</em></div>
    <div className="metric-row"><div className="metric-icon"><Flame size={17} /></div><div><span>Basal metabolic rate</span><strong>{assessment ? Math.round(assessment.bmr).toLocaleString() : '—'} <small>kcal/day</small></strong></div></div>
    <div className="metric-row"><div className="metric-icon"><Zap size={17} /></div><div><span>Daily energy expenditure</span><strong>{assessment ? Math.round(assessment.tdee).toLocaleString() : '—'} <small>kcal/day</small></strong></div></div>
    <details className="metric-help"><summary><CircleHelp size={15} /> What do these numbers mean?</summary>
      <p><b>BMI</b> compares weight to height. It cannot distinguish muscle from fat.</p>
      <p><b>BMR</b> estimates the energy your body uses at rest. <b>TDEE</b> includes your daily activity and estimates maintenance calories.</p>
    </details>
    {step !== 'profile' && nutrition && <div className="nutrition"><div className="metrics-title"><span>DAILY TARGETS</span><span>ESTIMATED</span></div><div className="calorie-target"><div><span>Recommended calories</span><strong>{nutrition.calories.toLocaleString()} <small>kcal / day</small></strong></div><Flame size={21} /></div><div className="macro-row">{[['Protein', nutrition.protein], ['Carbs', nutrition.carbs], ['Fats', nutrition.fat]].map(([name, value]) => <div key={name}><span>{name}</span><strong>{value}<small>g</small></strong></div>)}</div></div>}
    <div className="aside-foot"><Sparkles size={16} /><span>Numbers are a starting point, not the whole story.</span></div>
  </aside>
}

function TimerCard({ remaining, running, setRunning, resetTimer }) {
  return <div className={`timer-card${running ? ' running' : ''}`}>
    <div className="timer-icon"><Timer size={20} /></div>
    <div><output>{remaining ? 'REST TIMER' : 'REST COMPLETE'}</output><strong role="timer">{String(Math.floor(remaining / 60)).padStart(2, '0')}:{String(remaining % 60).padStart(2, '0')}</strong></div>
    <div className="timer-controls"><button aria-label={running ? 'Pause timer' : 'Start timer'} onClick={() => setRunning(!running)}>{running ? <Pause size={15} /> : <Play size={15} />}</button><button aria-label="Reset timer" onClick={resetTimer}><RotateCcw size={15} /></button></div>
  </div>
}

function Header({ step, hasPlan, editPlan, returnToPlan, storageError, editing }) {
  const saveStatus = editing ? 'UNSAVED DRAFT' : 'SAVED ON THIS DEVICE'
  return <header className="topbar">
    <button type="button" className="brand" onClick={returnToPlan} aria-label="G2F — Goal to Fit">
      <img src="/g2f.svg" width="46" height="46" alt="" />
      <span>G<span>2</span>F<small>GOAL TO FIT</small></span>
    </button>
    <nav className="top-nav" aria-label="Main">
      <button className={step !== 'dashboard' ? 'nav-active' : ''} onClick={editPlan}>My profile</button>
      <button className={step === 'dashboard' ? 'nav-active' : ''} disabled={!hasPlan} onClick={returnToPlan}>My plan</button>
    </nav>
    <div className="top-right"><span className="status-dot" /> {storageError ? 'STORAGE UNAVAILABLE' : saveStatus}</div>
  </header>
}

function SetupNavigation({ step, editing, hasPlan, assessment, editPlan, showGoal, returnToPlan }) {
  const isProfile = step === 'profile'
  return <>
    <div className="intro"><div>
      <div className="breadcrumb">GOAL TO FIT <ChevronRight size={13} /> <span>{editing ? 'EDIT PLAN' : 'GETTING STARTED'}</span></div>
      <h1>{isProfile ? <>Your fitness <span>profile.</span></> : <>Set your <span>goal.</span></>}</h1>
      <p>{isProfile ? 'Enter your measurements to see your live estimates.' : 'Choose a pace, training schedule and equipment that fit your routine.'}</p>
    </div><a className="intro-tag" href="#assessment"><Activity size={15} /> {isProfile ? 'VIEW METRICS' : 'VIEW TARGETS'}</a></div>
    <div className="stepper">
      <button className={isProfile ? 'active' : ''} aria-current={isProfile ? 'step' : undefined} onClick={editPlan}><span>{isProfile ? '01' : <Check size={16} />}</span><div><strong>PROFILE</strong><small>Your starting point</small></div></button>
      <div className="step-line" />
      <button className={isProfile ? '' : 'active'} aria-current={isProfile ? undefined : 'step'} disabled={!assessment} onClick={showGoal}><span>02</span><div><strong>GOAL</strong><small>Targets & schedule</small></div></button>
      <div className="step-line" />
      <button disabled={!hasPlan} onClick={returnToPlan}><span>03</span><div><strong>PLAN</strong><small>Weekly workouts</small></div></button>
    </div>
    {editing && <div className="edit-notice"><span>Editing a draft. Returning to My plan discards unsaved changes.</span><button className="secondary-button" onClick={returnToPlan}>Cancel edits</button></div>}
  </>
}

function useRestTimer() {
  const [remaining, setRemaining] = useState(60)
  const [timerLength, setTimerLength] = useState(60)
  const [deadline, setDeadline] = useState(null)
  useEffect(() => {
    if (!deadline) return
    const interval = setInterval(() => {
      const next = Math.max(0, Math.ceil((deadline - Date.now()) / 1000))
      setRemaining(next)
      if (!next) setDeadline(null)
    }, 250)
    return () => clearInterval(interval)
  }, [deadline])
  const startTimer = (seconds) => {
    setTimerLength(seconds)
    setRemaining(seconds)
    setDeadline(Date.now() + seconds * 1000)
  }
  const setRunning = (running) => {
    if (running) {
      const seconds = remaining || timerLength
      setRemaining(seconds)
      setDeadline(Date.now() + seconds * 1000)
    } else {
      setRemaining(Math.max(0, Math.ceil((deadline - Date.now()) / 1000)))
      setDeadline(null)
    }
  }
  const resetTimer = (seconds = timerLength) => {
    setDeadline(null)
    setRemaining(seconds)
    setTimerLength(seconds)
  }
  return { remaining, running: Boolean(deadline), startTimer, setRunning, resetTimer }
}

export default function App() {
  const [saved, setSaved] = useState(loadState)
  const [profile, setProfile] = useState(() => ({ ...defaultProfile, ...saved.profile }))
  const [goal, setGoal] = useState(() => {
    const original = { ...defaultGoal, ...saved.goal }
    return { ...original, weeks: Math.max(4, Math.min(52, Math.round(original.weeks / 4) * 4)) }
  })
  const [units, setUnits] = useState(() => saved.units || { height: 'cm', weight: 'kg' })
  const [hasPlan, setHasPlan] = useState(() => Boolean(saved.hasPlan && getNutrition(profile, goal)))
  const [step, setStep] = useState(hasPlan ? 'dashboard' : 'profile')
  const [original, setOriginal] = useState(null)
  const [confirmReplace, setConfirmReplace] = useState(false)
  const [planStart, setPlanStart] = useState(() => saved.planStart || mondayOfWeek())
  const [selectedWeek, setSelectedWeek] = useState(() => currentPlanWeek(planStart, goal.weeks))
  const [completed, setCompleted] = useState(() => saved.planStart ? saved.completed || {} : migrateLegacyChecklist(saved.completed, saved.week))
  const [swaps, setSwaps] = useState(() => saved.planStart ? saved.swaps || {} : Object.fromEntries(Object.entries(saved.swaps || {}).map(([key, value]) => [`0:${key}`, value])))
  const [storageError, setStorageError] = useState(Boolean(saved.storageError))
  const timer = useRestTimer()
  const [confirmReset, setConfirmReset] = useState(false)
  const assessment = useMemo(() => getAssessment(profile), [profile])
  const nutrition = useMemo(() => getNutrition(profile, goal), [profile, goal])

  useEffect(() => {
    if (original || saved.storageError) return
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ profile, goal, units, hasPlan, completed, planStart, swaps, nutrition }))
    } catch {
      queueMicrotask(() => setStorageError(true))
      return
    }
    queueMicrotask(() => setStorageError(false))
  }, [profile, goal, units, hasPlan, completed, planStart, swaps, nutrition, original, saved.storageError])
  const clearSchedule = () => {
    setCompleted({}); setSwaps({}); setPlanStart(mondayOfWeek()); setSelectedWeek(0)
    timer.resetTimer(60)
  }
  const editPlan = () => {
    if (step === 'dashboard') setOriginal({ profile, goal, units })
    setStep('profile')
    window.scrollTo(0, 0)
  }
  const returnToPlan = () => {
    if (original) {
      setProfile(original.profile); setGoal(original.goal); setUnits(original.units)
      setOriginal(null)
    }
    setStep(hasPlan ? 'dashboard' : 'profile')
    window.scrollTo(0, 0)
  }
  const replaceSchedule = original && needsNewSchedule(original.goal, goal)
  const buildPlan = () => {
    if (replaceSchedule && !confirmReplace) {
      setConfirmReplace(true)
      return
    }
    if (!original || replaceSchedule) clearSchedule()
    setConfirmReplace(false); setOriginal(null); setHasPlan(true); setStep('dashboard')
    window.scrollTo(0, 0)
  }
  const resetPlan = () => {
    setConfirmReset(false)
    setSaved({})
    setStorageError(false)
    clearSchedule()
    setProfile(defaultProfile); setGoal(defaultGoal); setUnits({ height: 'cm', weight: 'kg' }); setHasPlan(false); setStep('profile')
    window.scrollTo(0, 0)
  }
  const done = Object.entries(completed).filter(([key, value]) => key.startsWith(`${selectedWeek}:`) && value).length
  const totalDone = Object.values(completed).filter(Boolean).length

  return <div className="app-shell">
    <Header step={step} hasPlan={hasPlan} editPlan={editPlan} returnToPlan={returnToPlan} storageError={storageError} editing={Boolean(original)} />
    <main className="main-container">
      {storageError && <div role="alert" className="warning storage-warning">
        {saved.storageError ? <>Saved data could not be read. Saving is paused to protect it. <button className="text-button" onClick={() => setConfirmReset(true)}>Reset saved data</button></> : 'Changes could not be saved on this device. Check your browser storage settings.'}
      </div>}
      {saved.goal?.weeks % 4 !== 0 && saved.goal?.weeks && <p className="warning storage-warning">Your previous duration was rounded to the nearest four-week training month. Review your updated targets.</p>}
      {step !== 'dashboard' ? <>
        <SetupNavigation step={step} editing={Boolean(original)} hasPlan={hasPlan} assessment={assessment} editPlan={editPlan} showGoal={() => setStep('goal')} returnToPlan={returnToPlan} />
        <div className="onboarding-layout">
          {step === 'profile'
            ? <ProfileForm profile={profile} setProfile={setProfile} units={units} setUnits={setUnits} assessment={assessment} onNext={() => { setStep('goal'); window.scrollTo(0, 0) }} />
            : <GoalPlanner goal={goal} setGoal={setGoal} units={units} nutrition={nutrition} onBack={editPlan} onNext={buildPlan} editing={Boolean(original)} replaceSchedule={replaceSchedule} />}
          <AssessmentPanel profile={profile} assessment={assessment} goal={goal} nutrition={nutrition} step={step} units={units} />
        </div>
      </> : <>
        <div className="intro dashboard-intro"><div><div className="breadcrumb">GOAL TO FIT <ChevronRight size={13} /> <span>WEEK {selectedWeek + 1} OF {goal.weeks}</span></div><h1>Your training <span>plan.</span></h1><p><output>{done === goal.days ? 'All workouts complete for this week.' : `${goal.days - done} of ${goal.days} workouts left this week.`}</output></p></div><div className="dashboard-actions"><button className="secondary-button" onClick={editPlan}><Pencil size={15} /> Edit profile & plan</button><button className="text-button" onClick={() => setConfirmReset(true)}><RotateCcw size={14} /> Reset</button></div></div>
        <div className="dashboard-layout"><div><div className="dashboard-cards"><div className="progress-card panel"><div className="card-title"><span><TrendingUp size={16} /> WEEKLY PROGRESS</span><span className="outline-pill">MONTH {Math.floor(selectedWeek / 4) + 1} · WEEK {selectedWeek % 4 + 1}</span></div><div className="progress-content"><div><strong>{done}<small> / {goal.days}</small></strong><p>workouts completed</p></div><span className="progress-percent">{Math.round(done / goal.days * 100)}%</span></div><div className="progress-track"><div style={{ width: `${Math.min(100, done / goal.days * 100)}%` }} /></div><p className="microcopy">{totalDone} of {goal.weeks * goal.days} workouts completed across your plan.</p></div><div className="goal-summary panel"><div className="card-title"><span><Target size={16} /> THE GAME PLAN</span><ArrowUpRight size={16} /></div><strong>{labels[goal.type]}</strong><p>{goal.weeks / 4} training months · {goal.days} days per week</p><div className="goal-line"><span>DAILY CALORIE TARGET</span><b>{nutrition?.calories.toLocaleString()} <small>kcal</small></b></div></div></div>
          {nutrition && (Math.abs(nutrition.weeklyChange) > 1 || nutrition.limited) && <p className="warning">Your timeline may require an unsafe rate of change or calories below a general minimum. Consider a longer timeline and seek professional guidance.</p>}
          <TimerCard remaining={timer.remaining} running={timer.running} setRunning={timer.setRunning} resetTimer={() => timer.resetTimer()} />
          <WorkoutRoutine goal={goal} completed={completed} setCompleted={setCompleted} swaps={swaps} setSwaps={setSwaps} startTimer={timer.startTimer} selectedWeek={selectedWeek} setSelectedWeek={setSelectedWeek} planStart={planStart} /></div><AssessmentPanel profile={profile} assessment={assessment} goal={goal} nutrition={nutrition} step="dashboard" units={units} /></div>
      </>}
      <footer><span><img src="/g2f.svg" width="28" height="28" alt="" /> G2F <small>© YOUR JOURNEY, YOUR PACE.</small></span><p>Estimates for adults, not medical advice. Consult a qualified professional before changing your diet or exercise routine.</p><span className="footer-credit">Created by <a href="https://www.priyamchakraborty.com/">Priyam Chankraborty</a></span><span>MADE FOR THE LONG RUN <Check size={13} /></span></footer>
    </main>
    {confirmReplace && <Modal role="alertdialog" titleId="replace-title" descriptionId="replace-description" onClose={() => setConfirmReplace(false)} className="reset-modal">
      <h2 id="replace-title">Replace your schedule?</h2>
      <p id="replace-description">Your new schedule starts this week. This clears {totalDone} completed workouts and all exercise swaps. You cannot undo this.</p>
      <div className="reset-actions"><button className="secondary-button" onClick={() => setConfirmReplace(false)} autoFocus>Keep editing</button><button className="reset-confirm" onClick={buildPlan}>Replace schedule</button></div>
    </Modal>}
    {confirmReset && <Modal role="alertdialog" titleId="reset-title" descriptionId="reset-description" onClose={() => setConfirmReset(false)} className="reset-modal">
      <div className="reset-icon"><RotateCcw size={22} /></div>
      <span className="eyebrow"><span className="dot" /> A FRESH START</span>
      <h2 id="reset-title">Reset your journey?</h2>
      <p id="reset-description">This will remove your profile, goals, exercise swaps, and workout progress from this device. This cannot be undone.</p>
      <div className="reset-actions"><button className="secondary-button" onClick={() => setConfirmReset(false)} autoFocus>Keep my plan</button><button className="reset-confirm" onClick={resetPlan}>Reset everything</button></div>
    </Modal>}
  </div>
}
