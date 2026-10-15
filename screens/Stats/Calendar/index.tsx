import * as React from 'react'
import { StyleSheet } from 'react-native'
import dayjs from 'dayjs'

import { useAppSelector } from '../../../hooks'
import { selectCalendar } from '../../../redux/selectors'
import { Calendar as DefaultCalendar } from 'react-native-calendars'
import Theme from '../../../constants/theme'
import { DateData } from 'react-native-calendars/src/types'

interface Props {
  setManualEntryTimestamp: (value: number) => void
}

export default function Calendar({ setManualEntryTimestamp }: Props) {
  const calendar = useAppSelector(selectCalendar)
  const white = Theme.color.bg
  const primary = Theme.color.accent
  const textColor = Theme.color.textPrimary
  const today = dayjs().format('YYYY-MM-DD')
  const markedDates = {
    [today]: {
      marked: true,
    },
    ...calendar,
  }

  const onManualInput = ({ day, month, year }: DateData) => {
    // DateObject months go from 1 to 12, Date months go from 0 to 11
    const newTimestamp = new Date(year, month - 1, day).getTime()

    if (newTimestamp < Date.now()) {
      setManualEntryTimestamp(newTimestamp)
    }
  }

  return (
    <DefaultCalendar
      style={styles.calendar}
      markedDates={markedDates}
      onDayPress={onManualInput}
      theme={{
        backgroundColor: white,
        calendarBackground: white,
        textSectionTitleColor: '#9DB0A6',
        selectedDayBackgroundColor: primary,
        selectedDayTextColor: Theme.color.onAccent,
        todayTextColor: primary,
        dayTextColor: textColor,
        textDisabledColor: '#7E9389',
        dotColor: primary,
        selectedDotColor: Theme.color.onAccent,
        arrowColor: textColor,
        monthTextColor: textColor,
        indicatorColor: Theme.color.accent,
        textDayFontWeight: '300',
        textMonthFontWeight: 'bold',
        textDayHeaderFontWeight: '300',
        textDayFontSize: 16,
        textMonthFontSize: 16,
        textDayHeaderFontSize: 16,
      }}
    />
  )
}

const styles = StyleSheet.create({
  calendar: {
    marginRight: 14,
    marginBottom: 30,
    paddingTop: 16,
    paddingBottom: 16,
    paddingLeft: 16,
    paddingRight: 16,
  },
})
