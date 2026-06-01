// 待办事项组件
import { useState, useEffect } from 'react'
import { useTodoStore } from '../stores/todoStore'
import { getWeekNumber, formatDateRange } from '../utils/weekUtils'
import type { Task } from '../types'

// 任务树递归渲染
function TaskItem({ task, weekNumber, level = 0 }: { task: Task; weekNumber: number; level?: number }) {
    const { toggleTaskComplete, deleteTask, addTask } = useTodoStore()
    const [isAddingChild, setIsAddingChild] = useState(false)
    const [newTaskText, setNewTaskText] = useState('')

    const handleToggle = () => {
        toggleTaskComplete(weekNumber, task.id, !task.completed)
    }

    const handleDelete = () => {
        deleteTask(weekNumber, task.id)
    }

    const handleAddChild = () => {
        if (newTaskText.trim()) {
            addTask(weekNumber, newTaskText.trim(), task.id)
            setNewTaskText('')
            setIsAddingChild(false)
        }
    }

    return (
        <div style={{ marginLeft: `${level * 20}px` }}>
            <div className="flex items-center gap-2 py-1.5 group">
                <button
                    onClick={handleToggle}
                    className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                        task.completed
                            ? 'bg-green-500 border-green-500 text-white'
                            : 'border-gray-300 hover:border-blue-400'
                    }`}
                >
                    {task.completed && <i className="fas fa-check text-[10px]" />}
                </button>
                <span className={`text-sm flex-1 ${task.completed ? 'line-through text-gray-400' : 'text-gray-700'}`}>
                    {task.text}
                </span>
                {task.ddl && (
                    <span className="text-xs text-orange-500">
                        <i className="fas fa-clock mr-0.5" />
                        {task.ddl}
                    </span>
                )}
                <div className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
                    <button
                        onClick={() => setIsAddingChild(!isAddingChild)}
                        className="text-xs text-gray-400 hover:text-blue-500 px-1"
                        title="添加子任务"
                    >
                        <i className="fas fa-plus" />
                    </button>
                    <button
                        onClick={handleDelete}
                        className="text-xs text-gray-400 hover:text-red-500 px-1"
                        title="删除"
                    >
                        <i className="fas fa-trash" />
                    </button>
                </div>
            </div>

            {isAddingChild && (
                <div className="flex items-center gap-2 py-1" style={{ marginLeft: '20px' }}>
                    <input
                        type="text"
                        value={newTaskText}
                        onChange={(e) => setNewTaskText(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleAddChild()}
                        placeholder="子任务..."
                        className="flex-1 text-sm px-2 py-1 border border-gray-200 rounded outline-none focus:border-blue-400"
                        autoFocus
                    />
                    <button onClick={handleAddChild} className="text-xs text-blue-500 hover:text-blue-600">
                        添加
                    </button>
                    <button onClick={() => setIsAddingChild(false)} className="text-xs text-gray-400 hover:text-gray-500">
                        取消
                    </button>
                </div>
            )}

            {task.children.map((child) => (
                <TaskItem key={child.id} task={child} weekNumber={weekNumber} level={level + 1} />
            ))}
        </div>
    )
}

export function TodoView() {
    const { weeklyTodos, load } = useTodoStore()
    const [newTaskText, setNewTaskText] = useState('')
    const weekNumber = getWeekNumber(new Date())
    const dateRange = formatDateRange(new Date())
    const currentTodos = weeklyTodos[weekNumber] || []

    useEffect(() => {
        load()
    }, [load])

    const handleAddTask = () => {
        if (newTaskText.trim()) {
            useTodoStore.getState().addTask(weekNumber, newTaskText.trim(), null)
            setNewTaskText('')
        }
    }

    return (
        <div>
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-medium text-gray-800">
                    第{weekNumber}周计划 ({dateRange})
                </h2>
            </div>

            <div className="flex items-center gap-2 mb-4">
                <input
                    type="text"
                    value={newTaskText}
                    onChange={(e) => setNewTaskText(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAddTask()}
                    placeholder="添加新任务..."
                    className="flex-1 px-3 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:border-blue-400"
                />
                <button
                    onClick={handleAddTask}
                    className="px-4 py-2 text-sm text-white bg-blue-500 hover:bg-blue-600 rounded-lg transition-colors"
                >
                    <i className="fas fa-plus mr-1" />
                    添加
                </button>
            </div>

            {currentTodos.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-gray-400">
                    <i className="fas fa-clipboard-list text-4xl mb-3" />
                    <p>本周还没有任何计划</p>
                    <p className="text-sm mt-1">点击上方按钮添加任务开始规划吧!</p>
                </div>
            ) : (
                <div className="space-y-0.5">
                    {currentTodos.map((task) => (
                        <TaskItem key={task.id} task={task} weekNumber={weekNumber} />
                    ))}
                </div>
            )}
        </div>
    )
}
