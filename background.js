// 后台脚本，处理扩展的后台任务
chrome.runtime.onInstalled.addListener(function() {
    console.log('Star Stream 扩展已安装');
    
    // 初始化默认设置
    const defaultSettings = {
        background: 'color',
        backgroundColor: '#f5f5f5',
        gradientColor1: '#4285f4',
        gradientColor2: '#0f9d58',
        backgroundImageUrl: '',
        itemsPerRow: 5,
        defaultView: 'grid',
        showFavicons: true,
        openInNewTab: true
    };

    // 保存默认设置
    chrome.storage.sync.get('starStreamSettings', function(data) {
        if (!data.starStreamSettings) {
            chrome.storage.sync.set({ 'starStreamSettings': defaultSettings });
        }
    });
});
