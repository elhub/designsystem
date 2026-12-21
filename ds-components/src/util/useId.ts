import { useId as useReactId } from 'react'

/**
 *
 * @example <div id={useId()} />
 * @param idOverride
 * @returns {string}
 */
export function useId(idOverride?: string): string {
  const reactId = useReactId()
  return idOverride ?? reactId
}
