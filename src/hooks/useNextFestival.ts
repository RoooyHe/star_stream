// 下一个节日计算
import { useMemo } from 'react'
import { FESTIVALS } from '../types'
import LunarCalendar from '../utils/lunar'

export interface NextFestival {
    name: string
    date: Date
    daysLeft: number
}

export function useNextFestival(): NextFestival | null {
    return useMemo(() => {
        const today = new Date()
        const currentYear = today.getFullYear()
        let nextFestival: NextFestival | null = null
        let minDays = Infinity

        FESTIVALS.forEach((festival) => {
            let festivalDate: Date

            if (!festival.isLunar) {
                // 公历节日
                festivalDate = new Date(currentYear, festival.month - 1, festival.day)
                if (festivalDate < today) {
                    festivalDate.setFullYear(currentYear + 1)
                }
            } else {
                // 农历节日
                const solarDate = LunarCalendar.getLunarFestivalDate(currentYear, festival.month, festival.day)
                if (!solarDate) return

                festivalDate = new Date(solarDate.year, solarDate.month - 1, solarDate.day)
                if (festivalDate < today) {
                    const nextYearSolarDate = LunarCalendar.getLunarFestivalDate(
                        currentYear + 1,
                        festival.month,
                        festival.day
                    )
                    if (!nextYearSolarDate) return
                    festivalDate = new Date(nextYearSolarDate.year, nextYearSolarDate.month - 1, nextYearSolarDate.day)
                }
            }

            const diffTime = festivalDate.getTime() - today.getTime()
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

            if (diffDays < minDays) {
                minDays = diffDays
                nextFestival = { name: festival.name, date: festivalDate, daysLeft: diffDays }
            }
        })

        return nextFestival
    }, [])
}
