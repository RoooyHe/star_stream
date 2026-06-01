import { DEFAULT_SETTINGS } from './types'

chrome.runtime.onInstalled.addListener((): void => {
  console.log('Star Stream extension installed')

  // Initialize default settings on first install
  chrome.storage.sync.get('starStreamSettings', (data: { [key: string]: unknown }) => {
    if (!data.starStreamSettings) {
      chrome.storage.sync.set({ starStreamSettings: DEFAULT_SETTINGS })
    }
  })
})
