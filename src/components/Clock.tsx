// 时间日期显示组件
import { useState, useEffect } from 'react'
import { useNextFestival } from '../hooks/useNextFestival'

export function Clock() {
    const [now, setNow] = useState(new Date())
    const nextFestival = useNextFestival()

    useEffect(() => {
        const timer = setInterval(() => setNow(new Date()), 1000)
        return () => clearInterval(timer)
    }, [])

    const hours = now.getHours().toString().padStart(2, '0')
    const minutes = now.getMinutes().toString().padStart(2, '0')

    const dateStr = now.toLocaleDateString('zh-CN', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    })

    return (
        <div className="flex items-center gap-6">
            <div className="text-right">
                <div className="text-4xl font-light text-gray-800">
                    {hours}:{minutes}
                </div>
                <div className="text-sm text-gray-500">{dateStr}</div>
            </div>
            {nextFestival && (
                <div className="text-sm text-gray-400 ml-2">
                    距离{nextFestival.name}还有{nextFestival.daysLeft}天
                </div>
            )}
        </div>
    )
}
