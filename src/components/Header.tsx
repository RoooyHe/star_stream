// Header 组件 - 包含搜索栏、时钟、设置按钮
import { Clock } from './Clock'
import { SearchBar } from './SearchBar'
import { useSettingsStore } from '../stores/settingsStore'

export function Header() {
    const { togglePanel } = useSettingsStore()

    return (
        <header className="flex items-center justify-between px-6 py-4 bg-white/80 backdrop-blur-sm border-b border-gray-100">
            <SearchBar />
            <div className="flex items-center gap-4">
                <Clock />
                <button
                    onClick={togglePanel}
                    className="px-3 py-2 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded transition-colors"
                    title="设置"
                >
                    <i className="fas fa-cog" />
                </button>
            </div>
        </header>
    )
}
