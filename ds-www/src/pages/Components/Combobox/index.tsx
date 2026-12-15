import { BodyText, Heading, Table, VerticalSpace } from '@elhub/ds-components'
import DemoableDiv from 'components/DemoableDiv/DemoableDiv'
import { ComboboxControlledValueExample } from './examples/ControlledValue'
import controlledValueSource from './examples/ControlledValue.tsx?raw'
import { ComboboxDisabledExample } from './examples/Disabled'
import disabledSource from './examples/Disabled.tsx?raw'
import { ComboboxErrorMessageExample } from './examples/ErrorMessage'
import errorMessageSource from './examples/ErrorMessage.tsx?raw'
import { ComboboxLimitsExample } from './examples/Limits'
import limitsSource from './examples/Limits.tsx?raw'
import { ComboboxOptionDescriptionExample } from './examples/OptionDescription'
import optionDescriptionSource from './examples/OptionDescription.tsx?raw'
import { ComboboxTypesAndSizesExample } from './examples/TypesAndSizes'
import typesAndSizesSource from './examples/TypesAndSizes.tsx?raw'
import { ComboboxVirtualizationExample } from './examples/Virtualization'
import virtualizationSource from './examples/Virtualization.tsx?raw'
import { ComboboxWidthLimitExample } from './examples/WidthLimit'
import widthLimitSource from './examples/WidthLimit.tsx?raw'

const comboboxProps = [
  {
    name: 'options',
    type: 'string[] | ComboboxOption[]',
    description: 'Options in the list. An option object can include a description.',
    required: 'Yes',
    defaultValue: '—'
  },
  {
    name: 'allowNewValues',
    type: 'boolean',
    description: 'Allow adding the current input as a new option.',
    required: 'No',
    defaultValue: 'false'
  },
  {
    name: 'filteredOptions',
    type: 'string[] | ComboboxOption[]',
    description: 'Provide externally filtered options, for example results from a server.',
    required: 'No',
    defaultValue: '—'
  },
  {
    name: 'selectedOptions',
    type: 'string[] | ComboboxOption[]',
    description: 'Selected values. Provide this with onToggleSelected to control the selection.',
    required: 'No',
    defaultValue: '—'
  },
  {
    name: 'isMultiSelect',
    type: 'boolean',
    description: 'Allow selecting multiple options.',
    required: 'No',
    defaultValue: 'false'
  },
  {
    name: 'value',
    type: 'string',
    description: 'Controlled input text.',
    required: 'No',
    defaultValue: '—'
  },
  {
    name: 'defaultValue',
    type: 'string',
    description: 'Initial input text for an uncontrolled input.',
    required: 'No',
    defaultValue: '—'
  },
  {
    name: 'onChange',
    type: '(event: ChangeEvent<HTMLInputElement> | null, value?: string) => void',
    description: 'Called when input text changes or the component updates it programmatically.',
    required: 'No',
    defaultValue: '—'
  },
  {
    name: 'onToggleSelected',
    type: '(value: string, isSelected: boolean, isCustomOption: boolean) => void',
    description: 'Called when an option is selected or deselected.',
    required: 'No',
    defaultValue: '—'
  },
  {
    name: 'onClear',
    type: '(event: KeyboardEvent | MouseEvent) => void',
    description: 'Called when the input is cleared.',
    required: 'No',
    defaultValue: '—'
  },
  {
    name: 'isLoading',
    type: 'boolean',
    description: 'Show a loading indicator while waiting for filtered options.',
    required: 'No',
    defaultValue: 'false'
  },
  {
    name: 'maxSelected',
    type: '{ limit: number; message?: string }',
    description: 'Limit the number of selected options and optionally customize the message.',
    required: 'No',
    defaultValue: '—'
  },
  {
    name: 'maxShown',
    type: 'number',
    description: 'Maximum number of selected chips to show.',
    required: 'No',
    defaultValue: '—'
  },
  {
    name: 'shouldAutocomplete',
    type: 'boolean',
    description: 'Enable inline autocomplete.',
    required: 'No',
    defaultValue: 'false'
  },
  {
    name: 'shouldShowSelectedOptions',
    type: 'boolean',
    description: 'Show selected options as chips.',
    required: 'No',
    defaultValue: 'true'
  },
  {
    name: 'clearButton',
    type: 'boolean',
    description: 'Show a button that clears the input.',
    required: 'No',
    defaultValue: 'false'
  },
  {
    name: 'clearButtonLabel',
    type: 'string',
    description: 'Accessible label for the clear button.',
    required: 'No',
    defaultValue: 'Tøm'
  },
  {
    name: 'toggleListButton',
    type: 'boolean',
    description: 'Show the button that opens or closes the options list.',
    required: 'No',
    defaultValue: 'true'
  },
  {
    name: 'toggleListButtonLabel',
    type: 'string',
    description: 'Accessible label for the options-list button.',
    required: 'No',
    defaultValue: 'Alternativer'
  },
  {
    name: 'noResultsLabel',
    type: 'string',
    description: 'Text to show when there are no results.',
    required: 'No',
    defaultValue: '—'
  },
  {
    name: 'inputClassName',
    type: 'string',
    description: 'Class name for the input element.',
    required: 'No',
    defaultValue: '—'
  },
  {
    name: 'listClassName',
    type: 'string',
    description: 'Class name for the options list.',
    required: 'No',
    defaultValue: '—'
  },
  {
    name: 'size',
    type: "'small' | 'medium' | 'large'",
    description: 'Size from FormItemProps.',
    required: 'No',
    defaultValue: 'medium'
  }
]

const ComponentsCombobox = () => (
  <>
    <VerticalSpace />
    <Heading size='large' id='Combobox' level='1' spacing>
      Combobox
    </Heading>
    <BodyText>
      The Combobox supports single and multiple selection, controlled values, custom options, and virtualized
      lists for large option sets.
    </BodyText>

    <VerticalSpace size='2' />
    <Heading className='toc' size='medium' id='Combobox-controlled-value' level='2' spacing>
      Controlled input value
    </Heading>
    <BodyText>Select Organization Two to see the controlled input update to the selected label.</BodyText>
    <DemoableDiv alignContent='center' code={controlledValueSource} codeHighlighter='shiki'>
      <ComboboxControlledValueExample />
    </DemoableDiv>

    <VerticalSpace size='2' />
    <Heading className='toc' size='medium' id='Combobox-type' level='2' spacing>
      Combobox type and size
    </Heading>
    <DemoableDiv alignContent='center' code={typesAndSizesSource} codeHighlighter='shiki'>
      <ComboboxTypesAndSizesExample />
    </DemoableDiv>

    <VerticalSpace size='2' />
    <Heading className='toc' size='medium' id='Combobox-messages' level='2' spacing>
      Combobox messages
    </Heading>
    <DemoableDiv alignContent='center' code={errorMessageSource} codeHighlighter='shiki'>
      <ComboboxErrorMessageExample />
    </DemoableDiv>

    <VerticalSpace size='2' />
    <Heading className='toc' size='medium' id='Combobox-limits' level='2' spacing>
      Combobox limits
    </Heading>
    <DemoableDiv alignContent='center' code={limitsSource} codeHighlighter='shiki'>
      <ComboboxLimitsExample />
    </DemoableDiv>

    <VerticalSpace size='2' />
    <Heading className='toc' size='medium' id='Combobox-width-limit' level='2' spacing>
      Combobox width limit
    </Heading>
    <DemoableDiv alignContent='center' code={widthLimitSource} codeHighlighter='shiki'>
      <ComboboxWidthLimitExample />
    </DemoableDiv>

    <VerticalSpace size='2' />
    <Heading className='toc' size='medium' id='Combobox-disabled' level='2' spacing>
      Combobox disabled
    </Heading>
    <DemoableDiv alignContent='center' code={disabledSource} codeHighlighter='shiki'>
      <ComboboxDisabledExample />
    </DemoableDiv>

    <VerticalSpace size='2' />
    <Heading className='toc' size='medium' id='Combobox-option-description' level='2' spacing>
      Option description
    </Heading>
    <BodyText>
      An option can have a <code>description</code> below its label. The filter also matches the description.
    </BodyText>
    <DemoableDiv alignContent='center' code={optionDescriptionSource} codeHighlighter='shiki'>
      <ComboboxOptionDescriptionExample />
    </DemoableDiv>

    <VerticalSpace size='2' />
    <Heading className='toc' size='medium' id='Combobox-virtualization' level='2' spacing>
      Virtualization
    </Heading>
    <BodyText>
      This Combobox contains 10,000 options, but only the options around the visible viewport are rendered.
    </BodyText>
    <DemoableDiv alignContent='center' code={virtualizationSource} codeHighlighter='shiki'>
      <ComboboxVirtualizationExample />
    </DemoableDiv>

    <VerticalSpace size='3' />
    <Heading className='toc' size='large' id='properties' level='2' spacing>
      Props table
    </Heading>
    <VerticalSpace size='2' />
    <Table>
      <Table.Header>
        <Table.Row>
          <Table.ColumnHeader>Name</Table.ColumnHeader>
          <Table.ColumnHeader>Type</Table.ColumnHeader>
          <Table.ColumnHeader>Description</Table.ColumnHeader>
          <Table.ColumnHeader>Required</Table.ColumnHeader>
          <Table.ColumnHeader>Default</Table.ColumnHeader>
        </Table.Row>
      </Table.Header>
      <Table.Body>
        {comboboxProps.map(({ name, type, description, required: isRequired, defaultValue }) => (
          <Table.Row key={name}>
            <Table.DataCell>
              <code>{name}</code>
            </Table.DataCell>
            <Table.DataCell>
              <code>{type}</code>
            </Table.DataCell>
            <Table.DataCell>{description}</Table.DataCell>
            <Table.DataCell>{isRequired}</Table.DataCell>
            <Table.DataCell>{defaultValue}</Table.DataCell>
          </Table.Row>
        ))}
      </Table.Body>
    </Table>
    <VerticalSpace size='2' />
    <BodyText>
      Combobox also accepts standard input attributes and FormItemProps, including <code>id</code>,{' '}
      <code>className</code>, <code>error</code>, <code>errorId</code>, and <code>inputProps</code>.
    </BodyText>
  </>
)

export default ComponentsCombobox
