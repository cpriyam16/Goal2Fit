import { useEffect, useMemo, useState } from 'react'
import { Activity, ArrowUpRight, Check, ChevronRight, CircleHelp, Flame, Pause, Pencil, Play, RotateCcw, Sparkles, Target, Timer, TrendingUp, Zap } from 'lucide-react'
import ProfileForm from './components/ProfileForm'
import GoalPlanner from './components/GoalPlanner'
import BodyVisualizer from './components/BodyVisualizer'
import WorkoutRoutine from './components/WorkoutRoutine'
import Modal from './components/Modal'
import { defaultGoal, defaultProfile, getAssessment, getNutrition, KG_PER_LB } from './utils/fitnessMath'
import { fetchExercises } from './utils/exerciseApi'
import { currentPlanWeek, migrateLegacyChecklist, mondayOfWeek } from './utils/planSchedule'

const STORAGE_KEY = 'g2f-plan-v1'
function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : {}
  } catch {
    return { storageError: true }
  }
}
const labels = { lean: 'Lean & toned', athletic: 'Athletic muscle gain', fatloss: 'Fat loss & conditioning', bulk: 'Strength & bulk' }

function AssessmentPanel({ profile, assessment, goal, nutrition, step, units }) {
  const targetBmi = goal.targetKg / (profile.heightCm / 100) ** 2
  const targetType = goal.type === 'lean' || goal.type === 'fatloss' ? 'ectomorph' : 'mesomorph'
  const formatWeight = (kg) => `${(units.weight === 'lbs' ? kg / KG_PER_LB : kg).toFixed(1)} ${units.weight.toUpperCase()}`
  return <aside className="assessment panel">
    <div className="aside-top"><div><span className="eyebrow"><span className="dot" /> YOUR BODY ASSESSMENT</span><h3>{step === 'profile' ? 'Your starting point' : 'See the bigger picture'}</h3></div><Activity size={18} /></div>
    <div className={`visualizer ${step !== 'profile' ? 'comparison' : ''}`}>
      <div className="visualizer-grid" />
      {step === 'profile' ? <><div className="visualizer-label">CURRENT PROFILE <span>01</span></div><BodyVisualizer gender={profile.gender} bmi={assessment?.bmi || 24} bodyType={profile.bodyType} /><div className="visualizer-bottom"><span>{profile.bodyType.toUpperCase()} · BMI {assessment?.bmi.toFixed(1) || '—'}</span><span>✳</span></div></> : <div className="body-comparison"><div><BodyVisualizer gender={profile.gender} bmi={assessment?.bmi || 24} bodyType={profile.bodyType} /><span>CURRENT · {formatWeight(profile.weightKg)}</span></div><ChevronRight size={17} /><div><BodyVisualizer gender={profile.gender} bmi={Number.isFinite(targetBmi) ? targetBmi : 24} bodyType={targetType} target /><span>TARGET · {formatWeight(goal.targetKg)}</span></div></div>}
    </div>
    <p className="visualizer-note">Illustrative only. Body shape and results vary.</p>
    <div className="metrics-title"><span>YOUR METRICS</span><span>LIVE <i className="dot" /></span></div>
    <div className="metric-row"><div className="metric-icon"><Activity size={17} /></div><div><span>Body mass index</span><strong>{assessment ? assessment.bmi.toFixed(1) : '—'} <small>BMI</small></strong></div><em>{assessment?.category || '—'}</em></div>
    <div className="metric-row"><div className="metric-icon"><Flame size={17} /></div><div><span>Basal metabolic rate</span><strong>{assessment ? Math.round(assessment.bmr).toLocaleString() : '—'} <small>kcal/day</small></strong></div><CircleHelp size={15} className="muted" /></div>
    <div className="metric-row"><div className="metric-icon"><Zap size={17} /></div><div><span>Daily energy expenditure</span><strong>{assessment ? Math.round(assessment.tdee).toLocaleString() : '—'} <small>kcal/day</small></strong></div><CircleHelp size={15} className="muted" /></div>
    {step !== 'profile' && nutrition && <div className="nutrition"><div className="metrics-title"><span>DAILY TARGETS</span><span>ESTIMATED</span></div><div className="calorie-target"><div><span>Recommended calories</span><strong>{nutrition.calories.toLocaleString()} <small>kcal / day</small></strong></div><Flame size={21} /></div><div className="macro-row">{[['Protein', nutrition.protein], ['Carbs', nutrition.carbs], ['Fats', nutrition.fat]].map(([name, value]) => <div key={name}><span>{name}</span><strong>{value}<small>g</small></strong></div>)}</div></div>}
    <div className="aside-foot"><Sparkles size={16} /><span>Numbers are a starting point, not the whole story.</span></div>
  </aside>
}

function TimerCard({ remaining, running, setRunning, resetTimer }) {
  return <div className="timer-card"><div className="timer-icon"><Timer size={20} /></div><div><span>REST TIMER</span><strong>{String(Math.floor(remaining / 60)).padStart(2, '0')}:{String(remaining % 60).padStart(2, '0')}</strong></div><div className="timer-controls"><button aria-label={running ? 'Pause timer' : 'Start timer'} onClick={() => setRunning(!running)}>{running ? <Pause size={15} /> : <Play size={15} />}</button><button aria-label="Reset timer" onClick={resetTimer}><RotateCcw size={15} /></button></div></div>
}

export default function App() {
  const [saved] = useState(loadState)
  const [profile, setProfile] = useState(() => ({ ...defaultProfile, ...saved.profile }))
  const [goal, setGoal] = useState(() => {
    const original = { ...defaultGoal, ...saved.goal }
    return { ...original, weeks: Math.max(4, Math.min(52, Math.round(original.weeks / 4) * 4)) }
  })
  const [units, setUnits] = useState(() => saved.units || { height: 'cm', weight: 'kg' })
  const [hasPlan, setHasPlan] = useState(() => Boolean(saved.hasPlan))
  const [step, setStep] = useState(() => saved.hasPlan && getAssessment({ ...defaultProfile, ...saved.profile }) && getNutrition({ ...defaultProfile, ...saved.profile }, { ...defaultGoal, ...saved.goal }) ? 'dashboard' : 'profile')
  const [planStart, setPlanStart] = useState(() => saved.planStart || mondayOfWeek())
  const [selectedWeek, setSelectedWeek] = useState(() => currentPlanWeek(saved.planStart || mondayOfWeek(), Math.max(4, Math.min(52, Math.round((saved.goal?.weeks || 16) / 4) * 4))))
  const [completed, setCompleted] = useState(() => saved.planStart ? saved.completed || {} : migrateLegacyChecklist(saved.completed, saved.week))
  const [swaps, setSwaps] = useState(() => saved.planStart ? saved.swaps || {} : Object.fromEntries(Object.entries(saved.swaps || {}).map(([key, value]) => [`0:${key}`, value])))
  const [storageError, setStorageError] = useState(Boolean(saved.storageError))
  const [exercises, setExercises] = useState([])
  const [loading, setLoading] = useState(false)
  const [apiError, setApiError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [remaining, setRemaining] = useState(60)
  const [timerLength, setTimerLength] = useState(60)
  const [deadline, setDeadline] = useState(null)
  const [confirmReset, setConfirmReset] = useState(false)
  const assessment = useMemo(() => getAssessment(profile), [profile])
  const nutrition = useMemo(() => getNutrition(profile, goal), [profile, goal])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ profile, goal, units, hasPlan, completed, planStart, swaps, nutrition }))
    } catch { setStorageError(true) }
  }, [profile, goal, units, hasPlan, completed, planStart, swaps, nutrition])
  useEffect(() => {
    if (!deadline) return
    const interval = setInterval(() => {
      const next = Math.max(0, Math.ceil((deadline - Date.now()) / 1000))
      setRemaining(next)
      if (!next) setDeadline(null)
    }, 250)
    return () => clearInterval(interval)
  }, [deadline])
  useEffect(() => {
    if (step !== 'dashboard') return
    const controller = new AbortController()
    setLoading(true)
    setApiError('')
    fetchExercises(controller.signal).then(setExercises).catch((error) => { if (error.name !== 'AbortError') setApiError(error.message) }).finally(() => { if (!controller.signal.aborted) setLoading(false) })
    return () => controller.abort()
  }, [step, attempt])
  const startTimer = (seconds) => { setTimerLength(seconds); setRemaining(seconds); setDeadline(Date.now() + seconds * 1000) }
  const buildPlan = () => { setCompleted({}); setSwaps({}); setPlanStart(mondayOfWeek()); setSelectedWeek(0); setHasPlan(true); setStep('dashboard'); window.scrollTo(0, 0) }
  const editPlan = () => setStep('profile')
  const changeProfile = (update) => { setProfile(update); setCompleted({}); setSwaps({}); setHasPlan(false) }
  const changeGoal = (update) => { setGoal(update); setCompleted({}); setSwaps({}); setHasPlan(false) }
  const resetPlan = () => {
    setConfirmReset(false)
    setProfile(defaultProfile); setGoal(defaultGoal); setUnits({ height: 'cm', weight: 'kg' }); setCompleted({}); setSwaps({}); setPlanStart(mondayOfWeek()); setSelectedWeek(0); setHasPlan(false); setStep('profile')
  }
  const done = Object.entries(completed).filter(([key, value]) => key.startsWith(`${selectedWeek}:`) && value).length
  const totalDone = Object.values(completed).filter(Boolean).length

  return <div className="app-shell">
    <header className="topbar"><button type="button" className="brand" onClick={() => setStep(hasPlan && assessment && nutrition ? 'dashboard' : 'profile')}><span className="brand-mark"><Activity size={20} strokeWidth={2.8} /></span><span>G<span>2</span>F<small>GOAL TO FIT</small></span></button><nav className="top-nav"><button className={step !== 'dashboard' ? 'nav-active' : ''} onClick={() => { if (step === 'dashboard') editPlan(); else setStep('profile') }}>My profile</button><button className={step === 'dashboard' ? 'nav-active' : ''} disabled={!hasPlan || !assessment || !nutrition} onClick={() => setStep('dashboard')}>My plan</button></nav><div className="top-right"><span className="status-dot" /> YOUR PERSONAL FITNESS SPACE</div></header>
    <main className="main-container">
      {storageError && <p className="warning storage-warning">Local storage is unavailable or unreadable. Your changes may not persist on this device.</p>}
      {saved.goal?.weeks % 4 !== 0 && saved.goal?.weeks && <p className="warning storage-warning">Your previous duration was rounded to the nearest four-week training month. Review your updated targets.</p>}
      {step !== 'dashboard' ? <>
        <div className="intro"><div><div className="breadcrumb">YOUR JOURNEY <ChevronRight size={13} /> <span>GETTING STARTED</span></div><h1>Small steps. <span>Big change.</span></h1><p>Let's build a plan that starts with you and grows with you.</p></div><div className="intro-tag"><Sparkles size={15} /> BUILT FOR YOUR JOURNEY</div></div>
        <div className="stepper"><button className={step === 'profile' ? 'active' : ''} onClick={() => setStep('profile')}><span>01</span><div><strong>YOUR PROFILE</strong><small>The starting point</small></div></button><div className="step-line" /><button className={step === 'goal' ? 'active' : ''} disabled={!assessment} onClick={() => setStep('goal')}><span>02</span><div><strong>YOUR GOAL</strong><small>The destination</small></div></button><div className="step-line" /><button disabled={!hasPlan || !assessment || !nutrition} onClick={() => setStep('dashboard')}><span>03</span><div><strong>YOUR PLAN</strong><small>Let's get to work</small></div></button></div>
        {hasPlan && <p className="edit-notice">Changing your profile or goal resets your workout progress and exercise swaps.</p>}
        <div className="onboarding-layout">{step === 'profile' ? <ProfileForm profile={profile} setProfile={changeProfile} units={units} setUnits={setUnits} assessment={assessment} onNext={() => { setStep('goal'); window.scrollTo(0, 0) }} /> : <GoalPlanner goal={goal} setGoal={changeGoal} units={units} nutrition={nutrition} onBack={() => setStep('profile')} onNext={buildPlan} />}<AssessmentPanel profile={profile} assessment={assessment} goal={goal} nutrition={nutrition} step={step} units={units} /></div>
      </> : <>
        <div className="intro dashboard-intro"><div><div className="breadcrumb">YOUR JOURNEY <ChevronRight size={13} /> <span>YOUR DASHBOARD</span></div><h1>Let's get <span>after it.</span></h1><p>Your goals aren't going to chase themselves.</p></div><div className="dashboard-actions"><button className="secondary-button" onClick={editPlan}><Pencil size={15} /> Edit profile & plan</button><button className="text-button" onClick={() => setConfirmReset(true)}><RotateCcw size={14} /> Reset</button></div></div>
        <div className="dashboard-layout"><div><div className="dashboard-cards"><div className="progress-card panel"><div className="card-title"><span><TrendingUp size={16} /> WEEKLY PROGRESS</span><span className="outline-pill">MONTH {Math.floor(selectedWeek / 4) + 1} · WEEK {selectedWeek % 4 + 1}</span></div><div className="progress-content"><div><strong>{done}<small> / {goal.days}</small></strong><p>workouts completed</p></div><span className="progress-percent">{Math.round(done / goal.days * 100)}%</span></div><div className="progress-track"><div style={{ width: `${Math.min(100, done / goal.days * 100)}%` }} /></div><p className="microcopy">{totalDone} of {goal.weeks * goal.days} workouts completed across your plan.</p></div><div className="goal-summary panel"><div className="card-title"><span><Target size={16} /> THE GAME PLAN</span><ArrowUpRight size={16} /></div><strong>{labels[goal.type]}</strong><p>{goal.weeks / 4} training months · {goal.days} days per week</p><div className="goal-line"><span>DAILY CALORIE TARGET</span><b>{nutrition?.calories.toLocaleString()} <small>kcal</small></b></div></div></div>
          {nutrition && (Math.abs(nutrition.weeklyChange) > 1 || nutrition.limited) && <p className="warning">Your timeline may require an unsafe rate of change or calories below a general minimum. Consider a longer timeline and seek professional guidance.</p>}
          <TimerCard remaining={remaining} running={Boolean(deadline)} setRunning={(value) => { if (value) { const seconds = remaining || timerLength; setRemaining(seconds); setDeadline(Date.now() + seconds * 1000) } else { setRemaining(Math.max(0, Math.ceil((deadline - Date.now()) / 1000))); setDeadline(null) } }} resetTimer={() => { setDeadline(null); setRemaining(timerLength) }} />
          <WorkoutRoutine exercises={exercises} loading={loading} error={apiError} retry={() => setAttempt((n) => n + 1)} goal={goal} completed={completed} setCompleted={setCompleted} swaps={swaps} setSwaps={setSwaps} startTimer={startTimer} selectedWeek={selectedWeek} setSelectedWeek={setSelectedWeek} planStart={planStart} /></div><AssessmentPanel profile={profile} assessment={assessment} goal={goal} nutrition={nutrition} step="dashboard" units={units} /></div>
      </>}
      <footer><span><Activity size={15} /> G2F <small>© YOUR JOURNEY, YOUR PACE.</small></span><p>Estimates for adults, not medical advice. Consult a qualified professional before changing your diet or exercise routine.</p><span>MADE FOR THE LONG RUN <Check size={13} /></span></footer>
    </main>
    {confirmReset && <Modal role="alertdialog" titleId="reset-title" descriptionId="reset-description" onClose={() => setConfirmReset(false)} className="reset-modal">
      <div className="reset-icon"><RotateCcw size={22} /></div>
      <span className="eyebrow"><span className="dot" /> A FRESH START</span>
      <h2 id="reset-title">Reset your journey?</h2>
      <p id="reset-description">This will remove your profile, goals, exercise swaps, and workout progress from this device. This cannot be undone.</p>
      <div className="reset-actions"><button className="secondary-button" onClick={() => setConfirmReset(false)} autoFocus>Keep my plan</button><button className="reset-confirm" onClick={resetPlan}>Reset everything</button></div>
    </Modal>}
  </div>
}
