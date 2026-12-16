import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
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
      optionList.map((option) => ({
        key: getOptionEntryKey(option),
        option,
        isCustom: false
      })),
    [optionList]
  )
  const customEntries = useMemo<OptionEntry[]>(
    () =>
      customOptions.map((option) => ({
        key: getOptionEntryKey(option),
        option,
        isCustom: true
      })),
    [customOptions]
  )
  const allEntries = useMemo(() => [...customEntries, ...optionEntries], [customEntries, optionEntries])
  const entriesByOptionKey = useMemo(() => {
    const entriesByKey = new Map<string, OptionEntry[]>()
    allEntries.forEach((entry) => {
      const key = getOptionEntryKey(entry.option)
      const matchingEntries = entriesByKey.get(key) ?? []
      matchingEntries.push(entry)
      entriesByKey.set(key, matchingEntries)
    })
    return entriesByKey
  }, [allEntries])
  const findEntry = useCallback(
    (option: ComboboxOption, entries: OptionEntry[]) =>
      entries.find((entry) => isSameOption(entry.option, option)),
    []
  )
  const selectedEntries = useMemo(
    () =>
      selectedOptions.map((option) => {
        const existingEntry = findEntry(option, allEntries)
        if (existingEntry) {
          return existingEntry
        }

        return {
          key: getOptionEntryKey(option),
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
  const pendingAutocompleteValue = useRef<{
    completedValue: string
    previousValue: string | undefined
    searchTerm: string
  } | null>(null)
  const preserveSearchTermForCompletion = useCallback(
    (query: string, completedValue: string) => {
      pendingAutocompleteValue.current = {
        completedValue,
        previousValue: value,
        searchTerm: query
      }
    },
    [value]
  )

  useEffect(() => {
    if (value !== undefined) {
      const pendingCompletion = pendingAutocompleteValue.current
      if (
        pendingCompletion &&
        [
          pendingCompletion.completedValue,
          pendingCompletion.previousValue,
          pendingCompletion.searchTerm
        ].includes(value)
      ) {
        setSearchTerm(pendingCompletion.searchTerm)
        if (pendingCompletion.completedValue === value) {
          pendingAutocompleteValue.current = null
        }
      } else {
        pendingAutocompleteValue.current = null
        setSearchTerm(!isMultiSelect && value === selectedOption?.label ? '' : value)
      }
    }
  }, [isMultiSelect, selectedOption?.label, value])

  useEffect(() => {
    const pendingCompletion = pendingAutocompleteValue.current
    if (
      pendingCompletion &&
      searchTerm !== pendingCompletion.searchTerm &&
      value !== pendingCompletion.completedValue &&
      value !== pendingCompletion.previousValue
    ) {
      pendingAutocompleteValue.current = null
    }
  }, [searchTerm, value])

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
  const externalMatchedEntries = useMemo(() => {
    if (filteredOptionList === undefined) {
      return undefined
    }

    const occurrences = new Map<string, number>()
    return filteredOptionList.map((option) => {
      const key = getOptionEntryKey(option)
      const occurrence = occurrences.get(key) ?? 0
      occurrences.set(key, occurrence + 1)

      const existingEntries = entriesByOptionKey.get(key)
      return (
        existingEntries?.[occurrence] ??
        existingEntries?.[0] ?? {
          key,
          option,
          isCustom: false
        }
      )
    })
  }, [entriesByOptionKey, filteredOptionList])
  const matchedEntries = useMemo(
    () =>
      externalMatchedEntries ??
      allEntries.filter(
        ({ option }) => isPartOfText(searchTerm, option.label) || isPartOfText(searchTerm, option.description)
      ),
    [allEntries, externalMatchedEntries, searchTerm]
  )
  const newOptionEntry = useMemo<OptionEntry | undefined>(() => {
    if (!allowNewValues || !isValueNew || isLimitReached) {
      return undefined
    }

    const option = { label: searchTerm, value: searchTerm }
    return {
      key: getOptionEntryKey(option),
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
  }
}

export default useComboboxOptions
