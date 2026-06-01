import { useState, useEffect } from 'react'
import './newtab.css'
import { Header } from '../components/Header'
import { FolderPath } from '../components/FolderPath'
import { BookmarkView } from '../components/BookmarkView'
import { ViewControls } from '../components/ViewControls'
import { TodoView } from '../components/TodoView'
import { SettingsPanel } from '../components/SettingsPanel'
import { useBookmarkStore } from '../stores/bookmarkStore'
import { useSettingsStore } from '../stores/settingsStore'
import { useSearchStore } from '../stores/searchStore'
import type { ViewType } from '../types'

function NewTab() {
    const { bookmarks, isLoading, loadFolder, setView } = useBookmarkStore()
    const { settings, load: loadSettings } = useSettingsStore()
    const { setEngine } = useSearchStore()
    const [currentViewLocal, setCurrentViewLocal] = useState<ViewType>(settings.defaultView)

    useEffect(() => {
        loadSettings()
        loadFolder('1')
    }, [])

    useEffect(() => {
        setCurrentViewLocal(settings.defaultView)
    }, [settings.defaultView])

    // 同步搜索引擎
    useEffect(() => {
        setEngine(settings.defaultSearchEngine)
    }, [settings.defaultSearchEngine, setEngine])

    const handleViewChange = (view: ViewType) => {
        setCurrentViewLocal(view)
        setView(view)
    }

    // 动态背景样式
    const backgroundStyle = (() => {
        switch (settings.background) {
            case 'gradient':
                return { background: `linear-gradient(135deg, ${settings.gradientColor1}, ${settings.gradientColor2})` }
            case 'image':
                return settings.backgroundImageUrl
                    ? { backgroundImage: `url(${settings.backgroundImageUrl})`, backgroundSize: 'cover', backgroundPosition: 'center' }
                    : {}
            case 'color':
            default:
                return { backgroundColor: settings.backgroundColor }
        }
    })()

    return (
        <div className="min-h-screen flex flex-col" style={backgroundStyle}>
            <Header />

            <main className="flex-1 px-6 py-4">
                <div className="max-w-6xl mx-auto">
                    <div className="flex items-center justify-between mb-2">
                        <ViewControls currentView={currentViewLocal} onViewChange={handleViewChange} />
                    </div>

                    {currentViewLocal === 'todo' ? (
                        <TodoView />
                    ) : (
                        <>
                            <FolderPath />
                            <BookmarkView
                                bookmarks={bookmarks}
                                view={currentViewLocal}
                                itemsPerRow={settings.itemsPerRow}
                                isLoading={isLoading}
                            />
                        </>
                    )}
                </div>
            </main>

            <footer className="px-6 py-3 text-center text-xs text-gray-400 border-t border-gray-100 bg-white/50">
                Star Stream &copy; 2025
            </footer>

            <SettingsPanel />
        </div>
    )
}

export default NewTab
