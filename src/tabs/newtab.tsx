import { useState, useEffect } from 'react'
import './newtab.css'

function NewTab() {
  const [time, setTime] = useState(new Date())

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  const formattedTime = time.toLocaleTimeString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  })

  const formattedDate = time.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long',
  })

  return (
    <div className="min-h-screen bg-[#f5f5f5] flex flex-col items-center justify-center">
      <div className="text-center">
        <h1 className="text-8xl font-light text-gray-800 mb-2">{formattedTime}</h1>
        <p className="text-xl text-gray-500">{formattedDate}</p>
      </div>
      <p className="mt-8 text-gray-400">Star Stream v2.0 - Plasmo</p>
    </div>
  )
}

export default NewTab
