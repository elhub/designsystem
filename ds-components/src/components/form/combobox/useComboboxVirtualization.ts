import { type UIEvent, useEffect, useMemo, useRef, useState } from 'react'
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
  activeIndex: number
) => {
  const listRef = useRef<HTMLDivElement>(null)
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

  useEffect(() => {
    if (activeIndex < 0 || activeIndex >= entries.length || !listRef.current) {
      return
    }
    const element = listRef.current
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
  }, [activeIndex, entries.length, optionOffsets])

  const handleScroll = (event: UIEvent<HTMLDivElement>) => {
    setScrollTop(event.currentTarget.scrollTop)
  }

  return { handleScroll, listEnd, listRef, listStart, optionOffsets }
}

export default useComboboxVirtualization
