import type { Settings } from './types'

const DEFAULT_SETTINGS: Settings = {
  background: 'color',
  backgroundColor: '#f5f5f5',
  gradientColor1: '#4285f4',
  gradientColor2: '#0f9d58',
  backgroundImageUrl: '',
  itemsPerRow: 5,
  defaultView: 'grid',
  showFavicons: true,
  openInNewTab: true,
  defaultSearchEngine: 'baidu',
}

chrome.runtime.onInstalled.addListener((): void => {
  console.log('Star Stream 扩展已安装')

  chrome.storage.sync.get('starStreamSettings', (data: { [key: string]: any }) => {
    if (!data.starStreamSettings) {
      chrome.storage.sync.set({ starStreamSettings: DEFAULT_SETTINGS })
    }
  })
})
