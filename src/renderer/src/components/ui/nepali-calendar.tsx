import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import {
  addBikramSambatMonths,
  BS_MAX_YEAR,
  BS_MIN_YEAR,
  BS_MONTHS,
  formatBikramSambat,
  fromBikramSambat,
  nepaliNumber,
  NEPALI_WEEKDAYS,
  toBikramSambat
} from '@shared/nepaliCalendar'
import { localDate } from '@shared/downloadSchedule'
import { Button } from './button'
import { cn } from 'cn'

/** The cells hold Gregorian dates, so selection never changes the scheduler's date format. */
export function NepaliCalendar({
  selected,
  onSelect
}: {
  selected?: Date
  onSelect: (date: Date | undefined) => void
}): React.JSX.Element {
  const today = new Date()
  const initial = selected ?? today
  const initialBs = toBikramSambat(initial) ??
    toBikramSambat(today) ?? { year: BS_MIN_YEAR, month: 1, day: 1 }
  const [month, setMonth] = useState({ year: initialBs.year, month: initialBs.month })
  const [focused, setFocused] = useState(
    fromBikramSambat(initialBs.year, initialBs.month, initialBs.day)!
  )
  const cells = useRef(new Map<string, HTMLButtonElement>())
  const pendingFocus = useRef(true)
  const first = fromBikramSambat(month.year, month.month, 1)!
  const previous = addBikramSambatMonths(first, -1),
    next = addBikramSambatMonths(first, 1)
  const caption = `${BS_MONTHS[month.month - 1]} ${nepaliNumber(month.year)} वि.सं.`

  useEffect(() => {
    if (pendingFocus.current) cells.current.get(localDate(focused))?.focus()
    pendingFocus.current = false
  }, [focused])

  const move = (date: Date | null, focus = false): void => {
    if (!date) return
    const bs = toBikramSambat(date)
    if (!bs) return
    pendingFocus.current = focus
    setMonth({ year: bs.year, month: bs.month })
    setFocused(date)
  }

  const dates = Array.from(
    { length: 42 },
    (_, index) =>
      new Date(first.getFullYear(), first.getMonth(), first.getDate() - first.getDay() + index, 12)
  )
  return (
    <div data-slot="calendar" dir="ltr" className="w-[280px] p-2">
      <div className="flex items-center justify-between gap-1">
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label="अघिल्लो महिनामा जानुहोस्"
          disabled={!previous}
          onClick={() => move(previous)}
        >
          <ChevronLeft />
        </Button>
        <div className="rdp-caption_label text-sm font-medium" aria-live="polite">
          {caption}
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label="अर्को महिनामा जानुहोस्"
          disabled={!next}
          onClick={() => move(next)}
        >
          <ChevronRight />
        </Button>
      </div>
      <div role="grid" aria-label={caption}>
        <div role="row" className="grid grid-cols-7">
          {['आइत', 'सोम', 'मंगल', 'बुध', 'बिही', 'शुक्र', 'शनि'].map((day, index) => (
            <div
              role="columnheader"
              aria-label={NEPALI_WEEKDAYS[index]}
              key={day}
              className="py-2 text-center text-xs text-muted-foreground"
            >
              {day}
            </div>
          ))}
        </div>
        {Array.from({ length: 6 }, (_, row) => (
          <div role="row" key={row} className="grid grid-cols-7">
            {dates.slice(row * 7, row * 7 + 7).map((date) => {
              const bs = toBikramSambat(date),
                key = localDate(date)
              const isSelected = selected !== undefined && key === localDate(selected)
              const isToday = key === localDate(today)
              return (
                <Button
                  key={key}
                  type="button"
                  variant={isSelected ? 'default' : 'ghost'}
                  size="icon"
                  role="gridcell"
                  aria-selected={isSelected}
                  aria-current={isToday ? 'date' : undefined}
                  aria-label={`${NEPALI_WEEKDAYS[date.getDay()]}, ${formatBikramSambat(date)}`}
                  data-date={key}
                  data-outside={bs?.month !== month.month}
                  disabled={!bs}
                  tabIndex={key === localDate(focused) ? 0 : -1}
                  ref={(node) => {
                    if (node) cells.current.set(key, node)
                    else cells.current.delete(key)
                  }}
                  className={cn(
                    'size-9 text-sm',
                    bs?.month !== month.month && !isSelected && 'text-muted-foreground',
                    isToday && !isSelected && 'bg-muted'
                  )}
                  onFocus={() => setFocused(date)}
                  onClick={() => onSelect(isSelected ? undefined : date)}
                  onKeyDown={(event) => {
                    if (event.altKey || event.ctrlKey || event.metaKey) return
                    const offset = {
                      ArrowLeft: -1,
                      ArrowRight: 1,
                      ArrowUp: -7,
                      ArrowDown: 7,
                      Home: -date.getDay(),
                      End: 6 - date.getDay()
                    }[event.key]
                    if (offset !== undefined) {
                      event.preventDefault()
                      move(
                        new Date(date.getFullYear(), date.getMonth(), date.getDate() + offset, 12),
                        true
                      )
                    } else if (event.key === 'PageUp' || event.key === 'PageDown') {
                      event.preventDefault()
                      move(
                        addBikramSambatMonths(
                          date,
                          (event.key === 'PageUp' ? -1 : 1) * (event.shiftKey ? 12 : 1)
                        ),
                        true
                      )
                    }
                  }}
                >
                  {bs ? nepaliNumber(bs.day) : ''}
                </Button>
              )
            })}
          </div>
        ))}
      </div>
      <p className="pt-1 text-center text-[10px] text-muted-foreground">
        वि.सं. {nepaliNumber(BS_MIN_YEAR)}–{nepaliNumber(BS_MAX_YEAR)}
      </p>
    </div>
  )
}
