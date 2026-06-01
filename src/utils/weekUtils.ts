// 周数和日期范围计算工具

// 获取当前是第几周
export function getWeekNumber(date: Date): number {
    const firstDayOfYear = new Date(date.getFullYear(), 0, 1)
    const pastDaysOfYear = (date.getTime() - firstDayOfYear.getTime()) / 86400000
    return Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7)
}

// 格式化日期范围(周一到周日)
export function formatDateRange(date: Date): string {
    const day = date.getDay() || 7 // 将周日转换为7
    const monday = new Date(date)
    monday.setDate(date.getDate() - (day - 1))

    const sunday = new Date(monday)
    sunday.setDate(monday.getDate() + 6)

    return `${monday.getMonth() + 1}月${monday.getDate()}日 - ${sunday.getMonth() + 1}月${sunday.getDate()}日`
}
