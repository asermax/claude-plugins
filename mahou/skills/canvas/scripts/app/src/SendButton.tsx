import { useEffect, useState } from 'react'
import { FONT_SANS, INK } from './kit/theme'
import { pasteInstruction } from './pasteInstruction'
import { VoiceButton } from './VoiceButton'
import type { Editor } from 'tldraw'

const notify = () => void fetch('/api/notify', { method: 'POST' })

type Props = { editor: Editor }

// The document is saved on every edit, so the click only tells the agent that a batch of edits is ready
export const SendButton = ({ editor }: Props) => {
  const [sent, setSent] = useState(false)
  const [pasted, setPasted] = useState('')

  const send = () => {
    notify()
    setSent(true)
    setTimeout(() => setSent(false), 1200)
  }

  // Ctrl+, (Cmd+, on a Mac) sends without leaving the keyboard, also while a sticky note is being edited
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== ',' || !(event.ctrlKey || event.metaKey)) return

      event.preventDefault()
      event.stopPropagation()
      send()
    }

    window.addEventListener('keydown', onKeyDown, { capture: true })

    return () => window.removeEventListener('keydown', onKeyDown, { capture: true })
  }, [])

  useEffect(
    () =>
      pasteInstruction(editor, (text) => {
        setPasted(text)
        setTimeout(() => setPasted(''), 2500)
      }),
    [editor],
  )

  return (
    <div style={{ position: 'fixed', bottom: 4, right: 4, zIndex: 400, display: 'flex', alignItems: 'center', gap: 10, fontFamily: FONT_SANS }}>
      <span style={{ fontSize: 12, color: '#666', maxWidth: 235, textAlign: 'right' }}>Put a sticky note on what to change, or draw an arrow from it, then send (Ctrl+,). Hold the mic (Ctrl+.) or paste text to give an instruction.</span>
      <VoiceButton editor={editor} />
      <button onClick={send} style={{ padding: '6px 12px', borderRadius: 8, border: `2px solid ${INK}`, background: sent ? '#d3f9d8' : '#fff3bf', fontFamily: FONT_SANS, cursor: 'pointer' }}>
        {sent ? 'Sent' : 'Send to Agent'}
      </button>
      {pasted === '' ? null : (
        <div style={{ position: 'absolute', right: 0, bottom: 'calc(100% + 8px)', width: 320, maxHeight: 160, overflow: 'hidden', padding: '6px 10px', borderRadius: 8, border: `1.5px solid ${INK}`, background: '#d3f9d8', fontSize: 12, color: INK, whiteSpace: 'pre-wrap' }}>
          Sent to Agent: {pasted}
        </div>
      )}
    </div>
  )
}
