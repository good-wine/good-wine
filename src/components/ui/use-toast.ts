'use client'

import * as React from 'react'

type ToastAction = {
  label: string
  onClick: () => void
}

type ToastVariant = 'default' | 'destructive' | 'warning' | 'success'

type ToastContent = {
  id: string
  title?: string
  description?: string
  variant?: ToastVariant
  action?: ToastAction
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

type ToastInput = Omit<ToastContent, 'id' | 'open'>

const TOAST_LIMIT = 5
const TOAST_REMOVE_DELAY = 5000

let count = 0
function genId() {
  count = (count + 1) % Number.MAX_SAFE_INTEGER
  return count.toString()
}

type State = {
  toasts: ToastContent[]
}

type Action =
  | { type: 'ADD_TOAST'; toast: ToastContent }
  | { type: 'UPDATE_TOAST'; id: string; partial: Partial<ToastContent> }
  | { type: 'DISMISS_TOAST'; id?: string }
  | { type: 'REMOVE_TOAST'; id?: string }

const toastTimeouts = new Map<string, ReturnType<typeof setTimeout>>()

const addToRemoveQueue = (toastId: string) => {
  if (toastTimeouts.has(toastId)) return
  const timeout = setTimeout(() => {
    toastTimeouts.delete(toastId)
    dispatch({ type: 'REMOVE_TOAST', id: toastId })
  }, TOAST_REMOVE_DELAY)
  toastTimeouts.set(toastId, timeout)
}

const reducer = (state: State, action: Action): State => {
  switch (action.type) {
    case 'ADD_TOAST':
      return {
        ...state,
        toasts: [action.toast, ...state.toasts].slice(0, TOAST_LIMIT),
      }
    case 'UPDATE_TOAST':
      return {
        ...state,
        toasts: state.toasts.map((t) => (t.id === action.id ? { ...t, ...action.partial } : t)),
      }
    case 'DISMISS_TOAST': {
      const { id } = action
      if (id) {
        addToRemoveQueue(id)
      } else {
        state.toasts.forEach((t) => addToRemoveQueue(t.id))
      }
      return {
        ...state,
        toasts: state.toasts.map((t) => (t.id === id || !id ? { ...t, open: false } : t)),
      }
    }
    case 'REMOVE_TOAST':
      if (action.id === undefined) return { ...state, toasts: [] }
      return {
        ...state,
        toasts: state.toasts.filter((t) => t.id !== action.id),
      }
  }
}

const listeners: Array<(state: State) => void> = []
let memoryState: State = { toasts: [] }

function dispatch(action: Action) {
  memoryState = reducer(memoryState, action)
  listeners.forEach((listener) => listener(memoryState))
}

function toast({ ...props }: ToastInput) {
  const id = genId()

  const update = (partial: Partial<ToastContent>) => dispatch({ type: 'UPDATE_TOAST', id, partial })
  const dismiss = () => dispatch({ type: 'DISMISS_TOAST', id })

  dispatch({
    type: 'ADD_TOAST',
    toast: {
      ...props,
      id,
      open: true,
      onOpenChange: (open) => {
        if (!open) dismiss()
      },
    },
  })

  return { id, dismiss, update }
}

function useToast() {
  const [state, setState] = React.useState<State>(memoryState)

  React.useEffect(() => {
    listeners.push(setState)
    return () => {
      const index = listeners.indexOf(setState)
      if (index > -1) listeners.splice(index, 1)
    }
  }, [])

  return {
    ...state,
    toast,
    dismiss: (id?: string) => dispatch({ type: 'DISMISS_TOAST', id }),
  }
}

export { useToast, toast }
export type { ToastContent, ToastInput, ToastVariant, ToastAction }
