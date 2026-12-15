import { type BaseUIEvent } from '@base-ui/react/types'
import React, { useCallback, useRef, useState } from 'react'
import { type ComboboxOption, type ComboboxProps } from './types'
import { isPartOfText, isSameOption, type OptionEntry } from './combobox-entry-utils'
import useComboboxOptions from './useComboboxOptions'
import useComboboxVirtualization from './useComboboxVirtualization'

const useCombobox = (props: ComboboxProps, size: ComboboxProps['size']) => {
  const {
    allowNewValues,
    allEntries,
    displayedEntries,
    externalSelection,
    inputValue,
    isLimitReached,
    isValueNew,
    matchedEntries,
    newOptionEntry,
    remainingSelectedCount,
    searchTerm,
    selectedEntries,
    selectedOption,
    selectedOptions,
    setCustomOptions,
    setInternalInputValue,
    setSearchTerm,
    updateInternalSelection,
    value,
    visibleSelectedOptions
  } = useComboboxOptions(props)
  const {
    isMultiSelect = false,
    onBlur,
    onChange,
    onClear,
    onKeyDown,
    onToggleSelected,
    shouldAutocomplete = false
  } = props
  const [internalIsListOpen, setInternalIsListOpen] = useState(false)
  const isOpen = internalIsListOpen
  const [hasFocusWithin, setHasFocusWithin] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const wrapperRef = useRef<HTMLDivElement>(null)
  const [activeIndex, setActiveIndex] = useState(-1)
  const { handleScroll, listEnd, listRef, listStart, optionOffsets } = useComboboxVirtualization(
    displayedEntries,
    size,
    activeIndex
  )

  const setInputValue = useCallback(
    (nextValue: string) => {
      setInternalInputValue(nextValue)
      setSearchTerm(nextValue)
    },
    [setInternalInputValue, setSearchTerm]
  )

  const handleOpenChange = useCallback((open: boolean) => {
    setInternalIsListOpen(open)
  }, [])

  const clearInput = useCallback(
    (event: React.MouseEvent<HTMLElement> | React.KeyboardEvent<HTMLElement> | null) => {
      if (event) {
        onClear?.(event)
      }
      onChange?.(null, '')
      setInputValue('')
    },
    [onChange, onClear, setInputValue]
  )

  const handleSelectionChange = (nextValue: OptionEntry | OptionEntry[] | null) => {
    let nextEntries: OptionEntry[]
    if (Array.isArray(nextValue)) {
      nextEntries = nextValue
    } else {
      nextEntries = nextValue ? [nextValue] : []
    }
    const removedEntries = selectedEntries.filter(
      (entry) => !nextEntries.some((nextEntry) => isSameOption(nextEntry.option, entry.option))
    )
    const addedEntries = nextEntries.filter(
      (entry) => !selectedEntries.some((selectedEntry) => isSameOption(selectedEntry.option, entry.option))
    )

    inputRef.current?.focus()

    if (externalSelection === undefined) {
      updateInternalSelection(nextEntries)
    } else {
      for (const entry of addedEntries) {
        if (entry.isCustom && allowNewValues) {
          setCustomOptions((current) =>
            current.some((option) => isSameOption(option, entry.option))
              ? current
              : [...current, entry.option]
          )
        }
      }
      for (const entry of removedEntries) {
        if (entry.isCustom) {
          setCustomOptions((current) => current.filter((option) => !isSameOption(option, entry.option)))
        }
      }
    }

    if (isMultiSelect) {
      removedEntries.forEach((entry) => onToggleSelected?.(entry.option.value, false, entry.isCustom))
      addedEntries.forEach((entry) => onToggleSelected?.(entry.option.value, true, entry.isCustom))
      clearInput(null)
    } else if (nextEntries[0]) {
      const [selectedEntry] = nextEntries
      if (addedEntries.length > 0) {
        onToggleSelected?.(selectedEntry.option.value, true, selectedEntry.isCustom)
      } else if (removedEntries.length > 0) {
        const [removedEntry] = removedEntries
        onToggleSelected?.(removedEntry.option.value, false, removedEntry.isCustom)
      }
      setInputValue(selectedEntry.option.label)
      setSearchTerm('')
      if (value !== undefined) {
        onChange?.(null, selectedEntry.option.label)
      }
      handleOpenChange(false)
    } else if (removedEntries.length > 0) {
      onToggleSelected?.(removedEntries[0].option.value, false, removedEntries[0].isCustom)
      setInputValue('')
      if (value !== undefined) {
        onChange?.(null, '')
      }
    }
  }

  const removeSelectedOption = (option: ComboboxOption) => {
    const nextEntries = selectedEntries.filter((entry) => !isSameOption(entry.option, option))
    const selectedEntry = selectedEntries.find((entry) => isSameOption(entry.option, option))
    if (externalSelection === undefined) {
      updateInternalSelection(nextEntries)
    }
    onToggleSelected?.(option.value, false, selectedEntry?.isCustom ?? false)
    inputRef.current?.focus()
  }

  const handleBlur = (event: React.FocusEvent<HTMLInputElement>) => {
    onBlur?.(event)
    if (wrapperRef.current?.contains(event.relatedTarget as Node | null)) {
      return
    }

    const query = event.currentTarget.value.trim()
    const hasMatchingOption =
      query !== '' &&
      allEntries.some(
        ({ option }) => isPartOfText(query, option.label) || isPartOfText(query, option.description)
      )
    if (!hasMatchingOption) {
      const restoredValue = isMultiSelect ? '' : (selectedOption?.label ?? '')
      setInternalInputValue(restoredValue)
      setSearchTerm('')
      if (value !== undefined) {
        onChange?.(null, restoredValue)
      }
    }
    handleOpenChange(false)
  }

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const nextValue = event.currentTarget.value
    if (value === undefined) {
      setInternalInputValue(nextValue)
    }
    setSearchTerm(nextValue)
    if (nextValue !== '') {
      handleOpenChange(true)
    }
    onChange?.(event)
  }

  const handleInputKeyDown = (event: BaseUIEvent<React.KeyboardEvent<HTMLInputElement>>) => {
    onKeyDown?.(event)
    if (event.defaultPrevented) {
      event.preventBaseUIHandler()
      return
    }
    if (event.key === 'Home') {
      event.preventDefault()
      event.preventBaseUIHandler()
      handleOpenChange(false)
      setActiveIndex(-1)
    } else if (event.key === 'End') {
      event.preventDefault()
      event.preventBaseUIHandler()
      handleOpenChange(true)
      setActiveIndex(displayedEntries.length - 1)
    } else if (event.key === 'Enter') {
      let entry: OptionEntry | undefined
      if (activeIndex >= 0) {
        entry = displayedEntries[activeIndex]
      } else if (allowNewValues && isValueNew) {
        entry = newOptionEntry
      } else if (shouldAutocomplete) {
        const [firstMatch] = matchedEntries
        entry = firstMatch
      }

      if (entry) {
        const isSelected = selectedEntries.some((selected) => isSameOption(selected.option, entry.option))
        if (!isLimitReached || isSelected) {
          event.preventDefault()
          event.preventBaseUIHandler()
          let nextEntries: OptionEntry[]
          if (isMultiSelect) {
            nextEntries = isSelected
              ? selectedEntries.filter((selected) => !isSameOption(selected.option, entry.option))
              : [...selectedEntries, entry]
          } else if (isSelected) {
            nextEntries = []
          } else {
            nextEntries = [entry]
          }
          handleSelectionChange(nextEntries)
        }
      }
    } else if (event.key === 'Backspace' && isMultiSelect && inputValue === '') {
      const [lastOption] = selectedOptions.slice(-1)
      if (lastOption) {
        removeSelectedOption(lastOption)
      }
    } else if (event.key === 'Escape') {
      event.preventDefault()
      event.preventBaseUIHandler()
      clearInput(event)
      handleOpenChange(false)
    }
  }

  const handleOptionHighlight = (entry: OptionEntry | undefined) => {
    setActiveIndex(entry ? displayedEntries.findIndex((candidate) => candidate.key === entry.key) : -1)
  }

  const handleBaseInputValueChange = (nextValue: string, eventDetails: { reason: string }) => {
    if (value === undefined) {
      setInternalInputValue(nextValue)
    }
    if (eventDetails.reason !== 'item-press' && eventDetails.reason !== 'list-navigation') {
      setSearchTerm(nextValue)
    }
  }

  return {
    activeIndex,
    clearInput,
    displayedEntries,
    handleBaseInputValueChange,
    handleBlur,
    handleInputChange,
    handleInputKeyDown,
    handleOpenChange,
    handleOptionHighlight,
    handleSelectionChange,
    handleScroll,
    hasFocusWithin,
    inputRef,
    inputValue,
    isLimitReached,
    isOpen,
    listEnd,
    listRef,
    listStart,
    matchedEntries,
    optionOffsets,
    remainingSelectedCount,
    removeSelectedOption,
    searchTerm,
    selectedEntries,
    selectedEntryForSingle: selectedEntries[0],
    selectedOptions,
    setHasFocusWithin,
    visibleSelectedOptions,
    wrapperRef
  }
}

export default useCombobox
