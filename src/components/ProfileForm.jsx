import { Activity, ArrowRight, Check, UserRound } from 'lucide-react'
import { KG_PER_LB } from '../utils/fitnessMath'

const bodies = [
  { value: 'ectomorph', label: 'Ectomorph', desc: 'Lean & slender', bars: { shoulders: 14, waist: 11, hips: 12 } },
  { value: 'mesomorph', label: 'Mesomorph', desc: 'Athletic & muscular', bars: { shoulders: 22, waist: 14, hips: 17 } },
  { value: 'endomorph', label: 'Endomorph', desc: 'Broad & rounded', bars: { shoulders: 21, waist: 20, hips: 22 } },
]

export default function ProfileForm({ profile, setProfile, units, setUnits, assessment, onNext }) {
  const set = (key, value) => setProfile((prev) => ({ ...prev, [key]: value }))
  const inches = Math.round(profile.heightCm / 2.54 * 10) / 10
  const feet = Math.floor(inches / 12)
  const remainingInches = Math.round((inches - feet * 12) * 10) / 10
  return (
    <section className="panel form-panel">
      <div className="section-heading"><div><span className="eyebrow"><span className="dot" /> STEP 01 / THE FOUNDATION</span><h2>Let's start with you<span className="accent">.</span></h2><p>Every great transformation starts with a baseline.</p></div><div className="heading-icon"><UserRound size={20} /></div></div>
      <div className="form-section"><div className="field-label">BIOLOGICAL SEX <span>For the BMR equation</span></div><div className="segmented two">{['male', 'female'].map((value) => <button type="button" className={profile.gender === value ? 'selected' : ''} key={value} onClick={() => set('gender', value)}>{value === 'male' ? 'Male' : 'Female'} {profile.gender === value && <Check size={15} />}</button>)}</div></div>
      <div className="measurement-grid">
        <label className="field"><span className="field-label">AGE <small>YEARS</small></span><div className="input-wrap"><input type="number" min="18" max="100" value={profile.age || ''} onChange={(e) => set('age', Number(e.target.value))} /><span>years</span></div></label>
        <div className="field"><div className="field-label">HEIGHT <div className="unit-toggle"><button className={units.height === 'cm' ? 'active' : ''} onClick={() => setUnits((u) => ({ ...u, height: 'cm' }))}>cm</button><button className={units.height === 'ft' ? 'active' : ''} onClick={() => setUnits((u) => ({ ...u, height: 'ft' }))}>ft/in</button></div></div>{units.height === 'cm' ? <div className="input-wrap"><input aria-label="Height in centimeters" type="number" value={Number(profile.heightCm.toFixed(1)) || ''} onChange={(e) => set('heightCm', Number(e.target.value))} /><span>cm</span></div> : <div className="input-pair"><div className="input-wrap"><input aria-label="Height feet" type="number" min="0" value={feet || ''} onChange={(e) => set('heightCm', (Number(e.target.value) * 12 + remainingInches) * 2.54)} /><span>ft</span></div><div className="input-wrap"><input aria-label="Height inches" type="number" min="0" max="11.9" step=".1" value={remainingInches} onChange={(e) => set('heightCm', (feet * 12 + Number(e.target.value)) * 2.54)} /><span>in</span></div></div>}</div>
        <div className="field"><div className="field-label">WEIGHT <div className="unit-toggle"><button className={units.weight === 'kg' ? 'active' : ''} onClick={() => setUnits((u) => ({ ...u, weight: 'kg' }))}>kg</button><button className={units.weight === 'lbs' ? 'active' : ''} onClick={() => setUnits((u) => ({ ...u, weight: 'lbs' }))}>lbs</button></div></div><div className="input-wrap"><input aria-label="Weight" type="number" step=".1" value={Number((units.weight === 'kg' ? profile.weightKg : profile.weightKg / KG_PER_LB).toFixed(1)) || ''} onChange={(e) => set('weightKg', Number(e.target.value) * (units.weight === 'kg' ? 1 : KG_PER_LB))} /><span>{units.weight}</span></div></div>
      </div>
      <div className="form-section"><div className="field-label">BODY TYPE <span>Choose what feels closest</span></div><div className="body-options">{bodies.map((body) => <button key={body.value} type="button" className={`body-option ${profile.bodyType === body.value ? 'active' : ''}`} onClick={() => set('bodyType', body.value)}><div className="body-mini">{Object.entries(body.bars).map(([part, width]) => <i key={part} style={{ width }} />)}</div><strong>{body.label}</strong><span>{body.desc}</span>{profile.bodyType === body.value && <Check className="option-check" size={14} />}</button>)}</div></div>
      <div className="form-section"><div className="field-label">ACTIVITY LEVEL</div><div className="activity-options">{[['sedentary', 'Sedentary', 'Mostly sitting'], ['light', 'Lightly active', '1–2 days / week'], ['moderate', 'Moderately active', '3–5 days / week'], ['very', 'Very active', '6–7 days / week']].map(([value, name, desc]) => <button key={value} type="button" className={`activity-option ${profile.activity === value ? 'active' : ''}`} onClick={() => set('activity', value)}><span className="radio" /><span><strong>{name}</strong><small>{desc}</small></span></button>)}</div></div>
      {!assessment && <p role="alert" className="error">Enter an age of 18–100, height of {units.height === 'cm' ? '100–250 cm' : '3 ft 3.4 in–8 ft 2.4 in'}, and weight of {units.weight === 'kg' ? '30–300 kg' : '66.2–661.3 lbs'} to continue.</p>}
      <div className="form-footer"><span><Activity size={15} /> YOUR DATA STAYS ON THIS DEVICE</span><button className="primary-button" disabled={!assessment} onClick={onNext}>Set your goal <ArrowRight size={17} /></button></div>
    </section>
  )
}
