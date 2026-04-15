import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react'
import { createPortal } from 'react-dom'
import { cn } from '@/lib/utils'
import { springKeyframes, type SpringOptions } from '@/lib/spring'
import { XIcon } from 'lucide-react'

function nextFrame(fn: () => void) {
  if (typeof document !== 'undefined' && document.hidden) {
    setTimeout(fn, 32)
  } else {
    requestAnimationFrame(() => requestAnimationFrame(fn))
  }
}

// ---------------------------------------------------------------------------
// Context
// ---------------------------------------------------------------------------

type MorphingDialogContextType = {
  isOpen: boolean
  setIsOpen: React.Dispatch<React.SetStateAction<boolean>>
  uniqueId: string
  triggerRef: React.RefObject<HTMLDivElement | null>
  springOptions: SpringOptions
}

const MorphingDialogContext = createContext<MorphingDialogContextType | null>(null)

function useMorphingDialog() {
  const ctx = useContext(MorphingDialogContext)
  if (!ctx) throw new Error('useMorphingDialog must be used within MorphingDialog')
  return ctx
}

// ---------------------------------------------------------------------------
// Root
// ---------------------------------------------------------------------------

export type MorphingDialogProps = {
  children: React.ReactNode
  transition?: SpringOptions
}

function MorphingDialog({ children, transition }: MorphingDialogProps) {
  const [isOpen, setIsOpen] = useState(false)
  const uniqueId = useId()
  const triggerRef = useRef<HTMLDivElement>(null)

  const springOptions = useMemo<SpringOptions>(
    () => ({ stiffness: 200, damping: 24, mass: 0.8, ...transition }),
    [transition],
  )

  const value = useMemo(
    () => ({ isOpen, setIsOpen, uniqueId, triggerRef, springOptions }),
    [isOpen, uniqueId, springOptions],
  )

  return (
    <MorphingDialogContext.Provider value={value}>
      {children}
    </MorphingDialogContext.Provider>
  )
}

// ---------------------------------------------------------------------------
// Trigger
// ---------------------------------------------------------------------------

export type MorphingDialogTriggerProps = {
  children: React.ReactNode
  className?: string
  style?: React.CSSProperties
}

function MorphingDialogTrigger({ children, className, style }: MorphingDialogTriggerProps) {
  const { setIsOpen, isOpen, triggerRef } = useMorphingDialog()

  return (
    <div
      ref={triggerRef as React.RefObject<HTMLDivElement>}
      className={cn('relative cursor-pointer', className)}
      style={{ ...style, visibility: isOpen ? 'hidden' : undefined }}
      onClick={() => setIsOpen(true)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setIsOpen(true) }
      }}
      role="button"
      tabIndex={0}
      aria-haspopup="dialog"
      aria-expanded={isOpen}
    >
      {children}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Container (portal + backdrop)
// ---------------------------------------------------------------------------

export type MorphingDialogContainerProps = {
  children: React.ReactNode
}

function MorphingDialogContainer({ children }: MorphingDialogContainerProps) {
  const { isOpen, setIsOpen, triggerRef, springOptions } = useMorphingDialog()
  const contentWrapperRef = useRef<HTMLDivElement>(null)
  const backdropRef = useRef<HTMLDivElement>(null)
  const [mounted, setMounted] = useState(false)
  const [visible, setVisible] = useState(false)
  const closingRef = useRef(false)

  useEffect(() => { setMounted(true) }, [])

  // Open animation: content expands from trigger position
  useEffect(() => {
    if (!isOpen || !mounted) return
    setVisible(true)

    nextFrame(() => {
      const triggerEl = triggerRef.current
      const wrapperEl = contentWrapperRef.current
      if (!triggerEl || !wrapperEl) return

      const contentEl = wrapperEl.querySelector<HTMLElement>('[data-morphing-content]')
      if (!contentEl) return

      const triggerRect = triggerEl.getBoundingClientRect()
      const contentRect = contentEl.getBoundingClientRect()

      const dx = triggerRect.left - contentRect.left
      const dy = triggerRect.top - contentRect.top
      const sx = triggerRect.width / contentRect.width
      const sy = triggerRect.height / contentRect.height

      const steps = 80
      const xF = springKeyframes(dx, 0, springOptions, steps)
      const yF = springKeyframes(dy, 0, springOptions, steps)
      const sxF = springKeyframes(sx, 1, springOptions, steps)
      const syF = springKeyframes(sy, 1, springOptions, steps)
      const maxLen = Math.max(xF.length, yF.length, sxF.length, syF.length)

      const keyframes: Keyframe[] = Array.from({ length: maxLen }, (_, i) => ({
        transform: `translate(${xF[Math.min(i, xF.length - 1)]}px, ${yF[Math.min(i, yF.length - 1)]}px) scale(${sxF[Math.min(i, sxF.length - 1)]}, ${syF[Math.min(i, syF.length - 1)]})`,
        opacity: `${Math.min(1, (i / maxLen) * 4)}`,
      }))

      contentEl.style.transformOrigin = 'top left'
      const duration = maxLen * (1000 / 60)
      contentEl.animate(keyframes, { duration, easing: 'linear', fill: 'forwards' })
      backdropRef.current?.animate(
        [{ opacity: 0 }, { opacity: 1 }],
        { duration: Math.min(duration, 300), easing: 'ease-out', fill: 'forwards' },
      )
    })
  }, [isOpen, mounted, triggerRef, springOptions])

  // Close animation: morph the TRIGGER from content position back to its natural spot
  const handleClose = useCallback(() => {
    if (closingRef.current) return
    closingRef.current = true

    const triggerEl = triggerRef.current
    const wrapperEl = contentWrapperRef.current
    if (!triggerEl || !wrapperEl) {
      setIsOpen(false); setVisible(false); closingRef.current = false; return
    }

    const contentEl = wrapperEl.querySelector<HTMLElement>('[data-morphing-content]')
    if (!contentEl) {
      setIsOpen(false); setVisible(false); closingRef.current = false; return
    }

    const triggerRect = triggerEl.getBoundingClientRect()
    const contentRect = contentEl.getBoundingClientRect()

    // Transform needed to place trigger at content's position/size
    const dx = contentRect.left - triggerRect.left
    const dy = contentRect.top - triggerRect.top
    const sx = contentRect.width / triggerRect.width
    const sy = contentRect.height / triggerRect.height

    // Elevate trigger above the portal backdrop and make it visible
    triggerEl.style.visibility = 'visible'
    triggerEl.style.zIndex = '9999'
    triggerEl.style.transformOrigin = 'top left'

    // Spring from content position/size → natural position/size
    const steps = 60
    const xF = springKeyframes(dx, 0, springOptions, steps)
    const yF = springKeyframes(dy, 0, springOptions, steps)
    const sxF = springKeyframes(sx, 1, springOptions, steps)
    const syF = springKeyframes(sy, 1, springOptions, steps)
    const maxLen = Math.max(xF.length, yF.length, sxF.length, syF.length)
    const duration = maxLen * (1000 / 60)

    const triggerKeyframes: Keyframe[] = Array.from({ length: maxLen }, (_, i) => ({
      transform: `translate(${xF[Math.min(i, xF.length - 1)]}px, ${yF[Math.min(i, yF.length - 1)]}px) scale(${sxF[Math.min(i, sxF.length - 1)]}, ${syF[Math.min(i, syF.length - 1)]})`,
    }))

    const triggerAnim = triggerEl.animate(triggerKeyframes, {
      duration,
      easing: 'linear',
      fill: 'forwards',
    })

    // Quick crossfade: content fades out so trigger shows through
    contentEl.animate(
      [{ opacity: 1 }, { opacity: 0 }],
      { duration: duration * 0.3, easing: 'ease-out', fill: 'forwards' },
    )

    // Backdrop fades out
    backdropRef.current?.animate(
      [{ opacity: 1 }, { opacity: 0 }],
      { duration: duration * 0.5, easing: 'ease-out', fill: 'forwards' },
    )

    triggerAnim.onfinish = () => {
      triggerEl.style.zIndex = ''
      triggerEl.style.transformOrigin = ''
      triggerEl.style.visibility = ''
      setIsOpen(false)
      setVisible(false)
      closingRef.current = false
    }
  }, [triggerRef, springOptions, setIsOpen])

  // Keyboard + body scroll lock + custom close event
  useEffect(() => {
    if (!isOpen) return
    document.body.style.overflow = 'hidden'

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose()
    }
    const onCloseEvent = () => handleClose()

    document.addEventListener('keydown', onKeyDown)
    document.addEventListener('morphing-dialog-close', onCloseEvent)

    return () => {
      document.body.style.overflow = ''
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('morphing-dialog-close', onCloseEvent)
    }
  }, [isOpen, handleClose])

  if (!mounted || !visible) return null

  return createPortal(
    <>
      <div
        ref={backdropRef}
        className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm"
        style={{ opacity: 0 }}
        onClick={handleClose}
      />
      <div
        ref={contentWrapperRef}
        className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none"
      >
        {children}
      </div>
    </>,
    document.body,
  )
}

// ---------------------------------------------------------------------------
// Content
// ---------------------------------------------------------------------------

export type MorphingDialogContentProps = {
  children: React.ReactNode
  className?: string
  style?: React.CSSProperties
}

function MorphingDialogContent({ children, className, style }: MorphingDialogContentProps) {
  return (
    <div
      data-morphing-content
      className={cn('pointer-events-auto overflow-hidden', className)}
      style={style}
      role="dialog"
      aria-modal="true"
      onClick={(e) => e.stopPropagation()}
    >
      {children}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Image
// ---------------------------------------------------------------------------

export type MorphingDialogImageProps = {
  src: string
  alt: string
  className?: string
  style?: React.CSSProperties
}

function MorphingDialogImage({ src, alt, className, style }: MorphingDialogImageProps) {
  return <img src={src} alt={alt} className={cn(className)} style={style} />
}

// ---------------------------------------------------------------------------
// Title / Subtitle
// ---------------------------------------------------------------------------

export type MorphingDialogTitleProps = {
  children: React.ReactNode
  className?: string
}

function MorphingDialogTitle({ children, className }: MorphingDialogTitleProps) {
  return <div className={className}>{children}</div>
}

export type MorphingDialogSubtitleProps = {
  children: React.ReactNode
  className?: string
}

function MorphingDialogSubtitle({ children, className }: MorphingDialogSubtitleProps) {
  return <div className={className}>{children}</div>
}

// ---------------------------------------------------------------------------
// Description
// ---------------------------------------------------------------------------

export type MorphingDialogDescriptionProps = {
  children: React.ReactNode
  className?: string
  disableLayoutAnimation?: boolean
  variants?: Record<string, unknown>
}

function MorphingDialogDescription({ children, className }: MorphingDialogDescriptionProps) {
  return <div className={className}>{children}</div>
}

// ---------------------------------------------------------------------------
// Close
// ---------------------------------------------------------------------------

export type MorphingDialogCloseProps = {
  children?: React.ReactNode
  className?: string
  variants?: Record<string, unknown>
}

function MorphingDialogClose({ children, className }: MorphingDialogCloseProps) {
  const handleClick = useCallback(() => {
    document.dispatchEvent(new CustomEvent('morphing-dialog-close'))
  }, [])

  return (
    <button
      onClick={handleClick}
      type="button"
      aria-label="Close dialog"
      className={cn('pointer-events-auto absolute top-6 right-6', className)}
    >
      {children || <XIcon size={24} />}
    </button>
  )
}

export {
  MorphingDialog,
  MorphingDialogTrigger,
  MorphingDialogContainer,
  MorphingDialogContent,
  MorphingDialogClose,
  MorphingDialogTitle,
  MorphingDialogSubtitle,
  MorphingDialogDescription,
  MorphingDialogImage,
}
