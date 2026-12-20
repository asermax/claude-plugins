import type { Editor } from 'tldraw'

export const isTyping = (editor: Editor) => {
  const active = document.activeElement as HTMLElement | null

  return editor.getEditingShapeId() != null || editor.getInstanceState().isChatting || active?.isContentEditable === true || active?.tagName === 'INPUT' || active?.tagName === 'TEXTAREA'
}
