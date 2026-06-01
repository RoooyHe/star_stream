import { useState } from 'react'
import { generateMarkdown } from './utils/exportMarkdown'
import './popup.css'

function Popup() {
    const [preview, setPreview] = useState<string | null>(null)
    const [status, setStatus] = useState<{ message: string; isError: boolean } | null>(null)

    const showStatus = (message: string, isError = false) => {
        setStatus({ message, isError })
        if (!isError) {
            setTimeout(() => setStatus(null), 3000)
        }
    }

    const handlePreview = () => {
        showStatus('正在生成预览...')
        chrome.bookmarks.getTree((bookmarkTreeNodes) => {
            try {
                if (!bookmarkTreeNodes || bookmarkTreeNodes.length === 0) {
                    showStatus('获取到的收藏夹数据为空', true)
                    return
                }
                const markdown = generateMarkdown(bookmarkTreeNodes)
                if (!markdown || markdown.trim() === '') {
                    showStatus('生成的Markdown内容为空', true)
                    return
                }
                setPreview(markdown)
                showStatus('预览生成成功')
            } catch (error: any) {
                showStatus('处理书签数据时出错: ' + error.message, true)
            }
        })
    }

    const handleExport = () => {
        showStatus('正在生成导出文件...')
        chrome.bookmarks.getTree((bookmarkTreeNodes) => {
            try {
                if (!bookmarkTreeNodes || bookmarkTreeNodes.length === 0) {
                    showStatus('获取到的收藏夹数据为空', true)
                    return
                }
                const markdown = generateMarkdown(bookmarkTreeNodes)
                if (!markdown || markdown.trim() === '') {
                    showStatus('生成的Markdown内容为空', true)
                    return
                }
                // 创建并下载文件
                const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' })
                const url = URL.createObjectURL(blob)
                const link = document.createElement('a')
                link.href = url
                link.download = 'bookmarks.md'
                link.click()
                URL.revokeObjectURL(url)
                showStatus('导出成功')
            } catch (error: any) {
                showStatus('导出失败: ' + error.message, true)
            }
        })
    }

    const handleOpenNewTab = () => {
        chrome.tabs.create({ url: chrome.runtime.getURL('newtab.html') })
        showStatus('已打开新标签页')
    }

    return (
        <div className="w-[350px] p-4 text-center font-sans">
            <h1 className="text-lg font-bold text-gray-800 mb-4">Star Stream</h1>

            <div className="mb-2.5">
                <div className="flex justify-center gap-2.5 mb-2.5">
                    <button
                        onClick={handlePreview}
                        className="px-4 py-2.5 text-sm text-white rounded cursor-pointer transition-colors bg-blue-500 hover:bg-blue-600 flex-1 max-w-[150px]"
                    >
                        预览内容
                    </button>
                    <button
                        onClick={handleExport}
                        className="px-4 py-2.5 text-sm text-white rounded cursor-pointer transition-colors bg-green-600 hover:bg-green-700 flex-1 max-w-[150px]"
                    >
                        导出收藏夹为MD
                    </button>
                </div>
                <div className="flex justify-center">
                    <button
                        onClick={handleOpenNewTab}
                        className="px-4 py-2.5 text-sm text-white rounded cursor-pointer transition-colors bg-red-500 hover:bg-red-600 max-w-[200px]"
                    >
                        打开新标签页
                    </button>
                </div>
            </div>

            {preview && (
                <div className="mt-4 border-t border-gray-200 pt-2.5">
                    <h2 className="text-base text-gray-600 mt-4 mb-1">预览</h2>
                    <div className="bg-gray-50 rounded text-xs text-left border border-gray-300 p-2.5 max-h-[300px] overflow-y-auto whitespace-pre-wrap font-mono">
                        {preview}
                    </div>
                </div>
            )}

            {status && (
                <div
                    className="mt-4 text-sm min-h-5"
                    style={{ color: status.isError ? '#d23f31' : '#0b8043' }}
                >
                    {status.message}
                </div>
            )}
        </div>
    )
}

export default Popup
