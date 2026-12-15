import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { type ComboboxOption, type ComboboxProps } from './types'
import { isPartOfText, isSameOption, type OptionEntry } from './combobox-entry-utils'
import useComboboxOptions from './useComboboxOptions'
import useComboboxVirtualization from './useComboboxVirtualization'

const useCombobox = (props: ComboboxProps, size: ComboboxProps['size']) => {
  const { disabled = false } = props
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
    preserveSearchTermForCompletion,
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
  const isOpen = internalIsListOpen && !disabled
  const [hasFocusWithin, setHasFocusWithin] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const wrapperRef = useRef<HTMLDivElement>(null)
  const [activeIndex, setActiveIndex] = useState(-1)
  const selectedIndex =
    !isMultiSelect && selectedEntries[0]
      ? displayedEntries.findIndex((entry) => isSameOption(entry.option, selectedEntries[0].option))
      : -1
  const previousSearchTerm = useRef(searchTerm)
  const pendingAutocomplete = useRef<{ inputValue: string; completedValue: string } | null>(null)
  const { handleScroll, listEnd, listRef, listStart, optionOffsets } = useComboboxVirtualization(
    displayedEntries,
    size,
    activeIndex,
    isOpen,
    selectedIndex
  )

  const setInputValue = useCallback(
    (nextValue: string) => {
      setInternalInputValue(nextValue)
      setSearchTerm(nextValue)
    },
    [setInternalInputValue, setSearchTerm]
  )

  const handleOpenChange = useCallback(
    (open: boolean) => {
      const nextOpen = open && !disabled
      setInternalIsListOpen(nextOpen)
      if (!nextOpen) {
        setActiveIndex(-1)
      }
    },
    [disabled]
  )

  useEffect(() => {
    if (disabled) {
      setInternalIsListOpen(false)
      setActiveIndex(-1)
    }
  }, [disabled])

  useLayoutEffect(() => {
    setActiveIndex(-1)
  }, [displayedEntries])

  useLayoutEffect(() => {
    const previousValue = previousSearchTerm.current
    previousSearchTerm.current = searchTerm

    if (
      !shouldAutocomplete ||
      searchTerm.trim() === '' ||
      previousValue.length >= searchTerm.length ||
      matchedEntries.length === 0
    ) {
      return
    }

    const firstMatch = matchedEntries[0].option.label
    if (!isPartOfText(searchTerm, firstMatch) || firstMatch.length <= searchTerm.length) {
      return
    }

    const completedValue = `${searchTerm}${firstMatch.substring(searchTerm.length)}`
    pendingAutocomplete.current = { inputValue: searchTerm, completedValue }
    if (value === undefined) {
      setInternalInputValue(completedValue)
    } else {
      preserveSearchTermForCompletion(searchTerm, completedValue)
      onChange?.(null, completedValue)
    }
  }, [
    matchedEntries,
    onChange,
    preserveSearchTermForCompletion,
    searchTerm,
    setInternalInputValue,
    shouldAutocomplete,
    value
  ])

  useLayoutEffect(() => {
    const pending = pendingAutocomplete.current
    if (!pending) {
      return
    }

    if (inputValue === pending.completedValue && inputRef.current) {
      inputRef.current.setSelectionRange(pending.inputValue.length, pending.completedValue.length)
      pendingAutocomplete.current = null
    } else if (searchTerm !== pending.inputValue) {
      pendingAutocomplete.current = null
    }
  }, [inputValue, searchTerm])

  const clearInput = useCallback(
    (event: React.MouseEvent<HTMLElement> | React.KeyboardEvent<HTMLElement> | null) => {
      if (event) {
        onClear?.(event)
      }
      onChange?.(null, '')
      setInputValue('')
      inputRef.current?.focus()
    },
    [onChange, onClear, setInputValue]
  )

  const handleSelectionChange = (nextValue: OptionEntry | OptionEntry[] | null) => {
    if (disabled) {
      return
    }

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
    setActiveIndex(-1)
    if (value === undefined) {
      setInternalInputValue(nextValue)
    }
    setSearchTerm(nextValue)
    if (nextValue !== '') {
      handleOpenChange(true)
    }
    onChange?.(event)
  }

  const findEnabledIndex = (startIndex: number, direction: 1 | -1) => {
    for (let index = startIndex; index >= 0 && index < displayedEntries.length; index += direction) {
      const entry = displayedEntries[index]
      const isSelected = selectedEntries.some((selected) => isSameOption(selected.option, entry.option))
      if (!isLimitReached || isSelected) {
        return index
      }
    }
    return -1
  }

  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event)
    if (event.defaultPrevented || disabled) {
      return
    }
    if (event.key === 'ArrowDown') {
      const { selectionEnd, selectionStart } = event.currentTarget
      if (selectionStart === inputValue.length && selectionEnd === selectionStart) {
        event.preventDefault()
        handleOpenChange(true)
        setActiveIndex((currentIndex) => {
          const startIndex = currentIndex < 0 ? 0 : currentIndex + 1
          const nextIndex = findEnabledIndex(startIndex, 1)
          return nextIndex >= 0 ? nextIndex : currentIndex
        })
      }
    } else if (event.key === 'ArrowUp') {
      if (isOpen && activeIndex >= 0) {
        event.preventDefault()
        if (activeIndex === 0) {
          handleOpenChange(false)
          setActiveIndex(-1)
        } else {
          setActiveIndex((currentIndex) => findEnabledIndex(currentIndex - 1, -1))
        }
      }
    } else if (event.key === 'Home') {
      if (isOpen) {
        handleOpenChange(false)
        setActiveIndex(-1)
      }
    } else if (event.key === 'End') {
      if (isOpen) {
        setActiveIndex(findEnabledIndex(displayedEntries.length - 1, -1))
      }
    } else if (event.key === 'Enter') {
      let entry: OptionEntry | undefined
      if (activeIndex >= 0) {
        entry = displayedEntries[activeIndex]
      } else if (isOpen && searchTerm.trim() !== '') {
        const [firstMatch] = matchedEntries
        const firstMatchLabel = firstMatch?.option.label
        const completedValue =
          firstMatchLabel &&
          isPartOfText(searchTerm, firstMatchLabel) &&
          firstMatchLabel.length > searchTerm.length
            ? `${searchTerm}${firstMatchLabel.substring(searchTerm.length)}`
            : undefined
        const inlineCompletion = shouldAutocomplete && completedValue === inputValue ? firstMatch : undefined

        if (inlineCompletion) {
          entry = inlineCompletion
        } else if (allowNewValues && isValueNew) {
          entry = newOptionEntry
        } else if (shouldAutocomplete) {
          entry = firstMatch
        }
      }

      if (entry) {
        const isSelected = selectedEntries.some((selected) => isSameOption(selected.option, entry.option))
        if (!isLimitReached || isSelected) {
          event.preventDefault()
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
      clearInput(event)
      handleOpenChange(false)
    }
  }

  const handleOptionHighlight = (index: number) => {
    setActiveIndex(index)
  }

  return {
    activeIndex,
    clearInput,
    displayedEntries,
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
