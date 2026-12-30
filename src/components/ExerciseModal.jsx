import { useState } from 'react'
import { X } from 'lucide-react'
import Modal from './Modal'

export default function ExerciseModal({ exercise, onClose }) {
  const [imageFailed, setImageFailed] = useState(false)
  const occurrences = new Map()
  const instructions = exercise.instructions.map((text) => {
    const occurrence = occurrences.get(text) || 0
    occurrences.set(text, occurrence + 1)
    return { text, key: JSON.stringify([text, occurrence]) }
  })
  return <Modal onClose={onClose} titleId="exercise-modal-title" className="exercise-modal">
    <button className="icon-button close-modal" aria-label="Close instructions" onClick={onClose}><X size={20} /></button>
    <span className="eyebrow"><span className="dot" /> EXERCISE GUIDE</span>
    <h2 id="exercise-modal-title">{exercise.name}</h2><p className="muted capitalize">{exercise.primaryMuscles.join(' · ')} / {exercise.equipment}</p>
    <figure className="exercise-detail-figure">
      <div className="exercise-detail-image">{imageFailed ? <span>Exercise image unavailable.</span> : <img src={exercise.image} alt={`${exercise.name} exercise illustration`} onError={() => setImageFailed(true)} />}</div>
      <figcaption className="image-credit">Image: {exercise.imageAuthor} / <a href={exercise.image} target="_blank" rel="noreferrer">wger</a> · <a href={exercise.imageLicenseUrl} target="_blank" rel="noreferrer">{exercise.imageLicense}</a> · unmodified</figcaption>
    </figure>
    <div className="modal-rule" /><h3>How to do it</h3>
    <ol className="instructions">{instructions.map(({ text, key }, index) => <li key={key}><span>{String(index + 1).padStart(2, '0')}</span><p>{text}</p></li>)}</ol>
    <p className="microcopy">Move with control. Stop if you feel pain. Instructions from the Free Exercise DB.</p>
  </Modal>
}
