// 文件夹路径导航
import { useBookmarkStore } from '../stores/bookmarkStore'

export function FolderPath() {
    const { folderPath, navigateToPathIndex, loadFolder } = useBookmarkStore()

    const handleClick = (index: number) => {
        const targetFolder = folderPath[index]
        navigateToPathIndex(index)
        loadFolder(targetFolder.id)
    }

    return (
        <div className="flex items-center gap-1 text-sm text-gray-500 mb-3 flex-wrap">
            {folderPath.map((item, index) => (
                <span key={item.id} className="flex items-center">
                    {index > 0 && <span className="mx-1 text-gray-300">&gt;</span>}
                    <button
                        onClick={() => handleClick(index)}
                        className={`hover:text-blue-600 transition-colors ${
                            index === folderPath.length - 1 ? 'text-gray-800 font-medium' : ''
                        }`}
                    >
                        {item.title}
                    </button>
                </span>
            ))}
        </div>
    )
}
