import { Vec, type Editor, type TLShapeId, type VecLike } from 'tldraw'

const GLIDE_FRAMES = 12
const FRAME_MS = 25

// The pause a step waits when its call passes none; window.canvas.pause reads and sets it for the session
export const pauses = { default: 500 }

// On while a batch draws, so its steps land at once instead of one by one
const batching = { on: false }

const sleep = (ms: number) => new Promise((done) => setTimeout(done, ms))

// The cursor other tabs see follows this tab's pointer, which edits made through the API never move
const glideTo = async (editor: Editor, target: VecLike) => {
  const from = editor.inputs.getCurrentPagePoint().clone()

  for (let frame = 1; frame <= GLIDE_FRAMES; frame++) {
    editor.updatePointer({ point: editor.pageToScreen(Vec.Lrp(from, target, frame / GLIDE_FRAMES)), immediate: true })
    await sleep(FRAME_MS)
  }
}

// One visible step of a drawing: the cursor moves to where the change happens, the change lands, and the next step
// waits, so the user sees each one arrive instead of the whole drawing at once
export const stepOf =
  (editor: Editor) =>
  async (at: TLShapeId | VecLike | null, change: () => unknown, pause?: number) => {
    if (batching.on) {
      return change()
    }

    const target = typeof at === 'string' ? editor.getShapePageBounds(at)?.center : at

    if (target != null) {
      await glideTo(editor, target)
    }

    const result = change()

    await sleep(pause ?? pauses.default)

    return result
  }

// Runs a drawing the user reads only once it is finished: every step inside it lands at once
// A helper that batches its own drawing can run inside an outer batch, so the end of the inner one must not end the outer
export const batch = async <T>(draw: () => Promise<T> | T): Promise<T> => {
  const outer = batching.on

  batching.on = true

  try {
    return await draw()
  } finally {
    batching.on = outer
  }
}
