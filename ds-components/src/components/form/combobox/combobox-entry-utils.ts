import { type ComboboxOption } from './types'

export interface OptionEntry {
  key: string
  option: ComboboxOption
  isCustom: boolean
}

export const getOptionEntryKey = (option: ComboboxOption, occurrence = 0, source = 'option') =>
  `${source}-${JSON.stringify([option.label, option.value])}-${occurrence}`

export const normalizeText = (value: string) => value.toLocaleLowerCase().trim()

export const isPartOfText = (query: string, text?: string) =>
  text !== undefined && normalizeText(text).startsWith(normalizeText(query))

export const isSameOption = (first: ComboboxOption, second: ComboboxOption) =>
  first.label === second.label && first.value === second.value
