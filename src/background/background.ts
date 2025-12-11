// 后台脚本，处理扩展的后台任务
import { Settings } from '../types';

chrome.runtime.onInstalled.addListener((): void => {
    console.log('Star Stream 扩展已安装');
    
    // 初始化默认设置
    const defaultSettings: Settings = {
        background: 'color',
        backgroundColor: '#f5f5f5',
        gradientColor1: '#4285f4',
        gradientColor2: '#0f9d58',
        backgroundImageUrl: '',
        itemsPerRow: 5,
        defaultView: 'grid',
        showFavicons: true,
        openInNewTab: true,
        defaultSearchEngine: 'baidu' // 添加默认搜索引擎
    };

    // 保存默认设置
    chrome.storage.sync.get('starStreamSettings', (data: { [key: string]: any }) => {
        if (!data.starStreamSettings) {
            chrome.storage.sync.set({ 'starStreamSettings': defaultSettings });
        }
    });
});