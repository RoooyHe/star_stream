// 视图切换控件
import type { ViewType } from '../types'

interface ViewControlsProps {
    currentView: ViewType
    onViewChange: (view: ViewType) => void
}

export function ViewControls({ currentView, onViewChange }: ViewControlsProps) {
    const views: { key: ViewType; icon: string; label: string }[] = [
        { key: 'grid', icon: 'fas fa-th', label: '网格视图' },
        { key: 'list', icon: 'fas fa-list', label: '列表视图' },
        { key: 'todo', icon: 'fas fa-tasks', label: '待办事项' },
    ]

    return (
        <div className="flex items-center gap-1 mb-4">
            {views.map(({ key, icon, label }) => (
                <button
                    key={key}
                    onClick={() => onViewChange(key)}
                    className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                        currentView === key
                            ? 'bg-blue-500 text-white'
                            : 'text-gray-600 hover:bg-gray-100'
                    }`}
                >
                    <i className={`${icon} mr-1`} />
                    {label}
                </button>
            ))}
        </div>
    )
}
