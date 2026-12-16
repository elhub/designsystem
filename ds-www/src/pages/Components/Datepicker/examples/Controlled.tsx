import { Datepicker, FormItem, FormItemLabel, Button, BodyText } from '@elhub/ds-components'
import React, { useState } from 'react'

export const DatepickerControlledExample = () => {
  const [selectedDate, setSelectedDate] = useState<Date | null>()

  const [onChangeLastEmitted, setOnChangeLastEmitted] = useState<Date | null>(null)
  const [onSelectLastEmitted, setonSelectLastEmitted] = useState<Date | null>(null)

  return (
    <>
      <FormItem error={!selectedDate ? 'Please select a date' : undefined}>
        <FormItemLabel>Select a Date</FormItemLabel>
        <Datepicker
          selected={selectedDate}
          onChange={(date) => {
            console.log('calling onChange')
            setSelectedDate(date)
            setOnChangeLastEmitted(date)
          }}
          onSelect={(date) => {
            console.log('calling onSelect')
            setSelectedDate(date)
            setonSelectLastEmitted(date)
          }}
        />

        <BodyText>Emitted last from onChange: {onChangeLastEmitted?.toLocaleDateString() ?? 'None'}</BodyText>
        <BodyText>Emitted last from onSelect: {onSelectLastEmitted?.toLocaleDateString() ?? 'None'}</BodyText>

        <Button onClick={() => setSelectedDate(new Date(2026, 11, 24))}>
          External to datepicker, change date to be '2026.12.24'
        </Button>
      </FormItem>
    </>
  )
}
