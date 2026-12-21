import cl from 'clsx'
import type React from 'react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { IconValidationCheck } from '@elhub/ds-icons'
import { Loader } from '../../../loader'
import { BodyText } from '../../../typography'
import type { FormItemSize } from '../../form-item'
import { useInputContext } from '../Input/inputContext'
import { useSelectedOptionsContext } from '../SelectedOptions/SelectedOptionsContext'
import { isInList } from '../combobox-utils'
import type { ComboboxOption } from '../types'
import filteredOptionsUtil from './filtered-options-util'
import { useFilteredOptionsContext } from './filteredOptionsContext'

const LIST_HEIGHT = 290
const OVERSCAN = 3

const OPTION_HEIGHT: Record<FormItemSize, number> = { small: 32, medium: 44, large: 44 }
// A row with a description adds one line of small body text: 16px for a small combobox, 20px for medium and large.
const OPTION_WITH_DESCRIPTION_HEIGHT: Record<FormItemSize, number> = { small: 48, medium: 64, large: 64 }

// Returns the first index where isAfter(offsets[index]) is true, or offsets.length if there is none.
// The offsets are sorted, so isAfter must change from false to true only one time.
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

interface FilteredOptionsProps {
  className?: string
}

const FilteredOptions: React.FC<FilteredOptionsProps> = ({ className }) => {
  const { id, size } = useInputContext()
  const {
    allowNewValues,
    isLoading,
    isListOpen,
    filteredOptions,
    noResultsLabel,
    isMouseLastUsedInputDevice,
    setIsMouseLastUsedInputDevice,
    isValueNew,
    toggleIsListOpen,
    activeDecendantId,
    virtualFocus,
  } = useFilteredOptionsContext()
  const { isMultiSelect, selectedOptions, toggleOption, maxSelected } = useSelectedOptionsContext()
  const listRef = useRef<HTMLDivElement>(null)
  const optionsRef = useRef<HTMLUListElement>(null)
  const [scrollTop, setScrollTop] = useState(0)
  const [optionsOffset, setOptionsOffset] = useState(0)
  const sizeKey = size ?? 'medium'
  // optionOffsets[index] is the top of the option at index. The last entry is the total height.
  const optionOffsets = useMemo(() => {
    const offsets = [0]
    filteredOptions.forEach((option, index) => {
      const height = option.description ? OPTION_WITH_DESCRIPTION_HEIGHT[sizeKey] : OPTION_HEIGHT[sizeKey]
      offsets.push(offsets[index] + height)
    })
    return offsets
  }, [filteredOptions, sizeKey])
  const activeIndex = activeDecendantId ? filteredOptions.findIndex((_, index) => filteredOptionsUtil.getOptionId(id, index) === activeDecendantId) : -1
  const optionsScrollTop = Math.max(0, scrollTop - optionsOffset)
  const startIndex = Math.max(0, findFirstOffsetIndex(optionOffsets, (offset) => offset > optionsScrollTop) - 1 - OVERSCAN)
  const endIndex = Math.min(filteredOptions.length, findFirstOffsetIndex(optionOffsets, (offset) => offset >= optionsScrollTop + LIST_HEIGHT) + OVERSCAN)
  const visibleOptionEntries = useMemo(() => {
    const indices = Array.from({ length: endIndex - startIndex }, (_, index) => startIndex + index)
    if (activeIndex >= 0 && !indices.includes(activeIndex)) {
      indices.push(activeIndex)
    }
    return indices
      .sort((first, second) => first - second)
      .map((index) => ({
        index,
        option: filteredOptions[index],
      }))
  }, [activeIndex, endIndex, filteredOptions, startIndex])

  // biome-ignore lint/correctness/useExhaustiveDependencies: re-measure offsetTop when header state changes
  useEffect(() => {
    setOptionsOffset(optionsRef.current?.offsetTop ?? 0)
  }, [filteredOptions.length, isLoading, maxSelected?.isLimitReached])

  useEffect(() => {
    const element = listRef.current
    if (!element || activeIndex < 0) {
      return
    }
    const optionTop = (optionsRef.current?.offsetTop ?? 0) + optionOffsets[activeIndex]
    const optionBottom = (optionsRef.current?.offsetTop ?? 0) + optionOffsets[activeIndex + 1]
    const viewportHeight = element.clientHeight || LIST_HEIGHT
    if (optionTop < element.scrollTop) {
      element.scrollTop = optionTop
      setScrollTop(optionTop)
    } else if (optionBottom > element.scrollTop + viewportHeight) {
      const nextScrollTop = optionBottom - viewportHeight
      element.scrollTop = nextScrollTop
      setScrollTop(nextScrollTop)
    }
  }, [activeIndex, optionOffsets])

  const isDisabled = (option: ComboboxOption): boolean => !!maxSelected?.isLimitReached && !isInList(option.value, selectedOptions)

  const shouldRenderNonSelectables =
    maxSelected?.isLimitReached || // Render maxSelected message
    isLoading || // Render loading message
    (!isLoading && filteredOptions.length === 0) // Render no hits message

  const shouldRenderFilteredOptionsList =
    (allowNewValues && isValueNew && !maxSelected?.isLimitReached) || // Render add new option
    filteredOptions.length > 0 // Render filtered options

  return (
    <div
      className={cl(
        'eds-combobox__list',
        {
          'eds-combobox__list--closed': !isListOpen,
          'eds-combobox__list--with-hover': isMouseLastUsedInputDevice,
        },
        className,
      )}
      ref={listRef}
      id={filteredOptionsUtil.getFilteredOptionsId(id)}
      tabIndex={-1}
      onScroll={(event) => setScrollTop(event.currentTarget.scrollTop)}
    >
      {shouldRenderNonSelectables && (
        <div className="eds-combobox__list--non-selectables" role="status">
          {maxSelected?.isLimitReached && (
            <div className="eds-combobox__list-item--max-selected" id={filteredOptionsUtil.getMaxSelectedOptionsId(id)}>
              {maxSelected.message ?? `${selectedOptions.length} av ${maxSelected.limit} er valgt.`}
            </div>
          )}
          {isLoading && (
            <div className="eds-combobox__list-item--loading" id={filteredOptionsUtil.getIsLoadingId(id)}>
              <Loader />
            </div>
          )}
          {!isLoading && filteredOptions.length === 0 && (
            <div className="eds-combobox__list-item--no-options" id={filteredOptionsUtil.getNoHitsId(id)}>
              <BodyText size={size}>{noResultsLabel}</BodyText>
            </div>
          )}
        </div>
      )}

      {shouldRenderFilteredOptionsList && (
        <ul
          ref={optionsRef}
          // biome-ignore lint/a11y/noNoninteractiveElementToInteractiveRole: WAI-ARIA combobox listbox pattern
          role="listbox"
          className="eds-combobox__list-options eds-combobox__list-options--virtual"
          style={{ height: optionOffsets[filteredOptions.length] }}
        >
          {visibleOptionEntries.map(({ index, option }) => {
            const optionId = filteredOptionsUtil.getOptionId(id, index)
            const labelId = filteredOptionsUtil.getOptionLabelId(id, index)
            const descriptionId = filteredOptionsUtil.getOptionDescriptionId(id, index)
            const optionTop = optionOffsets[index]
            return (
              <li
                className={cl('eds-combobox__list-item', {
                  'eds-combobox__list-item--focus': activeDecendantId === optionId,
                  'eds-combobox__list-item--selected': isInList(option.value, selectedOptions),
                  'eds-combobox__list-item--last': index === filteredOptions.length - 1,
                })}
                data-no-focus={isDisabled(option) || undefined}
                id={optionId}
                key={`${option.label}-${index}`}
                style={{
                  height: optionOffsets[index + 1] - optionTop,
                  transform: `translateY(${optionTop}px)`,
                }}
                tabIndex={-1}
                onMouseMove={() => {
                  if (activeDecendantId !== optionId) {
                    virtualFocus.moveFocusToElement(optionId)
                    setIsMouseLastUsedInputDevice(true)
                  }
                }}
                onPointerUp={(event) => {
                  if (isDisabled(option)) {
                    return
                  }
                  toggleOption(option, event)
                  if (!isMultiSelect && !isInList(option.value, selectedOptions)) {
                    toggleIsListOpen(false)
                  }
                }}
                // biome-ignore lint/a11y/noNoninteractiveElementToInteractiveRole: WAI-ARIA combobox option pattern
                role="option"
                aria-selected={isInList(option.value, selectedOptions)}
                aria-disabled={isDisabled(option) || undefined}
                aria-posinset={index + 1}
                aria-setsize={filteredOptions.length}
                aria-labelledby={option.description ? labelId : undefined}
                aria-describedby={option.description ? descriptionId : undefined}
              >
                <>
                  {option.description ? (
                    <div className="eds-combobox__list-item-text">
                      <BodyText size={size} id={labelId}>
                        {option.label}
                      </BodyText>
                      <BodyText size="small" id={descriptionId} className="eds-combobox__list-item-description">
                        {option.description}
                      </BodyText>
                    </div>
                  ) : (
                    <BodyText size={size}>{option.label}</BodyText>
                  )}
                  {isInList(option.value, selectedOptions) && <IconValidationCheck size="small" color="var(--eds-semantic-text-inverted)" />}
                </>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

export default FilteredOptions
