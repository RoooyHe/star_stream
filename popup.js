// DOM加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
    // 初始化预览按钮事件
    document.getElementById('previewBookmarks').addEventListener('click', previewBookmarks);
    
    // 初始化打开新标签页按钮事件
    document.getElementById('openNewTab').addEventListener('click', openNewTabPage);
});

// 打开新标签页
function openNewTabPage() {
    // 使用chrome.runtime.getURL获取扩展中newtab.html的完整URL
    chrome.tabs.create({ url: chrome.runtime.getURL('newtab.html') });
    showStatus('已打开新标签页');
}

// 显示状态信息
function showStatus(message, isError = false) {
    const statusDiv = document.getElementById('status');
    if (statusDiv) {
        statusDiv.textContent = message;
        statusDiv.style.color = isError ? '#d23f31' : '#0b8043';
    }
    console.log(message);
}

// 预览书签Markdown内容
function previewBookmarks() {
    showStatus('正在生成预览...');
    
    try {
        chrome.bookmarks.getTree(function(bookmarkTreeNodes) {
            try {
                if (!bookmarkTreeNodes || bookmarkTreeNodes.length === 0) {
                    showStatus('获取到的收藏夹数据为空', true);
                    console.error('书签数据为空:', bookmarkTreeNodes);
                    return;
                }
                
                console.log('获取到的书签树:', JSON.stringify(bookmarkTreeNodes, null, 2));
                
                // 生成Markdown内容
                let markdown = generateMarkdown(bookmarkTreeNodes);
                
                if (!markdown || markdown.trim() === '') {
                    showStatus('生成的Markdown内容为空', true);
                    return;
                }
                
                // 显示预览内容
                const previewContainer = document.getElementById('previewContainer');
                const previewContent = document.getElementById('previewContent');
                
                previewContent.textContent = markdown;
                previewContainer.style.display = 'block';
                
                showStatus('预览生成成功！');
            } catch (error) {
                console.error('处理书签数据时出错:', error);
                showStatus('处理书签数据时出错: ' + error.message, true);
            }
        });
    } catch (error) {
        console.error('获取书签树时出错:', error);
        showStatus('获取书签树时出错: ' + error.message, true);
    }
}

// 导出收藏夹为Markdown文件
document.getElementById('exportBookmarks').addEventListener('click', function() {
    showStatus('正在获取收藏夹数据...');
    
    try {
        chrome.bookmarks.getTree(function(bookmarkTreeNodes) {
            try {
                if (!bookmarkTreeNodes || bookmarkTreeNodes.length === 0) {
                    showStatus('获取到的收藏夹数据为空', true);
                    console.error('书签数据为空:', bookmarkTreeNodes);
                    return;
                }
                
                console.log('获取到的书签树:', JSON.stringify(bookmarkTreeNodes, null, 2));
                showStatus('正在生成Markdown内容...');
                
                // 生成Markdown内容
                let markdown = generateMarkdown(bookmarkTreeNodes);
                
                if (!markdown || markdown.trim() === '') {
                    showStatus('生成的Markdown内容为空', true);
                    return;
                }
                
                console.log('生成的Markdown内容长度:', markdown.length);
                showStatus('正在创建下载...');
                
                // 创建Blob对象
                const blob = new Blob([markdown], {type: 'text/markdown'});
                
                // 创建下载链接
                const url = URL.createObjectURL(blob);
                
                // 创建下载元素并触发下载
                const a = document.createElement('a');
                a.href = url;
                a.download = 'bookmarks_' + new Date().toISOString().slice(0, 10) + '.md';
                document.body.appendChild(a);
                a.click();
                
                // 清理
                setTimeout(function() {
                    document.body.removeChild(a);
                    URL.revokeObjectURL(url);
                    showStatus('收藏夹导出成功！');
                }, 100);
            } catch (error) {
                console.error('处理书签数据时出错:', error);
                showStatus('处理书签数据时出错: ' + error.message, true);
            }
        });
    } catch (error) {
        console.error('获取书签树时出错:', error);
        showStatus('获取书签树时出错: ' + error.message, true);
    }
});

// 递归生成Markdown格式的收藏夹内容
function generateMarkdown(bookmarkNodes, level = 0) {
    let markdown = '';
    
    for (let i = 0; i < bookmarkNodes.length; i++) {
        const node = bookmarkNodes[i];
        
        // 跳过根节点的直接处理
        if (level === 0) {
            if (node.children) {
                // 修复：递归调用时增加level，确保子节点不会被当作根节点处理
                markdown += generateMarkdown(node.children, level + 1);
            }
            continue;
        }
        
        // 添加标题或链接
        const indent = '#'.repeat(Math.min(level, 6)) + ' ';
        
        if (node.url) {
            // 这是一个书签
            markdown += `- [${escapeMarkdown(node.title)}](${node.url})\n`;
        } else {
            // 这是一个文件夹
            markdown += `\n${indent}${escapeMarkdown(node.title)}\n\n`;
            
            // 递归处理子节点
            if (node.children) {
                markdown += generateMarkdown(node.children, level + 1);
            }
        }
    }
    
    return markdown;
}

// 转义Markdown特殊字符
function escapeMarkdown(text) {
    return text
        .replace(/\[/g, '\\[')
        .replace(/]/g, '\\]')
        .replace(/\(/g, '\\(')
        .replace(/\)/g, '\\)')
        .replace(/\*/g, '\\*')
        .replace(/\_/g, '\\_')
        .replace(/\#/g, '\\#')
        .replace(/\|/g, '\\|');
}