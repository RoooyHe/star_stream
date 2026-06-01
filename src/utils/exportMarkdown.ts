// 书签导出为Markdown

// 使用 Chrome 内置的 BookmarkTreeNode 类型
type BookmarkTreeNode = chrome.bookmarks.BookmarkTreeNode

// 生成书签树Markdown
export function generateMarkdown(bookmarkNodes: BookmarkTreeNode[], level: number = 0): string {
    let markdown = ''

    for (const node of bookmarkNodes) {
        // 跳过根节点的直接处理
        if (level === 0) {
            if (node.children) {
                markdown += generateMarkdown(node.children, level + 1)
            }
            continue
        }

        const indent = '#'.repeat(Math.min(level, 6)) + ' '

        if (node.url) {
            // 书签
            markdown += `- [${escapeMarkdown(node.title)}](${node.url})\n`
        } else {
            // 文件夹
            markdown += `\n${indent}${escapeMarkdown(node.title)}\n\n`
            if (node.children) {
                markdown += generateMarkdown(node.children, level + 1)
            }
        }
    }

    return markdown
}

// 转义Markdown特殊字符
export function escapeMarkdown(text: string): string {
    return text
        .replace(/\[/g, '\\[')
        .replace(/]/g, '\\]')
        .replace(/\(/g, '\\(')
        .replace(/\)/g, '\\)')
        .replace(/\*/g, '\\*')
        .replace(/_/g, '\\_')
        .replace(/#/g, '\\#')
        .replace(/\|/g, '\\|')
}
