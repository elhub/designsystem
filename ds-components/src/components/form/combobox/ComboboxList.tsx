import cl from 'clsx'
import React, { useMemo } from 'react'
import { IconValidationCheck } from '@elhub/ds-icons'
import { BodyText } from '../../typography'
import { isSameOption, type OptionEntry } from './combobox-entry-utils'

interface ComboboxListProps {
  activeIndex: number
  entries: OptionEntry[]
  id: string
  isMultiSelect: boolean
  isLimitReached: boolean
  listClassName?: string
  listEnd: number
  listRef: React.Ref<HTMLDivElement>
  listStart: number
  onScroll: (event: React.UIEvent<HTMLDivElement>) => void
  optionOffsets: number[]
  selectedEntries: OptionEntry[]
  onHighlight: (index: number) => void
  onSelect: (entry: OptionEntry) => void
  size: 'small' | 'medium' | 'large' | undefined
}

const ComboboxList = ({
  activeIndex,
  entries,
  id,
  isMultiSelect,
  isLimitReached,
  listClassName,
  listEnd,
  listRef,
  listStart,
  onScroll,
  optionOffsets,
  selectedEntries,
  onHighlight,
  onSelect,
  size
}: ComboboxListProps) => {
  const entriesWithKeys = useMemo(() => {
    const keyOccurrences = new Map<string, number>()
    return entries.map((entry, index) => {
      const occurrence = keyOccurrences.get(entry.key) ?? 0
      keyOccurrences.set(entry.key, occurrence + 1)
      return { entry, index, renderKey: `${entry.key}-${occurrence}` }
    })
  }, [entries])
  const visibleEntries = useMemo(() => {
    const visible = entriesWithKeys.slice(listStart, listEnd)
    if (
      activeIndex >= 0 &&
      activeIndex < entriesWithKeys.length &&
      (activeIndex < listStart || activeIndex >= listEnd)
    ) {
      visible.push(entriesWithKeys[activeIndex])
      visible.sort((first, second) => first.index - second.index)
    }
    return visible
  }, [activeIndex, entriesWithKeys, listEnd, listStart])

  return (
    <div
      ref={listRef}
      id={`${id}-listbox`}
      role='listbox'
      aria-multiselectable={isMultiSelect || undefined}
      className={cl('eds-combobox__list--virtualized', listClassName)}
      onScroll={onScroll}
    >
      <div className='eds-combobox__list-spacer' style={{ height: optionOffsets[entries.length] }}>
        {visibleEntries.map(({ entry, index, renderKey }) => {
          const isSelected = selectedEntries.some((selected) => isSameOption(selected.option, entry.option))
          const isDisabledOption = isLimitReached && !isSelected
          const hasDescription = Boolean(entry.option.description)
          const optionId = `${id}-${index}`
          const labelId = `${optionId}-label`
          const descriptionId = `${optionId}-description`
          const itemTop = optionOffsets[index]
          return (
            <div
              key={renderKey}
              id={optionId}
              role='option'
              aria-selected={isSelected}
              aria-disabled={isDisabledOption || undefined}
              aria-posinset={index + 1}
              aria-setsize={entries.length}
              aria-labelledby={hasDescription ? labelId : undefined}
              aria-describedby={hasDescription ? descriptionId : undefined}
              className={cl(
                'eds-combobox__list-item',
                'eds-combobox__item',
                isDisabledOption && 'eds-combobox__list-item--disabled',
                entry.isCustom && 'eds-combobox__list-item--new-option',
                isSelected && 'eds-combobox__list-item--selected',
                activeIndex === index && 'eds-combobox__list-item--focus',
                index === entries.length - 1 && 'eds-combobox__list-item--last'
              )}
              data-highlighted={activeIndex === index || undefined}
              data-selected={isSelected || undefined}
              data-disabled={isDisabledOption || undefined}
              tabIndex={-1}
              style={{
                height: optionOffsets[index + 1] - itemTop,
                transform: `translateY(${itemTop}px)`
              }}
              onMouseMove={() => onHighlight(index)}
              onPointerDown={(event) => event.preventDefault()}
              onClick={() => {
                if (!isDisabledOption) {
                  onSelect(entry)
                }
              }}
            >
              {hasDescription ? (
                <div className='eds-combobox__list-item-text'>
                  <BodyText size={size} id={labelId}>
                    {entry.option.label}
                  </BodyText>
                  <BodyText size='small' id={descriptionId} className='eds-combobox__list-item-description'>
                    {entry.option.description}
                  </BodyText>
                </div>
              ) : (
                <BodyText size={size}>{entry.option.label}</BodyText>
              )}
              {isSelected && (
                <IconValidationCheck size='small' color='var(--eds-semantic-text-inverted)' aria-hidden />
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default ComboboxList
