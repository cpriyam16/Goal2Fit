import { useEffect, useEffectEvent, useRef } from 'react'

export default function Modal({ children, onClose, titleId, descriptionId, role = 'dialog', className = '' }) {
  const dialogRef = useRef(null)
  const closeDialog = useEffectEvent(() => onClose())

  useEffect(() => {
    const dialog = dialogRef.current
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') { event.preventDefault(); closeDialog() }
    }
    const handleCancel = (event) => { event.preventDefault(); closeDialog() }
    const handleClick = (event) => {
      if (event.target !== dialog) return
      const bounds = dialog.getBoundingClientRect()
      if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) closeDialog()
    }
    dialog.addEventListener('keydown', handleKeyDown)
    dialog.addEventListener('cancel', handleCancel)
    dialog.addEventListener('click', handleClick)
    dialog.showModal()
    return () => {
      dialog.removeEventListener('keydown', handleKeyDown)
      dialog.removeEventListener('cancel', handleCancel)
      dialog.removeEventListener('click', handleClick)
      dialog.close()
    }
  }, [])

  return <dialog
    ref={dialogRef}
    className={`modal panel ${className}`}
    role={role}
    aria-labelledby={titleId}
    aria-describedby={descriptionId}
  >{children}</dialog>
}
