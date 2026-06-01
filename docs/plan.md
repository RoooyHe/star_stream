# StarStream Plasmo 转型实施计划

## 1. 现状审计

### 1.1 文件清单与代码量

| 文件 | 行数 | 职责 |
|---|---|---|
| `src/newtab/newtab.ts` | 1376 | 核心逻辑，6个模块全在此文件 |
| `src/newtab/newtab.html` | 162 | 新标签页 HTML 骨架 |
| `src/newtab/newtab.css` | 1168 | 新标签页全部样式 |
| `src/popup/popup.ts` | 193 | Popup 书签导出 |
| `src/popup/popup.html` | 27 | Popup HTML |
| `src/popup/style.css` | 99 | Popup 样式 |
| `src/background/background.ts` | 27 | 安装时初始化默认设置 |
| `src/utils/lunar.ts` | 226 | 农历转换模块 |
| `src/types/index.ts` | 56 | Settings/Bookmark/Task/WeeklyTodos/Festival/LunarDate/SolarDate |
| `src/types/chrome.d.ts` | 49 | 自定义 Chrome API 类型声明 |
| `manifest.json` | 50 | MV3 manifest |
| **总计** | **~3433** | |

### 1.2 newtab.ts 模块拆解

| 模块 | 行范围 | 核心函数 | 全局变量依赖 |
|---|---|---|---|
| `Utils` | L28-56 | `escapeHtml`, `formatDateTime`, `getFaviconDomain` | 无 |
| `DateTime` | L59-160 | `updateDateTime`, `getNextFestival`, `updateNextFestival` | 无 |
| `SearchEngine` | L163-234 | `performWebSearch`, `searchBookmarks` | `currentSearchEngine`, `currentSelectedEngineIndex`, `bookmarksData` |
| `Bookmarks` | L237-442 | `load`, `render`, `addClickEvents`, `updateFolderPath`, `findPathToFolder` | `currentFolderId`, `bookmarksData`, `settings` |
| `Search` | L445-542 | `handleSearch`, `initSearchEnginesList`, `updateSelectedEngine` | `currentSearchEngine`, `currentSelectedEngineIndex` |
| `View` | L545-596 | `switchView` | `bookmarksData` |
| `Todo` | L599-942 | `createTask`, `render`, `renderTaskTree`, `getWeekNumber`, `formatDateRange`, `setupEvents`, `addTaskDialog`, `addTask`, `findTaskById`, `toggleTaskComplete`, `completeAllChildren`, `deleteTask`, `removeTaskFromChildren`, `setTaskDDL` | `taskIdCounter` |
| `Settings` | L945-1203 | `togglePanel`, `handleBackgroundTypeChange`, `load`, `apply`, `save`, `reset`, `updateSearchEngineDisplay` | `settings`, `currentSearchEngine` |
| `EventListeners` | L1206-1347 | `init` | 间接依赖所有全局变量 |
| `App` | L1350-1376 | `init` | 无 |

### 1.3 全局变量清单

| 变量 | 类型 | 初始值 | 使用模块 |
|---|---|---|---|
| `currentFolderId` | `string` | `'0'` | Bookmarks, SearchEngine |
| `bookmarksData` | `Bookmark[]` | `[]` | Bookmarks, View, SearchEngine |
| `settings` | `Settings` | 见 L7-18 | Bookmarks, Settings, View |
| `currentSearchEngine` | `string` | `'baidu'` | SearchEngine, Search, Settings |
| `currentSelectedEngineIndex` | `number` | `-1` | Search, EventListeners |
| `taskIdCounter` | `number` | `1` | Todo |

### 1.4 关键痛点

1. **1376行单文件** -- 6个业务模块+3个基础设施模块全部内联，无法独立测试
2. **命令式DOM** -- 所有UI通过 `innerHTML` 字符串拼接 + `getElementById` 查询，无响应式更新
3. **无组件化** -- 搜索框、书签卡片、日历弹窗等不可复用
4. **全局状态散落** -- 6个全局变量跨模块共享，无统一管理
5. **无HMR** -- 每次改动需手动刷新扩展页面
6. **Tailwind形同虚设** -- 引入了 Tailwind v3 但零使用，1168行手写CSS
7. **prompt/confirm交互** -- Todo添加和DDL设置使用浏览器原生弹窗，体验差
8. **Manifest手动维护** -- 入口路径、权限声明全部手写

---

## 2. 目标架构

### 2.1 技术选型

| 项目 | 现状 | 目标 | 理由 |
|---|---|---|---|
| 框架 | 无 | Plasmo + React 18 | 自动manifest/HMR/多入口 |
| 构建工具 | tsc + tailwindcss CLI | Plasmo内置(Parcel) | 开发体验大幅提升 |
| UI | innerHTML命令式 | React JSX声明式 | 组件化+响应式 |
| 状态管理 | 6个全局变量 | Zustand | 轻量(1KB)，支持subscribe |
| CSS | 1168行手写 | Tailwind CSS v4 | 实际使用，替代手写 |
| Chrome类型 | 自定义chrome.d.ts | @types/chrome(Plasmo内置) | 完整且自动更新 |
| 存储同步 | 手动读写chrome.storage | @plasmohq/storage hook | 自动序列化+跨上下文同步 |
| 交互弹窗 | prompt/confirm | React对话框组件 | 自定义UI，可定制 |

### 2.2 目录结构

```
src/
  tabs/
    newtab.tsx                  # 新标签页入口 (Plasmo约定)
  popup.tsx                    # Popup入口 (Plasmo约定，根目录)
  background.ts                # Background script (Plasmo约定)
  components/
    search/
      SearchBox.tsx             # 搜索输入框
      SearchEngineList.tsx      # 搜索引擎下拉列表
    bookmarks/
      BookmarkView.tsx          # 书签视图容器(网格/列表切换)
      BookmarkCard.tsx          # 网格视图-书签卡片
      FolderCard.tsx            # 网格视图-文件夹卡片
      BookmarkListItem.tsx      # 列表视图-书签行
      FolderListItem.tsx        # 列表视图-文件夹行
      FolderPath.tsx            # 面包屑路径导航
      ViewControls.tsx          # 网格/列表/Todo切换按钮
    todo/
      TodoView.tsx              # Todo视图容器
      TodoItem.tsx              # 单个任务(递归子任务)
      TodoAddDialog.tsx         # 添加任务对话框(替代prompt)
    settings/
      SettingsPanel.tsx         # 设置面板
      BackgroundSettings.tsx    # 背景设置(纯色/渐变/图片)
      LayoutSettings.tsx        # 布局设置
      OtherSettings.tsx         # 其他设置
    header/
      Header.tsx                # 顶部栏(搜索+时间)
      DateTimeDisplay.tsx       # 时间/日期/节日
      CalendarPopup.tsx         # 日历弹窗
    common/
      Loading.tsx               # 加载状态
      Dialog.tsx                # 通用对话框(替代confirm)
  hooks/
    useBookmarks.ts             # 书签CRUD+文件夹导航
    useSearch.ts                # 搜索逻辑
    useSettings.ts              # 设置读写
    useTodo.ts                  # 待办事项CRUD
    useDateTime.ts              # 时间/日期/节日
  stores/
    bookmarkStore.ts            # 书签状态
    settingsStore.ts            # 设置状态
    todoStore.ts                # Todo状态
    searchStore.ts              # 搜索状态
  utils/
    lunar.ts                    # 农历转换(原样迁移)
    escapeHtml.ts               # HTML转义(原样迁移)
    formatDate.ts               # 日期格式化(原样迁移)
    favicon.ts                  # Favicon URL生成(原样迁移)
    weekUtils.ts                # 周数计算(从Todo提取)
    exportMarkdown.ts           # 书签导出Markdown(从popup提取)
  types/
    index.ts                    # 类型定义(精简)
  assets/
    logo.png                    # 扩展图标
tailwind.config.ts
postcss.config.js
package.json
tsconfig.json
```

> **Plasmo文件约定**:
> - `src/tabs/newtab.tsx` -> 自动注册 `chrome_url_overrides.newtab`
> - `src/popup.tsx` -> 自动注册 `action.default_popup`
> - `src/background.ts` -> 自动注册 `background.service_worker`
> - 同名CSS文件自动注入，如 `newtab.css` 伴生 `newtab.tsx`

---

## 3. 逐Phase实施

### Phase 0: 项目脚手架 (0.5天)

**目标**: Plasmo空项目能跑通HMR

**步骤**:

1. 创建 `plasmo` 分支
2. 清理旧构建产物 (`dist/`, 旧`package.json` scripts)
3. 安装依赖:
   ```
   npm install plasmo react react-dom zustand @plasmohq/storage
   npm install -D @types/chrome @types/react @types/react-dom typescript tailwindcss @tailwindcss/vite
   ```
4. 配置 `package.json` scripts:
   ```json
   { "dev": "plasmo dev", "build": "plasmo build", "preview": "plasmo preview" }
   ```
5. 创建最小 `src/tabs/newtab.tsx`:
   ```tsx
   export default function NewTab() { return <div>Star Stream</div> }
   ```
6. 创建最小 `src/popup.tsx`:
   ```tsx
   export default function Popup() { return <div>Star Stream Popup</div> }
   ```
7. 创建 `src/background.ts` (空壳)
8. 配置 Tailwind v4 + PostCSS
9. 运行 `npm run dev`，Chrome加载 `build/dev/chrome-mv3-dev`

**验证**:
- [ ] `npm run dev` 启动无报错
- [ ] Chrome加载开发版扩展成功
- [ ] 新标签页显示 "Star Stream"
- [ ] 修改tsx文件后自动HMR刷新

---

### Phase 1: 基础设施层 (1天)

**目标**: 迁移类型、工具函数、Store，不涉及UI

#### 1.1 类型定义

**源**: `src/types/index.ts` (L1-56) + `src/types/chrome.d.ts` (L1-49)

**操作**:
- 删除 `chrome.d.ts`，Plasmo已内置 `@types/chrome`
- `src/types/index.ts` 保留以下类型(原样):
  - `Settings` (L3-14): background类型/颜色/布局/搜索引擎配置
  - `Bookmark` (L17-23): id/title/url/children
  - `Festival` (L26-30): name/month/day/isLunar
  - `LunarDate` (L33-37): year/month/day/isLeap/leapMonth
  - `SolarDate` (L40-43): year/month/day
  - `Task` (L45-52): id/text/completed/parentId/children/createdAt/completedAt/ddl
  - `WeeklyTodos` (L54-56): `[weekNumber: number]: Task[]`
- 新增辅助类型:
  ```typescript
  export type SearchEngine = 'bookmarks' | 'baidu' | 'google' | 'bing' | 'duckduckgo'
  export type ViewType = 'grid' | 'list' | 'todo'
  export type BackgroundType = 'color' | 'gradient' | 'image'
  ```
- 删除 `BookmarkTreeNode` (用 `chrome.bookmarks.BookmarkTreeNode` 替代)

#### 1.2 工具函数迁移

| 源 (newtab.ts) | 目标 | 改动 |
|---|---|---|
| `Utils.escapeHtml` (L30-41) | `src/utils/escapeHtml.ts` | 纯函数，无改动 |
| `Utils.formatDateTime` (L44-46) | `src/utils/formatDate.ts` | 纯函数，无改动 |
| `Utils.getFaviconDomain` (L49-56) | `src/utils/favicon.ts` | 纯函数，无改动 |
| `lunar.ts` (全文226行) | `src/utils/lunar.ts` | 整体迁移，仅改import路径 |
| `Todo.getWeekNumber` (L736-740) | `src/utils/weekUtils.ts` | 提取为独立函数 |
| `Todo.formatDateRange` (L743-752) | `src/utils/weekUtils.ts` | 提取为独立函数 |
| `popup.ts` generateMarkdown (L147-180) | `src/utils/exportMarkdown.ts` | 提取为独立函数 |
| `popup.ts` escapeMarkdown (L183-193) | `src/utils/exportMarkdown.ts` | 提取为独立函数 |

#### 1.3 Zustand Store

**`src/stores/settingsStore.ts`** -- 对应 `settings` 全局变量 + `Settings` 模块 (L945-1203)

```typescript
import { create } from 'zustand'
import type { Settings, SearchEngine } from '../types'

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
  defaultSearchEngine: 'baidu'
}

interface SettingsState {
  settings: Settings
  isPanelOpen: boolean
  load: () => Promise<void>
  update: (partial: Partial<Settings>) => void
  save: () => Promise<void>
  reset: () => Promise<void>
  togglePanel: () => void
}
```

关键行为映射:
| 旧函数 | 新Store方法 |
|---|---|
| `Settings.load()` (L986-1034) | `settingsStore.load()` -- 读chrome.storage |
| `Settings.apply()` (L1037-1068) | React组件useMemo根据settings计算style |
| `Settings.save()` (L1071-1118) | `settingsStore.save()` -- 写chrome.storage |
| `Settings.reset()` (L1121-1186) | `settingsStore.reset()` -- 恢复DEFAULT_SETTINGS |
| `Settings.togglePanel()` (L948-953) | `settingsStore.togglePanel()` |
| `Settings.handleBackgroundTypeChange()` (L956-983) | React条件渲染，无需此函数 |

**`src/stores/bookmarkStore.ts`** -- 对应 `currentFolderId` + `bookmarksData` + `Bookmarks` 模块

```typescript
interface BookmarkState {
  bookmarks: Bookmark[]
  currentFolderId: string
  folderPath: Array<{ id: string; title: string }>
  isLoading: boolean
  load: (folderId: string) => Promise<void>
  search: (term: string) => Promise<void>
  navigateToFolder: (folderId: string) => void
  navigateToRoot: () => void
}
```

关键行为映射:
| 旧函数 | 新Store方法 |
|---|---|
| `Bookmarks.load('1')` (L240-267) | `bookmarkStore.load(folderId)` |
| `Bookmarks.render()` (L270-354) | React组件根据bookmarks渲染，无需此函数 |
| `Bookmarks.addClickEvents()` (L357-381) | React onClick，无需此函数 |
| `Bookmarks.updateFolderPath()` (L384-419) | `bookmarkStore.load()` 内自动更新folderPath |
| `Bookmarks.findPathToFolder()` (L422-442) | 内部递归工具函数 |

**`src/stores/todoStore.ts`** -- 对应 `taskIdCounter` + `Todo` 模块

```typescript
interface TodoState {
  weeklyTodos: WeeklyTodos
  taskIdCounter: number
  currentWeekNumber: number
  load: () => Promise<void>
  addTask: (weekNumber: number, text: string, parentId: number | null, ddl?: string | null) => Promise<void>
  toggleTask: (weekNumber: number, taskId: number) => Promise<void>
  deleteTask: (weekNumber: number, taskId: number) => Promise<void>
  setTaskDDL: (weekNumber: number, taskId: number, ddl: string) => Promise<void>
}
```

关键行为映射:
| 旧函数 | 新Store方法 |
|---|---|
| `Todo.createTask()` (L602-613) | store内部调用 |
| `Todo.render()` (L616-663) | React组件渲染 |
| `Todo.renderTaskTree()` (L666-733) | `<TodoItem>` 递归组件 |
| `Todo.addTaskDialog()` (L800-814) | React对话框组件(替代prompt/confirm) |
| `Todo.addTask()` (L817-843) | `todoStore.addTask()` |
| `Todo.toggleTaskComplete()` (L860-880) | `todoStore.toggleTask()` |
| `Todo.deleteTask()` (L894-909) | `todoStore.deleteTask()` |
| `Todo.setTaskDDL()` (L922-942) | `todoStore.setTaskDDL()` + React日期选择器 |

**`src/stores/searchStore.ts`** -- 对应 `currentSearchEngine` + `currentSelectedEngineIndex` + `SearchEngine` + `Search`

```typescript
interface SearchState {
  searchTerm: string
  currentEngine: SearchEngine
  selectedEngineIndex: number
  isEnginesListOpen: boolean
  setSearchTerm: (term: string) => void
  setEngine: (engine: SearchEngine) => void
  setSelectedEngineIndex: (index: number) => void
  toggleEnginesList: () => void
  closeEnginesList: () => void
  performWebSearch: (term: string, engine: SearchEngine) => void
  searchBookmarks: (term: string) => Promise<void>
}
```

关键行为映射:
| 旧函数 | 新Store方法 |
|---|---|
| `SearchEngine.performWebSearch()` (L166-188) | `searchStore.performWebSearch()` |
| `SearchEngine.searchBookmarks()` (L191-234) | `searchStore.searchBookmarks()` |
| `Search.handleSearch()` (L448-473) | 组件onChange -> store.setSearchTerm + 条件逻辑 |
| `Search.initSearchEnginesList()` (L476-527) | React渲染+onClick，无需此函数 |
| `Search.updateSelectedEngine()` (L530-542) | React状态驱动，无需此函数 |

**验证**:
- [ ] 所有Store可独立创建和更新状态
- [ ] chrome.storage读写正常
- [ ] 工具函数单元测试通过
- [ ] `tsc --noEmit` 编译通过

---

### Phase 2: Popup页面 (0.5天)

**目标**: 完成最简单页面，验证Plasmo完整链路

**源文件**:
- `src/popup/popup.html` (L1-27)
- `src/popup/popup.ts` (L1-193)
- `src/popup/style.css` (L1-99)

**目标**: `src/popup.tsx`

**组件拆分**:

```
popup.tsx
  |-- ExportButton          # "导出收藏夹为MD" 按钮
  |-- PreviewButton         # "预览内容" 按钮
  |-- OpenNewTabButton      # "打开新标签页" 按钮
  |-- PreviewContent        # 预览区域 (markdown文本)
  |-- StatusMessage         # 状态消息
```

**迁移细节**:

| 旧代码 | 新代码 |
|---|---|
| `chrome.bookmarks.getTree()` (popup.ts L47) | `useBookmarks` hook内封装 |
| `generateMarkdown()` (popup.ts L147-180) | `src/utils/exportMarkdown.ts` (已在Phase 1迁移) |
| `escapeMarkdown()` (popup.ts L183-193) | `src/utils/exportMarkdown.ts` (已在Phase 1迁移) |
| `showStatus()` (popup.ts L33-40) | React state `{ message, isError }` |
| `document.getElementById('previewContent')` | JSX `<pre>` 元素 + ref |
| `style.css` 手写样式 | Tailwind类名替代 |
| `popup.html` 静态结构 | JSX return |

**CSS替换示例**:

| 手写CSS | Tailwind替代 |
|---|---|
| `body { width: 350px; text-align: center; padding: 15px; }` | `className="w-[350px] text-center p-4"` |
| `button { padding: 10px 15px; font-size: 14px; background-color: #4285f4; color: white; border: none; border-radius: 4px; cursor: pointer; }` | `className="px-4 py-2.5 text-sm bg-[#4285f4] text-white border-none rounded cursor-pointer"` |
| `#previewContent { background-color: #f8f9fa; border-radius: 4px; font-size: 12px; }` | `className="bg-[#f8f9fa] rounded text-xs"` |

**验证**:
- [ ] Popup弹窗正常显示
- [ ] 预览功能: 点击后显示Markdown内容
- [ ] 导出功能: 点击后下载.md文件
- [ ] 打开新标签页功能正常
- [ ] 样式与旧版一致

---

### Phase 3: Newtab骨架 + Header (1天)

**目标**: 新标签页基本布局可用，搜索/时间/日历可交互

#### 3.1 页面骨架

**`src/tabs/newtab.tsx`**:

```tsx
import { Header } from '../components/header/Header'
import { BookmarkView } from '../components/bookmarks/BookmarkView'
import { TodoView } from '../components/todo/TodoView'
import { SettingsPanel } from '../components/settings/SettingsPanel'
import { useSettingsStore } from '../stores/settingsStore'
import { ViewControls } from '../components/bookmarks/ViewControls'

export default function NewTab() {
  const { settings, isPanelOpen } = useSettingsStore()
  const [currentView, setCurrentView] = useState<'grid' | 'list' | 'todo'>(settings.defaultView)

  const backgroundStyle = useMemo(() => {
    switch (settings.background) {
      case 'color': return { backgroundColor: settings.backgroundColor }
      case 'gradient': return { background: `linear-gradient(135deg, ${settings.gradientColor1}, ${settings.gradientColor2})` }
      case 'image': return { backgroundImage: `url(${settings.backgroundImageUrl})`, backgroundSize: 'cover', backgroundPosition: 'center' }
    }
  }, [settings])

  return (
    <div style={backgroundStyle} className="min-h-screen">
      <Header />
      <main className="container mx-auto px-4">
        <ViewControls currentView={currentView} onViewChange={setCurrentView} />
        {currentView === 'todo' ? <TodoView /> : <BookmarkView viewType={currentView} />}
      </main>
      <footer>...</footer>
      {isPanelOpen && <SettingsPanel />}
    </div>
  )
}
```

这替代了:
- `App.init()` (L1353-1370) -- React组件生命周期替代
- `Settings.apply()` (L1037-1068) -- useMemo替代
- `View.switchView()` (L548-596) -- 条件渲染替代classList操作

#### 3.2 Header组件

**`src/components/header/Header.tsx`**:

```
Header
  |-- SearchBox.tsx              # 搜索输入框 + 搜索引擎列表
  |   |-- SearchEngineList.tsx   # 搜索引擎下拉
  |-- DateTimeDisplay.tsx        # 时间/日期/节日倒计时
  |   |-- CalendarPopup.tsx      # 日历弹窗(点击时间弹出)
```

**DateTimeDisplay.tsx** -- 对应 `DateTime` 模块 (L59-160):

| 旧代码 | 新代码 |
|---|---|
| `setInterval(() => DateTime.updateDateTime(), 1000)` (L1358) | `useEffect` + `setInterval` |
| `document.getElementById('currentTime').textContent = ...` (L86) | React state `currentTime` |
| `DateTime.festivals` 数组 (L62-75) | 组件内常量(原样) |
| `DateTime.getNextFestival()` (L101-149) | `useDateTime` hook内逻辑(原样) |
| `DateTime.updateNextFestival()` (L152-160) | useEffect内调用 |
| 农历节日: `LunarCalendar.getLunarFestivalDate()` | `import LunarCalendar from '../utils/lunar'` |

**SearchBox.tsx** -- 对应 `Search` + `SearchEngine` 模块:

| 旧代码 | 新代码 |
|---|---|
| `<input id="searchInput">` (newtab.html L16) | `<input value={searchTerm} onChange={...}>` |
| `Search.handleSearch()` (L448-473) | `onChange` handler + searchStore |
| `Search.initSearchEnginesList()` (L476-527) | `<SearchEngineList>` React组件 |
| `Search.updateSelectedEngine()` (L530-542) | React state `selectedEngineIndex` |
| 键盘导航 (EventListeners L1236-1298) | `onKeyDown` handler |
| `SearchEngine.performWebSearch()` (L166-188) | `searchStore.performWebSearch()` |
| `SearchEngine.searchBookmarks()` (L191-234) | `searchStore.searchBookmarks()` |

**搜索引擎URL映射** (原L174-186):
```typescript
const SEARCH_URLS: Record<SearchEngine, string> = {
  baidu: 'https://www.baidu.com/s?wd=',
  google: 'https://www.google.com/search?q=',
  bing: 'https://www.bing.com/search?q=',
  duckduckgo: 'https://duckduckgo.com/?q=',
}
```

**CalendarPopup.tsx** -- 对应日历弹窗(当前嵌入在HTML中):

- 弹窗显隐: React state `isCalendarOpen` 替代 DOM操作
- 月份导航: state `calendarYear` + `calendarMonth`
- 农历标注: `LunarCalendar.solar2lunar()` 计算每日农历
- 节日标注: `DateTime.festivals` 列表匹配
- 渲染: JSX `.map()` 替代 innerHTML拼接

**验证**:
- [ ] 新标签页显示时间/日期，每秒更新
- [ ] 节日倒计时显示正确
- [ ] 点击时间弹出日历弹窗
- [ ] 日历显示农历/节日标记
- [ ] 搜索框输入触发搜索
- [ ] 搜索引擎下拉列表显示/隐藏正常
- [ ] 键盘上下选择搜索引擎正常
- [ ] Enter执行搜索，Escape关闭列表

---

### Phase 4: 书签模块 (1.5天)

**目标**: 书签网格/列表视图、文件夹导航完整

#### 4.1 组件树

```
BookmarkView.tsx               # 容器，根据viewType切换
  |-- FolderPath.tsx           # 面包屑 (对应Bookmarks.updateFolderPath L384-419)
  |-- BookmarkGridView.tsx     # 网格视图
  |   |-- BookmarkCard.tsx     # 单个书签 (对应render L288-300)
  |   |-- FolderCard.tsx       # 文件夹 (对应render L302-312)
  |-- BookmarkListView.tsx     # 列表视图
      |-- BookmarkListItem.tsx # 书签行 (对应render L318-330)
      |-- FolderListItem.tsx   # 文件夹行 (对应render L334-344)
```

#### 4.2 关键迁移

**书签加载** -- 对应 `Bookmarks.load()` (L240-267):

```typescript
// useBookmarks.ts hook
function useBookmarks() {
  const { bookmarks, currentFolderId, folderPath, load, navigateToFolder } = useBookmarkStore()

  useEffect(() => {
    load('1') // 默认加载书签栏
  }, [])

  return { bookmarks, folderPath, navigateToFolder }
}
```

旧: `chrome.bookmarks.getSubTree()` + `innerHTML` + `addClickEvents()`
新: `chrome.bookmarks.getChildren()` + Zustand store + React组件

**书签渲染** -- 对应 `Bookmarks.render()` (L270-354):

| 旧方式 | 新方式 |
|---|---|
| `innerHTML` 拼接HTML字符串 | JSX `.map()` 渲染组件列表 |
| `settings.showFavicons` 全局变量 | `useSettingsStore().settings.showFavicons` |
| Favicon: `google.com/s2/favicons?domain=...&sz=32` (L292) | `getFaviconUrl()` 工具函数 |
| `onerror="this.style.display='none';..."` (L293) | React `onError` handler |
| `bookmark.title || '无标题'` (L297) | 组件内三元表达式 |
| `bookmark.children.length + ' 项'` (L310) | 组件内计算 |

**Favicon URL** -- 对应 `Utils.getFaviconDomain()` (L49-56):

现有使用 Google Favicon API: `https://www.google.com/s2/favicons?domain=...&sz=32`
封装为:
```typescript
// src/utils/favicon.ts
export function getFaviconUrl(pageUrl: string): string {
  const domain = getFaviconDomain(pageUrl)
  return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=32`
}
```

**文件夹导航** -- 对应 `Bookmarks.updateFolderPath()` (L384-419) + `findPathToFolder()` (L422-442):

旧: 递归查找路径 -> innerHTML拼接 -> querySelectorAll绑定click
新: Store存储 `folderPath: Array<{id, title}>` -> JSX map渲染 -> onClick直接调用 `navigateToFolder`

**点击事件** -- 对应 `Bookmarks.addClickEvents()` (L357-381):

| 旧 | 新 |
|---|---|
| `querySelectorAll` + `addEventListener` | JSX `onClick` |
| `window.open(url, '_blank')` (L368) | `settings.openInNewTab ? window.open(url, '_blank') : window.location.href = url` |
| 文件夹: `Bookmarks.load(id)` (L376) | `bookmarkStore.navigateToFolder(id)` |

**视图切换** -- 对应 `View.switchView()` (L548-596):

旧: `classList.remove/add` + 条件调用 `Bookmarks.render()` / `Todo.render()`
新: React条件渲染 `{currentView === 'grid' ? <BookmarkGridView /> : currentView === 'list' ? <BookmarkListView /> : <TodoView />}`

**CSS变量** -- `--items-per-row` (L1062):

旧: `document.documentElement.style.setProperty('--items-per-row', '5')`
新: React inline style `style={{ gridTemplateColumns: `repeat(${settings.itemsPerRow}, 1fr)` }}`

**验证**:
- [ ] 网格视图正常显示书签/文件夹
- [ ] 列表视图正常显示
- [ ] 点击文件夹进入子目录
- [ ] 面包屑路径正确，可点击返回
- [ ] 书签点击打开链接(当前页/新标签页)
- [ ] Favicon正常加载，加载失败显示默认图标
- [ ] 空文件夹显示"此文件夹为空"
- [ ] 搜索书签功能正常

---

### Phase 5: Todo模块 (1.5天)

**目标**: 待办事项完整功能，含树形子任务、DDL、周视图

#### 5.1 组件树

```
TodoView.tsx                   # 容器 (对应Todo.render L616-663)
  |-- TodoHeader.tsx           # 周数/日期范围/添加按钮 (对应L632-638)
  |-- TodoList.tsx             # 任务列表
  |   |-- TodoItem.tsx         # 单个任务(递归) (对应renderTaskTree L666-733)
  |       |-- TodoItem.tsx     # 子任务(递归)
  |-- TodoAddDialog.tsx        # 添加任务对话框 (替代addTaskDialog L800-814)
  |-- EmptyTodo.tsx            # 空状态 (对应L643-647)
```

#### 5.2 核心改造: renderTaskTree -> TodoItem递归组件

**旧** (L666-733): `renderTaskTree` 返回HTML字符串，`margin-left: level*20px`缩进

**新**:
```tsx
interface TodoItemProps {
  task: Task
  weekNumber: number
  level: number
}

function TodoItem({ task, weekNumber, level }: TodoItemProps) {
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [showDdlPicker, setShowDdlPicker] = useState(false)
  const isOverdue = task.ddl && !task.completed && new Date(task.ddl) < new Date()

  return (
    <div className={`todo-item ${task.completed ? 'completed' : ''} ${isOverdue ? 'overdue' : ''}`}
         style={{ marginLeft: level * 20 }}>
      <div className="todo-main">
        <input type="checkbox" checked={task.completed}
               onChange={() => todoStore.toggleTask(weekNumber, task.id)} />
        <span className="todo-text">{task.text}</span>
        <div className="todo-actions">
          <button onClick={() => setShowAddDialog(true)} title="添加子任务">+</button>
          <button onClick={() => todoStore.deleteTask(weekNumber, task.id)} title="删除任务">x</button>
        </div>
      </div>
      <div className="todo-meta">
        <span className="todo-time">
          <i className="fas fa-calendar-plus" /> 创建: {formatDateTime(new Date(task.createdAt))}
        </span>
        {task.completedAt && (
          <span className="todo-time">
            <i className="fas fa-check-circle" /> 完成: {formatDateTime(new Date(task.completedAt))}
          </span>
        )}
        {task.ddl ? (
          <span className={`todo-time ${isOverdue ? 'overdue-time' : ''}`}>
            <i className="fas fa-calendar-times" /> 截止: {formatDateTime(new Date(task.ddl))}
          </span>
        ) : (
          <button onClick={() => setShowDdlPicker(true)} title="设置截止时间">DDL</button>
        )}
      </div>
      {task.children.map(child => (
        <TodoItem key={child.id} task={child} weekNumber={weekNumber} level={level + 1} />
      ))}
      {showAddDialog && <TodoAddDialog weekNumber={weekNumber} parentId={task.id} onClose={() => setShowAddDialog(false)} />}
      {showDdlPicker && <DdlPicker taskId={task.id} weekNumber={weekNumber} onClose={() => setShowDdlPicker(false)} />}
    </div>
  )
}
```

#### 5.3 关键改造: prompt/confirm -> React对话框

**旧** (L800-814):
```typescript
addTaskDialog(weekNumber, parentId) {
  const taskText = prompt('请输入任务内容:')       // 浏览器原生弹窗
  const setDDL = confirm('是否设置截止时间？')      // 浏览器原生弹窗
  const ddlStr = prompt('请输入截止时间 (格式: YYYY-MM-DD HH:MM):')
}
```

**新**: `<TodoAddDialog>` 组件:
```tsx
function TodoAddDialog({ weekNumber, parentId, onClose }: Props) {
  const [text, setText] = useState('')
  const [ddl, setDdl] = useState<string | null>(null)
  const [showDdl, setShowDdl] = useState(false)

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-80">
        <h3>添加任务</h3>
        <input value={text} onChange={e => setText(e.target.value)} placeholder="任务内容" />
        <label><input type="checkbox" checked={showDdl} onChange={e => setShowDdl(e.target.checked)} /> 设置截止时间</label>
        {showDdl && <input type="datetime-local" value={ddl || ''} onChange={e => setDdl(e.target.value)} />}
        <div className="flex gap-2">
          <button onClick={() => { todoStore.addTask(weekNumber, text, parentId, ddl); onClose() }}>确定</button>
          <button onClick={onClose}>取消</button>
        </div>
      </div>
    </div>
  )
}
```

同样，删除确认 (L776 `confirm('确定要删除这个任务吗？')`) 改为 React确认对话框。

#### 5.4 Store操作

| 旧函数 | 新Store方法 | 关键差异 |
|---|---|---|
| `Todo.addTask()` (L817-843) | `todoStore.addTask()` | 内部调用createTask+chrome.storage.set |
| `Todo.toggleTaskComplete()` (L860-880) | `todoStore.toggleTask()` | 含completeAllChildren逻辑 |
| `Todo.completeAllChildren()` (L883-891) | store内部辅助函数 | 递归设置子任务completedAt |
| `Todo.deleteTask()` (L894-909) | `todoStore.deleteTask()` | 含removeTaskFromChildren逻辑 |
| `Todo.removeTaskFromChildren()` (L912-919) | store内部辅助函数 | 递归从父任务children中移除 |
| `Todo.setTaskDDL()` (L922-942) | `todoStore.setTaskDDL()` | 从prompt改为React日期选择器 |
| `Todo.findTaskById()` (L846-857) | store内部辅助函数 | 递归查找 |

**验证**:
- [ ] Todo视图正常显示，周数和日期范围正确
- [ ] 添加任务对话框(非浏览器prompt)
- [ ] 任务完成/取消完成正常
- [ ] 树形子任务嵌套显示正确
- [ ] 删除任务(含确认对话框)
- [ ] DDL设置(使用日期选择器)
- [ ] 过期任务高亮显示
- [ ] 空状态显示正确
- [ ] 数据持久化到chrome.storage

---

### Phase 6: Settings模块 (1天)

**目标**: 设置面板完整功能

#### 6.1 组件树

```
SettingsPanel.tsx               # 设置面板侧边栏 (对应settings-panel div L79-158)
  |-- BackgroundSettings.tsx    # 背景设置 (对应L86-109)
  |-- LayoutSettings.tsx        # 布局设置 (对应L111-125)
  |-- OtherSettings.tsx         # 其他设置 (对应L127-150)
  |-- SettingsActions.tsx       # 保存/重置按钮 (对应L152-156)
```

#### 6.2 关键迁移

**面板显隐** -- 对应 `Settings.togglePanel()` (L948-953):

旧: `document.getElementById('settingsPanel').classList.toggle('open')`
新: `isPanelOpen` state -> React条件渲染

**背景设置** -- 对应 `Settings.handleBackgroundTypeChange()` (L956-983):

旧: 根据select值 show/hide 三个container
新: React条件渲染:
```tsx
{settings.background === 'color' && <ColorPicker />}
{settings.background === 'gradient' && <GradientPicker />}
{settings.background === 'image' && <ImageUrlInput />}
```

**设置加载** -- 对应 `Settings.load()` (L986-1034):

旧: `chrome.storage.sync.get()` -> 逐个getElementById赋值 -> handleBackgroundTypeChange -> apply
新: `settingsStore.load()` -> React自动响应式更新

**设置应用** -- 对应 `Settings.apply()` (L1037-1068):

旧: `document.body.style.backgroundColor = ...` + `document.documentElement.style.setProperty('--items-per-row', ...)`
新: NewTab组件的 `useMemo` 计算 `backgroundStyle`，BookmarkView的 `gridTemplateColumns`

**设置保存** -- 对应 `Settings.save()` (L1071-1118):

旧: 逐个 `document.getElementById` 读取值 -> 赋给settings -> `chrome.storage.sync.set()`
新: React表单受控组件 -> settings直接从Store读取 -> `settingsStore.save()`

**设置重置** -- 对应 `Settings.reset()` (L1121-1186):

旧: 恢复默认值 -> 逐个getElementById赋值 -> chrome.storage.set -> apply
新: `settingsStore.reset()` -> React自动响应式

**搜索引擎显示** -- 对应 `Settings.updateSearchEngineDisplay()` (L1189-1203):

旧: getElementById -> textContent/title赋值
新: SearchBox组件直接从store读取currentEngine

**验证**:
- [ ] 设置面板滑入/滑出正常
- [ ] 纯色背景: 颜色选择器工作
- [ ] 渐变背景: 双色选择器工作
- [ ] 图片背景: URL输入+预览工作
- [ ] 每行数量滑块实时生效
- [ ] 默认视图选择保存/读取正常
- [ ] 显示网站图标开关正常
- [ ] 新标签页打开开关正常
- [ ] 默认搜索引擎选择正常
- [ ] 保存/重置按钮功能正常
- [ ] 关闭重开扩展，设置保留

---

### Phase 7: Background Script (0.5天)

**目标**: 后台脚本迁移

**源**: `src/background/background.ts` (L1-27)

**目标**: `src/background.ts`

```typescript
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
  defaultSearchEngine: 'baidu'
}

chrome.runtime.onInstalled.addListener(() => {
  console.log('Star Stream 扩展已安装')
  chrome.storage.sync.get('starStreamSettings', (data) => {
    if (!data.starStreamSettings) {
      chrome.storage.sync.set({ starStreamSettings: DEFAULT_SETTINGS })
    }
  })
})
```

逻辑完全不变，Plasmo自动注册为service worker。

**验证**:
- [ ] 安装扩展后默认设置自动初始化

---

### Phase 8: CSS迁移 -> Tailwind (1.5天)

**目标**: 用Tailwind类名替代全部手写CSS

#### 8.1 迁移策略

**逐组件替换**，每个组件完成后删除对应的手写CSS:

| 组件 | 对应CSS范围 | Tailwind替代 |
|---|---|---|
| SearchBox | `.search-box` (L37-58) | `flex items-center bg-white rounded-3xl px-4 py-2 shadow-sm relative` |
| SearchEngineList | `.search-engines-list` (L61-126) | `absolute top-full left-0 w-full bg-white rounded-xl shadow-lg z-50 mt-2 overflow-hidden` |
| BookmarkCard | `.bookmark-card` (L396-455) | `bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow cursor-pointer` |
| FolderCard | `.folder-card` (L457-468) | 同上 + 文件夹特殊样式 |
| BookmarkListItem | `.bookmark-list-item` (L476-522) | `flex items-center p-3 hover:bg-gray-50 rounded-lg` |
| FolderPath | `.folder-path` (L359-400) | `flex items-center gap-1 text-sm text-gray-500` |
| ViewControls | `.view-controls` (L332-357) | `flex gap-2` |
| TodoItem | `.todo-item` (L1012-1098) | 多class组合 |
| SettingsPanel | `.settings-panel` (L745-893) | `fixed top-0 right-0 h-full w-80 bg-white shadow-xl` |
| CalendarPopup | `.calendar-popup` (L161-306) | `absolute bg-white rounded-xl shadow-lg p-4 z-50` |
| Loading | `.loading` / `.spinner` (L560-578) | Tailwind animate-spin |

#### 8.2 自定义动画 (tailwind.config.ts)

对应现有 `@keyframes`:

```typescript
// tailwind.config.ts
export default {
  theme: {
    extend: {
      animation: {
        'slide-down': 'slideDown 0.2s ease',
        'fade-in': 'fadeIn 0.3s ease',
        'calendar-slide': 'calendarSlideDown 0.3s ease',
      },
      keyframes: {
        slideDown: {
          from: { opacity: '0', transform: 'translateY(-10px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        calendarSlideDown: {
          from: { opacity: '0', transform: 'translateY(-20px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
}
```

对应源码:
| 动画 | 源位置 |
|---|---|
| `slideDown` | newtab.css L80-89 |
| `fadeIn` | newtab.css L155-158 |
| `calendarSlideDown` | newtab.css L174-183 |

#### 8.3 需保留的补充CSS

少量CSS用Tailwind不方便表达，写入 `src/tabs/newtab.css` (Plasmo自动伴生加载):

```css
/* 日历节日标记 ::after 伪元素 */
.calendar-day.festival::after { ... }

/* CSS变量(如仍需要) */
:root { --items-per-row: 5; }
```

#### 8.4 响应式

源码中有3处 `@media (max-width: 768px)`:
- newtab.css L307-316 (日历移动端)
- newtab.css L948-966 (Todo移动端)
- newtab.css L1139-1168 (Todo详细视图移动端)

Tailwind替代: `md:` 前缀，如 `grid-cols-2 md:grid-cols-5`

**验证**:
- [ ] 所有页面视觉效果与旧版一致
- [ ] 响应式布局: 桌面端/移动端
- [ ] 动画: 搜索引擎下拉/日历弹窗/加载旋转
- [ ] 无残留无用CSS
- [ ] 生产构建中无未使用的Tailwind类

---

### Phase 9: 测试与收尾 (1天)

#### 9.1 功能完整性验证

| 功能 | 对应旧模块 | 验证方法 |
|---|---|---|
| 新标签页加载 | App.init | 打开新标签页，书签列表正常 |
| 书签网格视图 | Bookmarks.render (grid) | 切换到网格视图，卡片布局正确 |
| 书签列表视图 | Bookmarks.render (list) | 切换到列表视图，行布局正确 |
| 文件夹导航 | Bookmarks.load + updateFolderPath | 点击文件夹进入，面包屑返回 |
| 书签搜索 | SearchEngine.searchBookmarks | 输入关键词，搜索结果正确 |
| 网络搜索 | SearchEngine.performWebSearch | 选择引擎+Enter，新标签页打开搜索结果 |
| 搜索引擎键盘导航 | EventListeners L1236-1298 | ArrowUp/Down选择，Enter确认，Escape关闭 |
| 时间显示 | DateTime.updateDateTime | 实时更新，格式HH:MM |
| 日期显示 | DateTime.updateDateTime | 中文长格式 |
| 节日倒计时 | DateTime.getNextFestival | 距下一节日天数正确 |
| 日历弹窗 | CalendarPopup | 点击时间弹出，月份导航，农历/节日标记 |
| Todo视图 | Todo.render | 周数/日期范围正确 |
| 添加任务 | Todo.addTaskDialog + addTask | 对话框(非prompt)，含DDL选项 |
| 完成任务 | Todo.toggleTaskComplete | 勾选/取消，子任务联动 |
| 删除任务 | Todo.deleteTask | 确认对话框(非confirm) |
| 子任务 | Todo.renderTaskTree | 递归嵌套显示 |
| DDL设置 | Todo.setTaskDDL | 日期选择器(非prompt) |
| 过期提示 | Todo.renderTaskTree isOverdue | 红色高亮 |
| 设置面板 | Settings.togglePanel | 滑入/滑出 |
| 背景设置 | Settings.handleBackgroundTypeChange + apply | 纯色/渐变/图片 |
| 保存设置 | Settings.save | chrome.storage持久化 |
| 重置设置 | Settings.reset | 恢复默认值 |
| Popup预览 | popup.ts previewBookmarks | Markdown预览 |
| Popup导出 | popup.ts exportBookmarks | 下载.md文件 |
| Popup打开新标签页 | popup.ts openNewTabPage | 跳转到newtab |
| Background初始化 | background.ts | 安装后默认设置写入 |

#### 9.2 性能对比

| 指标 | 旧版 | Plasmo版 |
|---|---|---|
| 扩展包体积 | star-stream-v1.0.0.zip | 对比 |
| 新标签页首次加载 | 测量 | < 500ms |
| 内存占用 | 测量 | 对比 |

#### 9.3 构建与发布

```bash
npm run build        # 生产构建 -> build/chrome-mv3-prod/
npm run preview      # 预览生产构建
```

Plasmo自动:
- 生成manifest.json
- 压缩JS/CSS
- 生成source maps (开发模式)
- 处理content security policy

**验证**:
- [ ] 全部功能验证通过
- [ ] 生产构建无报错无警告
- [ ] Chrome Web Store上传验证通过

---

## 4. 风险与缓解

| 风险 | 概率 | 影响 | 缓解 |
|---|---|---|---|
| Plasmo HMR与Chrome扩展加载冲突 | 中 | 高 | 降级为手动刷新，保留构建优化 |
| Tailwind替换后视觉偏差 | 高 | 中 | 逐页面截图对比 |
| `chrome://favicon/` 被CSP阻止 | 无 | - | 现有已用Google Favicon API (L292)，无需改动 |
| 农历计算结果不一致 | 无 | - | lunar.ts原样迁移 |
| Zustand与chrome.storage同步时序 | 中 | 中 | 使用@plasmohq/storage替代手动同步 |
| React递归TodoItem性能 | 低 | 低 | 当前数据量小 |

---

## 5. 时间估算

| 阶段 | 内容 | 预计 | 累计 |
|---|---|---|---|
| Phase 0 | 项目脚手架 | 0.5天 | 0.5天 |
| Phase 1 | 基础设施层 | 1天 | 1.5天 |
| Phase 2 | Popup页面 | 0.5天 | 2天 |
| Phase 3 | Newtab骨架+Header | 1天 | 3天 |
| Phase 4 | 书签模块 | 1.5天 | 4.5天 |
| Phase 5 | Todo模块 | 1.5天 | 6天 |
| Phase 6 | Settings模块 | 1天 | 7天 |
| Phase 7 | Background Script | 0.5天 | 7.5天 |
| Phase 8 | CSS迁移->Tailwind | 1.5天 | 9天 |
| Phase 9 | 测试与收尾 | 1天 | 10天 |

**总计: 约10个工作日**

---

## 6. 依赖清单

### 生产依赖

```json
{
  "plasmo": "latest",
  "react": "^18.3.0",
  "react-dom": "^18.3.0",
  "zustand": "^5.0.0",
  "@plasmohq/storage": "^1.0.0"
}
```

### 开发依赖

```json
{
  "@types/chrome": "^0.0.287",
  "@types/react": "^18.3.0",
  "@types/react-dom": "^18.3.0",
  "typescript": "^5.5.0",
  "tailwindcss": "^4.0.0",
  "@tailwindcss/vite": "^4.0.0"
}
```

---

## 7. 回滚策略

- 整个转型在 `plasmo` 分支进行，`develop` 分支保持不变
- 每个 Phase 完成后打 tag: `plasmo-phase-0`, `plasmo-phase-1`, ...
- 任何阶段无法推进时，切回 `develop` 分支
- 旧代码在合并前不删除
