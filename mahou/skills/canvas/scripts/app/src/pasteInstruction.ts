import type { Editor } from 'tldraw'
import { isTyping } from './isTyping'
import { labelShapes } from './shapeLabels'

const TLDRAW_CONTENT = '<div data-tldraw'

// Text pasted onto the canvas, outside a text being edited, is an instruction to the agent: the toolbar's text tool already
// places text, and a dictation app pastes its transcript wherever the focus is. Runs in the capture phase, ahead of tldraw's
// own paste listener on the document
export const pasteInstruction = (editor: Editor, onSent: (text: string) => void) => {
  const onPaste = (event: ClipboardEvent) => {
    const data = event.clipboardData

    if (data == null || data.files.length > 0 || isTyping(editor)) return

    const text = data.getData('text/plain').trim()

    // Shapes copied from a canvas travel as tldraw's own markup, and keep pasting as shapes
    if (text === '' || text.includes(TLDRAW_CONTENT) || data.getData('text/html').includes(TLDRAW_CONTENT)) return

    event.preventDefault()
    event.stopPropagation()

    const point = editor.inputs.currentPagePoint

    void fetch('/api/notify', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        paste: text,
        selected: labelShapes(editor, editor.getSelectedShapes()),
        at: labelShapes(editor, editor.getShapesAtPoint(point, { hitInside: true })),
        point: { x: Math.round(point.x), y: Math.round(point.y) },
      }),
    })

    onSent(text)
  }

  window.addEventListener('paste', onPaste, { capture: true })

  return () => window.removeEventListener('paste', onPaste, { capture: true })
}
