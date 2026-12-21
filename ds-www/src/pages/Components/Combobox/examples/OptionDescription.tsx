import { Combobox, type ComboboxOption, FormItem, FormItemLabel, VerticalSpace } from '@elhub/ds-components'
import { Fragment, useState } from 'react'

const options: ComboboxOption[] = [
  { label: 'Firma AS (111 111 111)', value: '111111111', description: 'Hovedenhet' },
  { label: 'Firma AS (333 333 333)', value: '333333333', description: 'Underenhet' },
  { label: 'Annen AS (222 222 222)', value: '222222222' },
  { label: 'Tredje AS (444 444 444)', value: '444444444', description: 'Hovedenhet' },
  { label: 'Tredje AS (555 555 555)', value: '555555555', description: 'Underenhet' },
]

export const ComboboxOptionDescriptionExample = () => {
  const [selectedValue, setSelectedValue] = useState<string>()

  return (
    <>
      {(['medium', 'small'] as const).map((size) => (
        <Fragment key={size}>
          <FormItem>
            <FormItemLabel>Organization, {size}</FormItemLabel>
            <Combobox
              size={size}
              options={options}
              placeholder="Select an organization"
              noResultsLabel="No results"
              selectedOptions={options.filter(({ value }) => value === selectedValue)}
              onToggleSelected={(value, isSelected) => setSelectedValue(isSelected ? value : undefined)}
            />
          </FormItem>
          {size !== 'small' && <VerticalSpace />}
        </Fragment>
      ))}
    </>
  )
}
