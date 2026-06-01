// Todo状态管理
import { create } from 'zustand'
import type { Task, WeeklyTodos } from '../types'

const WEEKLY_TODOS_KEY = 'weeklyTodos'
const TASK_ID_COUNTER_KEY = 'taskIdCounter'

interface TodoState {
    weeklyTodos: WeeklyTodos
    taskIdCounter: number
    currentWeekNumber: number
    isLoading: boolean

    load: () => Promise<void>
    addTask: (weekNumber: number, text: string, parentId: number | null, ddl?: string | null) => Promise<void>
    toggleTaskComplete: (weekNumber: number, taskId: number, completed: boolean) => Promise<void>
    deleteTask: (weekNumber: number, taskId: number) => Promise<void>
    setTaskDDL: (weekNumber: number, taskId: number, ddl: string) => Promise<void>
    getCurrentWeekTodos: () => Task[]
}

// 在任务树中递归查找
function findTaskById(tasks: Task[], taskId: number): Task | null {
    for (const task of tasks) {
        if (task.id === taskId) return task
        if (task.children.length > 0) {
            const found = findTaskById(task.children, taskId)
            if (found) return found
        }
    }
    return null
}

// 从任务列表中移除指定任务
function removeTaskFromChildren(tasks: Task[], taskId: number): Task[] {
    return tasks
        .filter((t) => t.id !== taskId)
        .map((t) => ({
            ...t,
            children: removeTaskFromChildren(t.children, taskId),
        }))
}

// 递归完成所有子任务
function completeAllChildren(children: Task[], completed: boolean): Task[] {
    return children.map((child) => ({
        ...child,
        completed,
        completedAt: completed ? new Date().toISOString() : null,
        children: completeAllChildren(child.children, completed),
    }))
}

export const useTodoStore = create<TodoState>((set, get) => ({
    weeklyTodos: {},
    taskIdCounter: 1,
    currentWeekNumber: 1,
    isLoading: false,

    load: async () => {
        set({ isLoading: true })
        return new Promise<void>((resolve) => {
            chrome.storage.sync.get([WEEKLY_TODOS_KEY, TASK_ID_COUNTER_KEY], (result) => {
                set({
                    weeklyTodos: result[WEEKLY_TODOS_KEY] || {},
                    taskIdCounter: result[TASK_ID_COUNTER_KEY] || 1,
                    isLoading: false,
                })
                resolve()
            })
        })
    },

    addTask: async (weekNumber: number, text: string, parentId: number | null, ddl: string | null = null) => {
        const { weeklyTodos, taskIdCounter } = get()
        const newTask: Task = {
            id: taskIdCounter,
            text,
            completed: false,
            parentId,
            children: [],
            createdAt: new Date().toISOString(),
            completedAt: null,
            ddl,
        }

        const weekTodos = weeklyTodos[weekNumber] ? [...weeklyTodos[weekNumber]] : []

        if (parentId === null) {
            weekTodos.push(newTask)
        } else {
            const parent = findTaskById(weekTodos, parentId)
            if (parent) {
                parent.children = [...parent.children, newTask]
            } else {
                weekTodos.push(newTask)
            }
        }

        const updatedTodos = { ...weeklyTodos, [weekNumber]: weekTodos }
        const newCounter = taskIdCounter + 1

        set({ weeklyTodos: updatedTodos, taskIdCounter: newCounter })

        return new Promise<void>((resolve) => {
            chrome.storage.sync.set(
                { [WEEKLY_TODOS_KEY]: updatedTodos, [TASK_ID_COUNTER_KEY]: newCounter },
                () => resolve()
            )
        })
    },

    toggleTaskComplete: async (weekNumber: number, taskId: number, completed: boolean) => {
        const { weeklyTodos } = get()
        const weekTodos = weeklyTodos[weekNumber]
        if (!weekTodos) return

        const deepUpdate = (tasks: Task[]): Task[] =>
            tasks.map((task) => {
                if (task.id === taskId) {
                    return {
                        ...task,
                        completed,
                        completedAt: completed ? new Date().toISOString() : null,
                        children: completeAllChildren(task.children, completed),
                    }
                }
                return {
                    ...task,
                    children: deepUpdate(task.children),
                }
            })

        const updatedTodos = { ...weeklyTodos, [weekNumber]: deepUpdate(weekTodos) }
        set({ weeklyTodos: updatedTodos })

        return new Promise<void>((resolve) => {
            chrome.storage.sync.set({ [WEEKLY_TODOS_KEY]: updatedTodos }, () => resolve())
        })
    },

    deleteTask: async (weekNumber: number, taskId: number) => {
        const { weeklyTodos } = get()
        const weekTodos = weeklyTodos[weekNumber]
        if (!weekTodos) return

        const updatedWeekTodos = removeTaskFromChildren(weekTodos, taskId)
        const updatedTodos = { ...weeklyTodos, [weekNumber]: updatedWeekTodos }
        set({ weeklyTodos: updatedTodos })

        return new Promise<void>((resolve) => {
            chrome.storage.sync.set({ [WEEKLY_TODOS_KEY]: updatedTodos }, () => resolve())
        })
    },

    setTaskDDL: async (weekNumber: number, taskId: number, ddl: string) => {
        const { weeklyTodos } = get()
        const weekTodos = weeklyTodos[weekNumber]
        if (!weekTodos) return

        const deepUpdate = (tasks: Task[]): Task[] =>
            tasks.map((task) => {
                if (task.id === taskId) {
                    return { ...task, ddl }
                }
                return {
                    ...task,
                    children: deepUpdate(task.children),
                }
            })

        const updatedTodos = { ...weeklyTodos, [weekNumber]: deepUpdate(weekTodos) }
        set({ weeklyTodos: updatedTodos })

        return new Promise<void>((resolve) => {
            chrome.storage.sync.set({ [WEEKLY_TODOS_KEY]: updatedTodos }, () => resolve())
        })
    },

    getCurrentWeekTodos: () => {
        const { weeklyTodos, currentWeekNumber } = get()
        return weeklyTodos[currentWeekNumber] || []
    },
}))
