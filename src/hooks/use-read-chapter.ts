import { useCallback, useSyncExternalStore } from 'react'

const CHANGE_EVENT = 'abhyaas:read-change'

const storageKey = (topicSlug: string, chapterId: string) => `abhyaas:read:${topicSlug}:${chapterId}`

const subscribe = (onChange: () => void) => {
  window.addEventListener('storage', onChange)
  window.addEventListener(CHANGE_EVENT, onChange)

  return () => {
    window.removeEventListener('storage', onChange)
    window.removeEventListener(CHANGE_EVENT, onChange)
  }
}

const readStorage = (key: string) => {
  try {
    return localStorage.getItem(key) !== null
  } catch {
    return false
  }
}

export const useReadChapter = (topicSlug: string, chapterId: string) => {
  const key = storageKey(topicSlug, chapterId)

  const isRead = useSyncExternalStore(
    subscribe,
    () => readStorage(key),
    () => false
  )

  const setRead = useCallback(
    (read: boolean) => {
      try {
        if (read) localStorage.setItem(key, '1')
        else localStorage.removeItem(key)
      } catch {
        return false
      }

      window.dispatchEvent(new Event(CHANGE_EVENT))

      return true
    },
    [key]
  )

  return { isRead, setRead }
}
