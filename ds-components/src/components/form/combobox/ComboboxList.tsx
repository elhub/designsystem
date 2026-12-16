import { Combobox as BaseUiCombobox } from '@base-ui/react/combobox'
import cl from 'clsx'
import React from 'react'
import { IconValidationCheck } from '@elhub/ds-icons'
import { BodyText } from '../../typography'
import { type ComboboxOption } from './types'
import { isSameOption, type OptionEntry } from './combobox-entry-utils'

interface ComboboxListProps {
  activeIndex: number
  entries: OptionEntry[]
  id: string | undefined
  isLimitReached: boolean
  listClassName?: string
  listEnd: number
  listRef: React.RefObject<HTMLDivElement | null>
  listStart: number
  onScroll: (event: React.UIEvent<HTMLDivElement>) => void
  optionOffsets: number[]
  selectedOptions: ComboboxOption[]
  size: 'small' | 'medium' | 'large' | undefined
}

const ComboboxList = ({
  activeIndex,
  entries,
  id,
  isLimitReached,
  listClassName,
  listEnd,
  listRef,
  listStart,
  onScroll,
  optionOffsets,
  selectedOptions,
  size
}: ComboboxListProps) => (
  <div ref={listRef} className='eds-combobox__list-viewport--virtualized' onScroll={onScroll}>
    <BaseUiCombobox.List
      className={cl('eds-combobox__list--virtualized', listClassName)}
      style={{ height: optionOffsets[entries.length] }}
    >
      {(entry: OptionEntry, index: number) => {
        if ((index < listStart || index >= listEnd) && index !== activeIndex) {
          return null
        }
        const isSelected = selectedOptions.some((option) => isSameOption(option, entry.option))
        const isDisabledOption = isLimitReached && !isSelected
        const hasDescription = Boolean(entry.option.description)
        const optionId = `${id}-${index}`
        const labelId = `${optionId}-label`
        const descriptionId = `${optionId}-description`
        const itemTop = optionOffsets[index]
        return (
          <BaseUiCombobox.Item
            key={entry.key}
            value={entry}
            index={index}
            disabled={isDisabledOption}
            aria-labelledby={hasDescription ? labelId : undefined}
            aria-describedby={hasDescription ? descriptionId : undefined}
            className={cl(
              'eds-combobox__list-item',
              'eds-combobox__item',
              entry.isCustom && 'eds-combobox__list-item--new-option',
              isSelected && 'eds-combobox__list-item--selected',
              activeIndex === index && 'eds-combobox__list-item--focus',
              index === entries.length - 1 && 'eds-combobox__list-item--last'
            )}
            style={{
              height: optionOffsets[index + 1] - itemTop,
              transform: `translateY(${itemTop}px)`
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
              <div className='eds-combobox__list-item-text'>
                <BodyText size={size}>{entry.option.label}</BodyText>
              </div>
            )}
            <BaseUiCombobox.ItemIndicator>
              <IconValidationCheck size='small' color='var(--eds-semantic-text-inverted)' aria-hidden />
            </BaseUiCombobox.ItemIndicator>
          </BaseUiCombobox.Item>
        )
      }}
    </BaseUiCombobox.List>
  </div>
)

export default ComboboxList
