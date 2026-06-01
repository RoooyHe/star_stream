// 设置面板组件
import { useState, useEffect } from 'react'
import { useSettingsStore } from '../stores/settingsStore'
import type { BackgroundType, SearchEngine } from '../types'

export function SettingsPanel() {
    const { settings, isPanelOpen, load, update, save, reset, togglePanel } = useSettingsStore()
    const [saveStatus, setSaveStatus] = useState<string | null>(null)

    useEffect(() => {
        load()
    }, [load])

    if (!isPanelOpen) return null

    const handleSave = async () => {
        await save()
        setSaveStatus('设置已保存')
        setTimeout(() => setSaveStatus(null), 3000)
    }

    const handleReset = async () => {
        await reset()
        setSaveStatus('设置已重置')
        setTimeout(() => setSaveStatus(null), 3000)
    }

    return (
        <div className="fixed inset-0 z-50 flex justify-end">
            <div className="absolute inset-0 bg-black/20" onClick={togglePanel} />
            <div className="relative w-96 h-full bg-white shadow-xl overflow-y-auto">
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                    <h2 className="text-lg font-medium text-gray-800">设置</h2>
                    <button onClick={togglePanel} className="text-gray-400 hover:text-gray-600 transition-colors">
                        <i className="fas fa-times" />
                    </button>
                </div>

                <div className="p-6 space-y-6">
                    {/* 外观 */}
                    <div>
                        <h3 className="text-sm font-medium text-gray-600 mb-3">外观</h3>
                        <div className="space-y-3">
                            <div className="flex items-center gap-3">
                                <label className="text-sm text-gray-600 w-20">背景:</label>
                                <select
                                    value={settings.background}
                                    onChange={(e) => update({ background: e.target.value as BackgroundType })}
                                    className="flex-1 text-sm px-2 py-1.5 border border-gray-200 rounded outline-none"
                                >
                                    <option value="color">纯色</option>
                                    <option value="gradient">渐变色</option>
                                    <option value="image">图片</option>
                                </select>
                            </div>

                            {settings.background === 'color' && (
                                <div className="flex items-center gap-3">
                                    <label className="text-sm text-gray-600 w-20">背景颜色:</label>
                                    <input
                                        type="color"
                                        value={settings.backgroundColor}
                                        onChange={(e) => update({ backgroundColor: e.target.value })}
                                        className="w-8 h-8 rounded cursor-pointer"
                                    />
                                </div>
                            )}

                            {settings.background === 'gradient' && (
                                <div className="flex items-center gap-3">
                                    <label className="text-sm text-gray-600 w-20">渐变颜色:</label>
                                    <input
                                        type="color"
                                        value={settings.gradientColor1}
                                        onChange={(e) => update({ gradientColor1: e.target.value })}
                                        className="w-8 h-8 rounded cursor-pointer"
                                    />
                                    <input
                                        type="color"
                                        value={settings.gradientColor2}
                                        onChange={(e) => update({ gradientColor2: e.target.value })}
                                        className="w-8 h-8 rounded cursor-pointer"
                                    />
                                </div>
                            )}

                            {settings.background === 'image' && (
                                <div className="flex items-center gap-3">
                                    <label className="text-sm text-gray-600 w-20">图片URL:</label>
                                    <input
                                        type="text"
                                        value={settings.backgroundImageUrl}
                                        onChange={(e) => update({ backgroundImageUrl: e.target.value })}
                                        placeholder="输入图片URL..."
                                        className="flex-1 text-sm px-2 py-1.5 border border-gray-200 rounded outline-none"
                                    />
                                </div>
                            )}
                        </div>
                    </div>

                    {/* 布局 */}
                    <div>
                        <h3 className="text-sm font-medium text-gray-600 mb-3">布局</h3>
                        <div className="space-y-3">
                            <div className="flex items-center gap-3">
                                <label className="text-sm text-gray-600 w-20">每行数量:</label>
                                <input
                                    type="range"
                                    min={3}
                                    max={8}
                                    value={settings.itemsPerRow}
                                    onChange={(e) => update({ itemsPerRow: parseInt(e.target.value) })}
                                    className="flex-1"
                                />
                                <span className="text-sm text-gray-600 w-4 text-center">{settings.itemsPerRow}</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <label className="text-sm text-gray-600 w-20">默认视图:</label>
                                <select
                                    value={settings.defaultView}
                                    onChange={(e) => update({ defaultView: e.target.value as 'grid' | 'list' | 'todo' })}
                                    className="flex-1 text-sm px-2 py-1.5 border border-gray-200 rounded outline-none"
                                >
                                    <option value="grid">网格视图</option>
                                    <option value="list">列表视图</option>
                                    <option value="todo">待办事项</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* 其他 */}
                    <div>
                        <h3 className="text-sm font-medium text-gray-600 mb-3">其他</h3>
                        <div className="space-y-3">
                            <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={settings.showFavicons}
                                    onChange={(e) => update({ showFavicons: e.target.checked })}
                                    className="rounded"
                                />
                                显示网站图标
                            </label>
                            <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={settings.openInNewTab}
                                    onChange={(e) => update({ openInNewTab: e.target.checked })}
                                    className="rounded"
                                />
                                在新标签页中打开链接
                            </label>
                            <div className="flex items-center gap-3">
                                <label className="text-sm text-gray-600 w-20">搜索引擎:</label>
                                <select
                                    value={settings.defaultSearchEngine}
                                    onChange={(e) => update({ defaultSearchEngine: e.target.value as SearchEngine })}
                                    className="flex-1 text-sm px-2 py-1.5 border border-gray-200 rounded outline-none"
                                >
                                    <option value="bookmarks">书签</option>
                                    <option value="baidu">百度</option>
                                    <option value="google">Google</option>
                                    <option value="bing">Bing</option>
                                    <option value="duckduckgo">DuckDuckGo</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* 操作按钮 */}
                    <div className="flex items-center gap-3 pt-4 border-t border-gray-100">
                        <button
                            onClick={handleSave}
                            className="flex-1 px-4 py-2 text-sm text-white bg-blue-500 hover:bg-blue-600 rounded-lg transition-colors"
                        >
                            保存设置
                        </button>
                        <button
                            onClick={handleReset}
                            className="flex-1 px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors border border-gray-200"
                        >
                            重置为默认
                        </button>
                    </div>

                    {saveStatus && (
                        <div className="text-sm text-green-600 text-center">{saveStatus}</div>
                    )}
                </div>
            </div>
        </div>
    )
}
