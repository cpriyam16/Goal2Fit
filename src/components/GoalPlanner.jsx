import { ArrowLeft, ArrowRight, Check, Target } from 'lucide-react'
import { KG_PER_LB } from '../utils/fitnessMath'

const goals = [
  ['lean', 'Lean & toned', 'Build definition'],
  ['athletic', 'Athletic muscle gain', 'Build balanced muscle'],
  ['fatloss', 'Fat loss & conditioning', 'Improve endurance'],
  ['bulk', 'Strength & bulk', 'Get stronger'],
]

export default function GoalPlanner({ goal, setGoal, units, nutrition, onBack, onNext, editing, replaceSchedule }) {
  const set = (key, value) => setGoal((prev) => ({ ...prev, [key]: value }))
  const pace = nutrition && Math.abs(nutrition.weeklyChange) / (units.weight === 'lbs' ? KG_PER_LB : 1)
  const direction = nutrition?.weeklyChange > 0 ? 'gain' : 'loss'
  const editLabel = replaceSchedule ? 'Review changes' : 'Save changes'
  return <section className="panel form-panel">
    <div className="section-heading"><div><span className="eyebrow"><span className="dot" /> STEP 02 / YOUR DIRECTION</span><h2>Make it yours<span className="accent">.</span></h2><p>A good plan is one that fits your life.</p></div><div className="heading-icon"><Target size={20} /></div></div>
    <div className="form-section"><div className="field-label">WHAT ARE YOU WORKING TOWARDS?</div><div className="goal-options">{goals.map(([value, name, desc]) => <button key={value} className={`goal-option ${goal.type === value ? 'active' : ''}`} onClick={() => set('type', value)}><span className="radio" /><span><strong>{name}</strong><small>{desc}</small></span>{goal.type === value && <Check size={16} />}</button>)}</div></div>
    <div className="form-grid goal-grid"><label className="field"><span className="field-label">TARGET WEIGHT <small>{units.weight.toUpperCase()}</small></span><span className="input-wrap"><input type="number" step=".1" value={Number((units.weight === 'kg' ? goal.targetKg : goal.targetKg / KG_PER_LB).toFixed(1)) || ''} onChange={(e) => set('targetKg', Number(e.target.value) * (units.weight === 'kg' ? 1 : KG_PER_LB))} /><span>{units.weight}</span></span></label><div className="field"><div className="field-label">TRAINING MONTHS <small>{goal.weeks / 4} {goal.weeks === 4 ? 'MONTH' : 'MONTHS'} · {goal.weeks} WEEKS</small></div><div className="range-wrap"><input aria-label="Training months" type="range" min="1" max="13" value={goal.weeks / 4} onChange={(e) => set('weeks', Number(e.target.value) * 4)} /><div><span>1 month</span><span>13 months</span></div></div></div></div>
    <p className="duration-note">Each training month is a four-week block, starting on Monday.</p>
    {nutrition && <div className="pace-summary" aria-live="polite">
      <div><span>Requested pace</span><strong>{pace === 0 ? 'Maintain weight' : `${pace.toFixed(2)} ${units.weight}/week ${direction}`}</strong></div>
      <div><span>Planned workouts</span><strong>{goal.days * goal.weeks} sessions</strong></div>
    </div>}
    <div className="form-section"><div className="field-label">TRAINING DAYS PER WEEK</div><div className="segmented days">{[3, 4, 5, 6].map((days) => <button key={days} className={goal.days === days ? 'selected' : ''} onClick={() => set('days', days)}>{days} days</button>)}</div></div>
    <div className="form-section"><div className="field-label">AVAILABLE EQUIPMENT</div><div className="segmented equipment">{[['bodyweight', 'Bodyweight only'], ['dumbbells', 'Dumbbells & bench'], ['gym', 'Full gym']].map(([value, label]) => <button key={value} className={goal.equipment === value ? 'selected' : ''} onClick={() => set('equipment', value)}>{label}</button>)}</div></div>
    {!nutrition && <p role="alert" className="error">Enter a target weight between {units.weight === 'kg' ? '30 and 300 kg' : '66.2 and 661.3 lbs'}.</p>}
    {nutrition && Math.abs(nutrition.weeklyChange) > 1 && <p className="warning">Your target requires a change greater than 1 kg (about 2.2 lb) per week. Consider a longer timeline and consult a qualified professional.</p>}
    {nutrition?.limited && <p className="warning">The calculated target is below the general {nutrition.floor} kcal/day floor. The displayed target is capped and may not meet your timeline. Seek professional guidance.</p>}
    {editing && <p className={replaceSchedule ? 'warning' : 'duration-note'}>{replaceSchedule ? 'Changing the goal type, duration, days or equipment requires a new schedule. Review before replacing your progress.' : 'Your workout progress and swaps will be kept.'}</p>}
    <div className="form-footer"><button className="text-button" onClick={onBack}><ArrowLeft size={16} /> Back to profile</button><button className="primary-button" disabled={!nutrition} onClick={onNext}>{editing ? editLabel : 'Build my plan'} <ArrowRight size={17} /></button></div>
  </section>
}
