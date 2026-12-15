import { Combobox, type ComboboxOption, FormItem, FormItemLabel } from '@elhub/ds-components'
import { useState } from 'react'

const options: ComboboxOption[] = [
  { label: 'Organization One', value: 'organization-1' },
  { label: 'Organization Two', value: 'organization-2' }
]

export const ComboboxControlledValueExample = () => {
  const [value, setValue] = useState(options[0].label)
  const [selectedOptions, setSelectedOptions] = useState([options[0]])

  return (
    <FormItem>
      <FormItemLabel>Controlled organization</FormItemLabel>
      <Combobox
        options={options}
        selectedOptions={selectedOptions}
        value={value}
        onChange={(event, nextValue) => setValue(event?.currentTarget.value ?? nextValue ?? '')}
        onToggleSelected={(selectedValue, isSelected) =>
          setSelectedOptions(isSelected ? options.filter((option) => option.value === selectedValue) : [])
        }
      />
    </FormItem>
  )
}
