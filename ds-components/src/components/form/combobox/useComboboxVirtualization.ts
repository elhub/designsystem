import { type UIEvent, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { type OptionEntry } from './combobox-entry-utils'

const LIST_HEIGHT = 290
const OVERSCAN = 3
const OPTION_HEIGHT = { small: 32, medium: 44, large: 44 }
const OPTION_WITH_DESCRIPTION_HEIGHT = { small: 48, medium: 64, large: 64 }

const findFirstOffsetIndex = (offsets: number[], isAfter: (offset: number) => boolean) => {
  let low = 0
  let high = offsets.length
  while (low < high) {
    const middle = Math.floor((low + high) / 2)
    if (isAfter(offsets[middle])) {
      high = middle
    } else {
      low = middle + 1
    }
  }
  return low
}

const useComboboxVirtualization = (
  entries: OptionEntry[],
  size: 'small' | 'medium' | 'large' | undefined,
  activeIndex: number,
  isOpen: boolean,
  selectedIndex: number
) => {
  const [listElement, setListElement] = useState<HTMLDivElement | null>(null)
  const listRef = useCallback((element: HTMLDivElement | null) => setListElement(element), [])
  const wasOpen = useRef(false)
  const [scrollTop, setScrollTop] = useState(0)
  const sizeKey = size === 'small' || size === 'large' ? size : 'medium'
  const optionOffsets = useMemo(() => {
    const offsets = [0]
    entries.forEach(({ option }, index) => {
      const height = option.description ? OPTION_WITH_DESCRIPTION_HEIGHT[sizeKey] : OPTION_HEIGHT[sizeKey]
      offsets.push(offsets[index] + height)
    })
    return offsets
  }, [entries, sizeKey])
  const listStart = Math.max(
    0,
    findFirstOffsetIndex(optionOffsets, (offset) => offset > scrollTop) - 1 - OVERSCAN
  )
  const listEnd = Math.min(
    entries.length,
    findFirstOffsetIndex(optionOffsets, (offset) => offset >= scrollTop + LIST_HEIGHT) + OVERSCAN
  )

  useLayoutEffect(() => {
    if (!isOpen) {
      wasOpen.current = false
      return
    }

    const element = listElement
    if (!element) {
      return
    }

    const viewportHeight = element.clientHeight || LIST_HEIGHT
    const maxScrollTop = Math.max(0, optionOffsets[entries.length] - viewportHeight)
    let nextScrollTop = Math.min(scrollTop, maxScrollTop)
    if (!wasOpen.current && selectedIndex >= 0 && selectedIndex < entries.length) {
      const selectedTop = optionOffsets[selectedIndex]
      const selectedBottom = optionOffsets[selectedIndex + 1]
      if (selectedTop < nextScrollTop) {
        nextScrollTop = selectedTop
      } else if (selectedBottom > nextScrollTop + viewportHeight) {
        nextScrollTop = selectedBottom - viewportHeight
      }
    }
    wasOpen.current = true

    nextScrollTop = Math.max(0, Math.min(nextScrollTop, maxScrollTop))
    if (element.scrollTop !== nextScrollTop) {
      element.scrollTop = nextScrollTop
    }
    if (scrollTop !== nextScrollTop) {
      setScrollTop(nextScrollTop)
    }
  }, [entries.length, isOpen, listElement, optionOffsets, scrollTop, selectedIndex])

  useEffect(() => {
    if (activeIndex < 0 || activeIndex >= entries.length || !listElement) {
      return
    }
    const element = listElement
    const itemTop = optionOffsets[activeIndex]
    const itemBottom = optionOffsets[activeIndex + 1]
    if (itemTop < element.scrollTop) {
      element.scrollTop = itemTop
      setScrollTop(itemTop)
    } else if (itemBottom > element.scrollTop + (element.clientHeight || LIST_HEIGHT)) {
      const nextScrollTop = itemBottom - (element.clientHeight || LIST_HEIGHT)
      element.scrollTop = nextScrollTop
      setScrollTop(nextScrollTop)
    }
  }, [activeIndex, entries.length, listElement, optionOffsets])

  const handleScroll = (event: UIEvent<HTMLDivElement>) => {
    setScrollTop(event.currentTarget.scrollTop)
  }

  return { handleScroll, listEnd, listRef, listStart, optionOffsets }
}

export default useComboboxVirtualization
