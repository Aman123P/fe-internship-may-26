import { useEffect, useRef, useState } from 'react'
import type { Item } from '../types'
import { searchItems } from '../services/mockApi'

export interface UseSearchReturn {
  query: string
  setQuery: (q: string) => void
  results: Item[]
  isLoading: boolean
  error: string | null
}

export function useSearch(): UseSearchReturn {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<Item[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const requestIdRef = useRef(0)

  useEffect(() => {
    let isActive = true
    const requestId = ++requestIdRef.current

    const timeoutId = window.setTimeout(() => {
      setIsLoading(true)
      setError(null)

      searchItems(query)
        .then(items => {
          if (isActive && requestId === requestIdRef.current) {
            setResults(items)
          }
        })
        .catch(err => {
          if (isActive && requestId === requestIdRef.current) {
            setError(err instanceof Error ? err.message : 'Unable to search items.')
            setResults([])
          }
        })
        .finally(() => {
          if (isActive && requestId === requestIdRef.current) {
            setIsLoading(false)
          }
        })
    }, 300)

    return () => {
      isActive = false
      window.clearTimeout(timeoutId)
    }
  }, [query])

  return { query, setQuery, results, isLoading, error }
}
