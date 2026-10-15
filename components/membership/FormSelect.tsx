import React, { useEffect, useMemo, useState } from 'react'
import {
  FlatList,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native'
import { HomeFonts } from '../../constants/HomeTypography'
import { PraaniTheme } from '../../constants/HomeStudioTheme'
import { Icon } from '../ui/Icon'

type Option = { label: string; value: string }

type Props = {
  label: string
  value: string
  options: Option[]
  onChange: (value: string) => void
  placeholder?: string
  searchable?: boolean
  searchPlaceholder?: string
  error?: string | null
}

const webSelectStyle: Record<string, string | number> = {
  width: '100%',
  height: 48,
  borderRadius: 12,
  borderWidth: 1,
  borderStyle: 'solid',
  borderColor: PraaniTheme.border,
  paddingLeft: 14,
  paddingRight: 14,
  fontSize: 16,
  color: PraaniTheme.ink,
  backgroundColor: PraaniTheme.card,
  outline: 'none',
}

function WebNativeSelect({
  value,
  options,
  onChange,
  placeholder,
  label,
  invalid,
}: {
  value: string
  options: Option[]
  onChange: (value: string) => void
  placeholder: string
  label?: string
  invalid?: boolean
}): React.ReactElement {
  return React.createElement(
    'select',
    {
      value,
      'aria-label': label,
      'aria-invalid': invalid ? true : undefined,
      size: 1,
      onChange: (e: { target: { value: string } }) => onChange(e.target.value),
      style: {
        ...webSelectStyle,
        height: 48,
        boxSizing: 'border-box',
      },
    },
    [
      React.createElement('option', { key: '__empty', value: '' }, placeholder),
      ...options.map((o) =>
        React.createElement('option', { key: o.value, value: o.value }, o.label)
      ),
    ]
  )
}

/** Select control — native HTML select on web; searchable sheet elsewhere. */
export function FormSelect({
  label,
  value,
  options,
  onChange,
  placeholder = 'Select',
  searchable = false,
  searchPlaceholder = 'Search',
  error,
}: Props): React.ReactElement {
  const [open, setOpen] = useState(false)
  const selected = options.find((o) => o.value === value)

  if (Platform.OS === 'web' && !searchable) {
    return (
      <View style={styles.field}>
        <Text style={styles.label}>{label}</Text>
        <WebNativeSelect
          value={value}
          options={options}
          onChange={onChange}
          placeholder={placeholder}
          label={label}
          invalid={Boolean(error)}
        />
        {error ? <Text style={styles.fieldError}>{error}</Text> : null}
      </View>
    )
  }

  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <Pressable
        style={styles.trigger}
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={`${label}${selected ? `: ${selected.label}` : ''}`}
      >
        <Text style={[styles.triggerText, !selected && styles.placeholder]} numberOfLines={1}>
          {selected?.label ?? placeholder}
        </Text>
        <Icon name="chevron-down" size={16} color={PraaniTheme.sub} />
      </Pressable>
      {error ? <Text style={styles.fieldError}>{error}</Text> : null}
      <SelectSheet
        title={label}
        open={open}
        options={options}
        searchable={searchable}
        searchPlaceholder={searchPlaceholder}
        onClose={() => setOpen(false)}
        onPick={(v) => {
          onChange(v)
          setOpen(false)
        }}
      />
    </View>
  )
}

const MONTHS: Option[] = [
  { value: '01', label: 'January' },
  { value: '02', label: 'February' },
  { value: '03', label: 'March' },
  { value: '04', label: 'April' },
  { value: '05', label: 'May' },
  { value: '06', label: 'June' },
  { value: '07', label: 'July' },
  { value: '08', label: 'August' },
  { value: '09', label: 'September' },
  { value: '10', label: 'October' },
  { value: '11', label: 'November' },
  { value: '12', label: 'December' },
]

type DobProps = {
  label: string
  value: string
  onChange: (isoDate: string) => void
}

function daysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate()
}

function parseDob(value: string): { year: string; month: string; day: string } {
  const parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  return {
    year: parts?.[1] ?? '',
    month: parts?.[2] ?? '',
    day: parts?.[3] ?? '',
  }
}

type CompactSelectProps = {
  label: string
  value: string
  options: Option[]
  onChange: (value: string) => void
  placeholder: string
}

function CompactSelect({
  label,
  value,
  options,
  onChange,
  placeholder,
}: CompactSelectProps): React.ReactElement {
  // Hook must be declared before any early-return (rules-of-hooks).
  const [open, setOpen] = useState(false)

  if (Platform.OS === 'web') {
    return (
      <View style={styles.compact}>
        <Text style={styles.compactLabel}>{label}</Text>
        <WebNativeSelect
          value={value}
          options={options}
          onChange={onChange}
          placeholder={placeholder}
        />
      </View>
    )
  }
  const selected = options.find((o) => o.value === value)

  return (
    <View style={styles.compact}>
      <Text style={styles.compactLabel}>{label}</Text>
      <Pressable style={styles.trigger} onPress={() => setOpen(true)} accessibilityRole="button">
        <Text style={[styles.triggerText, !selected && styles.placeholder]} numberOfLines={1}>
          {selected?.label ?? placeholder}
        </Text>
        <Icon name="chevron-down" size={16} color={PraaniTheme.sub} />
      </Pressable>
      <SelectSheet
        title={label}
        open={open}
        options={options}
        onClose={() => setOpen(false)}
        onPick={(v) => {
          onChange(v)
          setOpen(false)
        }}
      />
    </View>
  )
}

type SheetProps = {
  title: string
  open: boolean
  options: Option[]
  onClose: () => void
  onPick: (value: string) => void
  searchable?: boolean
  searchPlaceholder?: string
}

function SelectSheet({
  title,
  open,
  options,
  onClose,
  onPick,
  searchable,
  searchPlaceholder = 'Search',
}: SheetProps): React.ReactElement {
  const [query, setQuery] = useState('')
  useEffect(() => {
    if (!open) {
      setQuery('')
    }
  }, [open])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) {
      return options
    }
    return options.filter((o) => o.label.toLowerCase().includes(q))
  }, [options, query])

  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Close"
        />
        <View style={styles.sheet}>
          <Text style={styles.sheetTitle}>{title}</Text>
          {searchable ? (
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder={searchPlaceholder}
              placeholderTextColor={PraaniTheme.muted}
              style={styles.search}
              autoCorrect={false}
              autoCapitalize="none"
            />
          ) : null}
          <FlatList
            data={filtered}
            keyExtractor={(item) => item.value}
            keyboardShouldPersistTaps="handled"
            renderItem={({ item }) => (
              <Pressable
                style={styles.option}
                accessibilityRole="button"
                accessibilityLabel={item.label}
                onPress={() => onPick(item.value)}
              >
                <Text style={styles.optionText}>{item.label}</Text>
              </Pressable>
            )}
          />
        </View>
      </View>
    </Modal>
  )
}

/** Day / Month name / Year → YYYY-MM-DD when complete. */
export function DobPicker({ label, value, onChange }: DobProps): React.ReactElement {
  const parsed = parseDob(value)
  const [year, setYear] = useState(parsed.year)
  const [month, setMonth] = useState(parsed.month)
  const [day, setDay] = useState(parsed.day)

  useEffect(() => {
    const next = parseDob(value)
    setYear(next.year)
    setMonth(next.month)
    setDay(next.day)
  }, [value])

  const nowY = new Date().getFullYear()
  const yearOptions = useMemo(() => {
    const out: Option[] = []
    for (let y = nowY - 16; y >= nowY - 100; y--) {
      out.push({ value: String(y), label: String(y) })
    }
    return out
  }, [nowY])

  const dayOptions = useMemo(() => {
    const y = Number(year) || nowY - 25
    const m = Number(month) || 1
    const max = daysInMonth(y, m)
    const out: Option[] = []
    for (let d = 1; d <= max; d++) {
      const v = String(d).padStart(2, '0')
      out.push({ value: v, label: String(d) })
    }
    return out
  }, [year, month, nowY])

  const publish = (y: string, m: string, d: string) => {
    if (!y || !m || !d) {
      onChange('')
      return
    }
    const max = daysInMonth(Number(y), Number(m))
    const dayNum = Math.min(Number(d), max)
    const nextDay = String(dayNum).padStart(2, '0')
    if (nextDay !== d) {
      setDay(nextDay)
    }
    onChange(`${y}-${m}-${nextDay}`)
  }

  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.dobRow}>
        <View style={styles.dobThird}>
          <CompactSelect
            label="Day"
            value={day}
            options={dayOptions}
            onChange={(d) => {
              setDay(d)
              publish(year, month, d)
            }}
            placeholder="Day"
          />
        </View>
        <View style={styles.dobHalf}>
          <CompactSelect
            label="Month"
            value={month}
            options={MONTHS}
            onChange={(m) => {
              setMonth(m)
              publish(year, m, day)
            }}
            placeholder="Month"
          />
        </View>
        <View style={styles.dobThird}>
          <CompactSelect
            label="Year"
            value={year}
            options={yearOptions}
            onChange={(y) => {
              setYear(y)
              publish(y, month, day)
            }}
            placeholder="Year"
          />
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  field: { marginBottom: 14 },
  fieldError: {
    fontFamily: HomeFonts.regular,
    fontSize: 13,
    color: PraaniTheme.danger,
    marginTop: 6,
  },
  label: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: PraaniTheme.sub,
    marginBottom: 6,
  },
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: PraaniTheme.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
    backgroundColor: PraaniTheme.card,
    gap: 8,
  },
  triggerText: {
    flex: 1,
    fontFamily: HomeFonts.medium,
    fontSize: 16,
    color: PraaniTheme.ink,
  },
  placeholder: { color: PraaniTheme.muted },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(5,10,8,0.4)',
    justifyContent: 'flex-end',
  },
  sheet: {
    maxHeight: '70%',
    backgroundColor: PraaniTheme.card,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 16,
    paddingBottom: 28,
  },
  sheetTitle: {
    fontFamily: HomeFonts.bold,
    fontSize: 16,
    color: PraaniTheme.ink,
    marginBottom: 8,
  },
  search: {
    borderWidth: 1,
    borderColor: PraaniTheme.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    color: PraaniTheme.ink,
    marginBottom: 8,
    backgroundColor: PraaniTheme.card,
  },
  option: {
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: PraaniTheme.border,
  },
  optionText: { fontFamily: HomeFonts.medium, fontSize: 15, color: PraaniTheme.ink },
  dobRow: { flexDirection: 'row', gap: 8 },
  dobThird: { flex: 0.9 },
  dobHalf: { flex: 1.4 },
  compact: { flex: 1 },
  compactLabel: {
    fontFamily: HomeFonts.medium,
    fontSize: 11,
    color: PraaniTheme.muted,
    marginBottom: 4,
  },
})
