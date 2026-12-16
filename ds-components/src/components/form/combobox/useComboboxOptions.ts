import { useCallback, useEffect, useMemo, useState } from 'react'
import { mapToComboboxOptionArray } from './combobox-utils'
import { type ComboboxOption, type ComboboxProps } from './types'
import {
  getOptionEntryKey,
  isPartOfText,
  isSameOption,
  normalizeText,
  type OptionEntry
} from './combobox-entry-utils'

const useComboboxOptions = (props: ComboboxProps) => {
  const {
    allowNewValues = false,
    defaultValue,
    filteredOptions: externalFilteredOptions,
    isMultiSelect = false,
    maxSelected,
    maxShown,
    options: externalOptions,
    selectedOptions: externalSelectedOptions,
    value
  } = props
  const optionList = useMemo(() => mapToComboboxOptionArray(externalOptions) ?? [], [externalOptions])
  const filteredOptionList = useMemo(
    () => mapToComboboxOptionArray(externalFilteredOptions),
    [externalFilteredOptions]
  )
  const externalSelection = useMemo(
    () => mapToComboboxOptionArray(externalSelectedOptions),
    [externalSelectedOptions]
  )
  const [customOptions, setCustomOptions] = useState<ComboboxOption[]>([])
  const [internalSelectedOptions, setInternalSelectedOptions] = useState<ComboboxOption[]>([])
  const selectedOptions = useMemo(
    () => externalSelection ?? [...customOptions, ...internalSelectedOptions],
    [customOptions, externalSelection, internalSelectedOptions]
  )
  const optionEntries = useMemo<OptionEntry[]>(
    () =>
      optionList.map((option, index) => ({
        key: getOptionEntryKey(option, index),
        option,
        isCustom: false
      })),
    [optionList]
  )
  const customEntries = useMemo<OptionEntry[]>(
    () =>
      customOptions.map((option, index) => ({
        key: getOptionEntryKey(option, index, 'custom'),
        option,
        isCustom: true
      })),
    [customOptions]
  )
  const allEntries = useMemo(() => [...customEntries, ...optionEntries], [customEntries, optionEntries])
  const findEntry = useCallback((option: ComboboxOption, entries: OptionEntry[], occurrence = 0) => {
    let matchCount = 0
    return entries.find((entry) => {
      if (!isSameOption(entry.option, option)) {
        return false
      }
      return matchCount++ === occurrence
    })
  }, [])
  const selectedEntries = useMemo(
    () =>
      selectedOptions.map((option, index) => {
        const existingEntry = findEntry(option, allEntries)
        if (existingEntry) {
          return existingEntry
        }

        return {
          key: getOptionEntryKey(option, index, 'selected'),
          option,
          isCustom:
            customOptions.some((candidate) => isSameOption(candidate, option)) ||
            (filteredOptionList === undefined &&
              !optionList.some((candidate) => isSameOption(candidate, option)))
        }
      }),
    [allEntries, customOptions, filteredOptionList, findEntry, optionList, selectedOptions]
  )
  const [selectedOption] = selectedOptions
  const [internalInputValue, setInternalInputValue] = useState(defaultValue ?? '')
  const inputValue = value === undefined ? internalInputValue : value
  const initialInputValue = value ?? defaultValue ?? ''
  const [searchTerm, setSearchTerm] = useState(
    !isMultiSelect && initialInputValue === selectedOption?.label ? '' : initialInputValue
  )

  useEffect(() => {
    if (value !== undefined) {
      setSearchTerm(!isMultiSelect && value === selectedOption?.label ? '' : value)
    }
  }, [isMultiSelect, selectedOption?.label, value])

  useEffect(() => {
    if (!isMultiSelect && selectedOption && value === undefined) {
      setInternalInputValue(selectedOption.label)
      setSearchTerm('')
    }
  }, [isMultiSelect, selectedOption?.label, selectedOption?.value, value])

  const isLimitReached = Boolean(maxSelected?.limit && selectedOptions.length >= maxSelected.limit)
  const isValueNew = useMemo(() => {
    const hasMatchingText = (option: ComboboxOption) =>
      normalizeText(option.label) === normalizeText(searchTerm) ||
      normalizeText(option.description ?? '') === normalizeText(searchTerm)
    return (
      searchTerm.trim() !== '' &&
      !allEntries.some(({ option }) => hasMatchingText(option)) &&
      !filteredOptionList?.some(hasMatchingText)
    )
  }, [allEntries, filteredOptionList, searchTerm])
  const externallyMatchedEntries = useMemo(() => {
    if (filteredOptionList === undefined) {
      return undefined
    }

    const entriesByIdentity = new Map<string, OptionEntry[]>()
    allEntries.forEach((entry) => {
      const identity = getOptionEntryKey(entry.option)
      const matchingEntries = entriesByIdentity.get(identity)
      if (matchingEntries) {
        matchingEntries.push(entry)
      } else {
        entriesByIdentity.set(identity, [entry])
      }
    })

    const matchedOccurrences = new Map<string, number>()
    return filteredOptionList.map((option, index) => {
      const identity = getOptionEntryKey(option)
      const occurrence = matchedOccurrences.get(identity) ?? 0
      matchedOccurrences.set(identity, occurrence + 1)
      return (
        entriesByIdentity.get(identity)?.[occurrence] ?? {
          key: getOptionEntryKey(option, index, 'filtered'),
          option,
          isCustom: false
        }
      )
    })
  }, [allEntries, filteredOptionList])
  const locallyMatchedEntries = useMemo(
    () =>
      allEntries.filter(
        ({ option }) => isPartOfText(searchTerm, option.label) || isPartOfText(searchTerm, option.description)
      ),
    [allEntries, searchTerm]
  )
  const matchedEntries = externallyMatchedEntries ?? locallyMatchedEntries
  const newOptionEntry = useMemo<OptionEntry | undefined>(() => {
    if (!allowNewValues || !isValueNew || isLimitReached) {
      return undefined
    }

    const option = { label: searchTerm, value: searchTerm }
    return {
      key: getOptionEntryKey(option, 0, 'new'),
      option,
      isCustom: true
    }
  }, [allowNewValues, isLimitReached, isValueNew, searchTerm])
  const displayedEntries = useMemo(
    () => (newOptionEntry ? [...matchedEntries, newOptionEntry] : matchedEntries),
    [matchedEntries, newOptionEntry]
  )
  const visibleSelectedOptions = selectedOptions.slice(0, maxShown ?? selectedOptions.length)
  const remainingSelectedCount = selectedOptions.length - visibleSelectedOptions.length

  const updateInternalSelection = useCallback((nextEntries: OptionEntry[]) => {
    setInternalSelectedOptions(nextEntries.filter((entry) => !entry.isCustom).map((entry) => entry.option))
    setCustomOptions(nextEntries.filter((entry) => entry.isCustom).map((entry) => entry.option))
  }, [])

  return {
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
  }
}

export default useComboboxOptions
