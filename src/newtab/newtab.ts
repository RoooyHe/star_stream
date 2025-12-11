// === 全局变量 ===
import { Bookmark, Settings, Task, WeeklyTodos } from '../types/index.js';
import LunarCalendar from '../utils/lunar.js';

let currentFolderId: string = '0'; // 当前文件夹ID，默认为书签栏
let bookmarksData: Bookmark[] = []; // 存储书签数据
let settings: Settings = {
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
};

// 搜索相关全局变量
let currentSearchEngine: string = 'baidu';
let currentSelectedEngineIndex: number = -1;

// Todo相关全局变量
let taskIdCounter: number = 1;

// === 工具函数模块 ===
const Utils = {
    // HTML转义函数，防止XSS攻击
    escapeHtml(text: string): string {
        const map: { [key: string]: string } = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return text.replace(/[&<>"']/g, function(m) { return map[m]; });
    },

    // 格式化日期时间
    formatDateTime(date: Date): string {
        return `${date.getFullYear()}-${(date.getMonth()+1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')} ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
    },

    // 获取URL的域名部分
    getFaviconDomain(url: string): string {
        try {
            const urlObj = new URL(url);
            return urlObj.hostname;
        } catch (e) {
            return url;
        }
    }
};

// === 时间日期模块 ===
const DateTime = {
    // 中国节日列表
    festivals: [
        { name: "元旦", month: 1, day: 1 },
        { name: "情人节", month: 2, day: 14 },
        { name: "春节", isLunar: true, month: 1, day: 1 },
        { name: "元宵节", isLunar: true, month: 1, day: 15 },
        { name: "清明节", month: 4, day: 5 },
        { name: "劳动节", month: 5, day: 1 },
        { name: "端午节", isLunar: true, month: 5, day: 5 },
        { name: "七夕节", isLunar: true, month: 7, day: 7 },
        { name: "中秋节", isLunar: true, month: 8, day: 15 },
        { name: "国庆节", month: 10, day: 1 },
        { name: "重阳节", isLunar: true, month: 9, day: 9 },
        { name: "圣诞节", month: 12, day: 25 }
    ] as const,

    // 更新时间和日期显示
    updateDateTime(): void {
        const now = new Date();

        // 更新时间
        const hours = now.getHours().toString().padStart(2, '0');
        const minutes = now.getMinutes().toString().padStart(2, '0');
        const timeElement = document.getElementById('currentTime');
        if (timeElement) {
            timeElement.textContent = `${hours}:${minutes}`;
        }

        // 更新日期
        const options: Intl.DateTimeFormatOptions = {weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'};
        const dateElement = document.getElementById('currentDate');
        if (dateElement) {
            dateElement.textContent = now.toLocaleDateString('zh-CN', options);
        }

        // 更新下一个节日信息
        this.updateNextFestival();
    },

    // 计算下一个节日
    getNextFestival(): { name: string; date: Date; daysLeft: number } | null {
        const today = new Date();
        const currentYear = today.getFullYear();
        let nextFestival: { name: string; date: Date; daysLeft: number } | null = null;
        let minDays = Infinity;

        // 处理所有节日，包括公历和农历
        this.festivals.forEach(festival => {
            let festivalDate: Date;

            if (!(festival as any).isLunar) {
                // 公历节日
                festivalDate = new Date(currentYear, festival.month - 1, festival.day);
                
                // 如果今年的节日已经过了，计算明年的
                if (festivalDate < today) {
                    festivalDate.setFullYear(currentYear + 1);
                }
            } else {
                // 农历节日 - 计算今年的公历日期
                const solarDate = LunarCalendar.getLunarFestivalDate(currentYear, festival.month, festival.day);
                if (!solarDate) return; // 如果转换失败，跳过
                
                festivalDate = new Date(solarDate.year, solarDate.month - 1, solarDate.day);
                
                // 如果今年的节日已经过了，计算明年的
                if (festivalDate < today) {
                    const nextYearSolarDate = LunarCalendar.getLunarFestivalDate(currentYear + 1, festival.month, festival.day);
                    if (!nextYearSolarDate) return; // 如果转换失败，跳过
                    festivalDate = new Date(nextYearSolarDate.year, nextYearSolarDate.month - 1, nextYearSolarDate.day);
                }
            }
            
            // 计算相差天数
            const diffTime = festivalDate.getTime() - today.getTime();
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            
            if (diffDays < minDays) {
                minDays = diffDays;
                nextFestival = {
                    name: festival.name,
                    date: festivalDate,
                    daysLeft: diffDays
                };
            }
        });

        return nextFestival;
    },

    // 更新下一个节日信息
    updateNextFestival(): void {
        const nextFestival = this.getNextFestival();
        const festivalElement = document.getElementById('nextFestival');
        
        if (festivalElement && nextFestival) {
            festivalElement.textContent = `距离${nextFestival.name}还有${nextFestival.daysLeft}天`;
            festivalElement.style.display = 'block';
        }
    }
};

// === 搜索引擎模块 ===
const SearchEngine = {
    // 执行网络搜索
    performWebSearch(searchTerm: string, engine: string): void {
        if (!searchTerm) return;

        const searchEngines: { [key: string]: string } = {
            'google': 'https://www.google.com/search?q=',
            'bing': 'https://www.bing.com/search?q=',
            'baidu': 'https://www.baidu.com/s?wd=',
            'duckduckgo': 'https://duckduckgo.com/?q='
        };

        const searchUrl = searchEngines[engine];
        if (searchUrl) {
            if (settings.openInNewTab) {
                if (typeof chrome !== 'undefined' && chrome.tabs) {
                    chrome.tabs.create({url: searchUrl + encodeURIComponent(searchTerm)});
                } else {
                    window.open(searchUrl + encodeURIComponent(searchTerm), '_blank');
                }
            } else {
                window.location.href = searchUrl + encodeURIComponent(searchTerm);
            }
        }
    },

    // 搜索书签
    searchBookmarks(searchTerm: string): void {
        if (!searchTerm) return;

        const bookmarksContent = document.getElementById('bookmarksContent');
        if (bookmarksContent) {
            bookmarksContent.innerHTML = `
                <div class="loading">
                    <div class="spinner"></div>
                    <p>正在搜索书签...</p>
                </div>
            `;
        }

        chrome.bookmarks.search(searchTerm, function (results) {
            bookmarksData = results as Bookmark[];
            Bookmarks.render(results as Bookmark[]);

            const folderPath = document.getElementById('folderPath');
            if (folderPath) {
                folderPath.innerHTML = `
                    <span class="path-item" data-id="0">根目录</span>
                    > <span class="path-item">搜索结果: "${searchTerm}"</span>
                `;
            }

            const pathItem = document.querySelector('.path-item[data-id="0"]');
            if (pathItem) {
                pathItem.addEventListener('click', function () {
                    const searchInput = document.getElementById('searchInput') as HTMLInputElement | null;
                    if (searchInput) {
                        searchInput.value = '';
                    }
                    Bookmarks.load('0');
                });
            }

            // 隐藏搜索引擎列表
            const searchEnginesList = document.getElementById('searchEnginesList');
            if (searchEnginesList) {
                searchEnginesList.classList.remove('active');
                currentSelectedEngineIndex = -1;
            }
        });
    }
};

// === 书签模块 ===
const Bookmarks = {
    // 加载书签
    load(folderId: string = '1'): void {
        currentFolderId = folderId;
        this.updateFolderPath();

        const bookmarksContent = document.getElementById('bookmarksContent');
        if (bookmarksContent) {
            bookmarksContent.innerHTML = `
                <div class="loading">
                    <div class="spinner"></div>
                    <p>正在加载书签...</p>
                </div>
            `;
        }

        chrome.bookmarks.getSubTree(folderId, (results) => {
            if (!results || results.length === 0) {
                if (bookmarksContent) {
                    bookmarksContent.innerHTML = '<p>没有找到书签</p>';
                }
                return;
            }

            const node = results[0];
            bookmarksData = (node.children || []) as Bookmark[];

            this.render(bookmarksData);
        });
    },

    // 渲染书签
    render(bookmarks: Bookmark[]): void {
        const bookmarksContent = document.getElementById('bookmarksContent');
        if (!bookmarksContent) return;
        
        const isGridView = bookmarksContent.classList.contains('grid-view');

        if (bookmarks.length === 0) {
            bookmarksContent.innerHTML = '<p class="empty-message">此文件夹为空</p>';
            return;
        }

        let html = '';

        bookmarks.forEach(bookmark => {
            if (isGridView) {
                // 网格视图
                if (bookmark.url) {
                    // 书签
                    html += `
                        <div class="bookmark-card" data-id="${bookmark.id}" data-url="${bookmark.url}">
                            <div class="bookmark-icon">
                                ${settings.showFavicons ?
                        `<img src="https://www.google.com/s2/favicons?domain=${encodeURIComponent(Utils.getFaviconDomain(bookmark.url))}&sz=32" 
                                         onerror="this.style.display='none';this.nextElementSibling.style.display='inline';" alt="">
                                     <span class="default-icon" style="display:none;">🌐</span>` :
                        `<span class="default-icon">🌐</span>`}
                            </div>
                            <div class="bookmark-title">${bookmark.title || '无标题'}</div>
                            <div class="bookmark-url">${Utils.getFaviconDomain(bookmark.url)}</div>
                        </div>
                    `;
                } else {
                    // 文件夹
                    html += `
                        <div class="bookmark-card folder-card" data-id="${bookmark.id}">
                            <div class="bookmark-icon">
                                <i class="fas fa-folder" onerror="this.style.display='none';this.nextElementSibling.style.display='inline';"></i>
                                <span class="folder-emoji" style="display:none;">📁</span>
                            </div>
                            <div class="bookmark-title">${bookmark.title || '无标题文件夹'}</div>
                            <div class="bookmark-url">${bookmark.children ? bookmark.children.length + ' 项' : '0 项'}</div>
                        </div>
                    `;
                }
            } else {
                // 列表视图
                if (bookmark.url) {
                    // 书签
                    html += `
                        <div class="bookmark-list-item" data-id="${bookmark.id}" data-url="${bookmark.url}">
                            <div class="bookmark-icon">
                                ${settings.showFavicons ?
                        `<img src="https://www.google.com/s2/favicons?domain=${encodeURIComponent(Utils.getFaviconDomain(bookmark.url))}&sz=32" 
                                         onerror="this.style.display='none';this.nextElementSibling.style.display='inline';" alt="">
                                     <span class="default-icon" style="display:none;">🌐</span>` :
                        `<span class="default-icon">🌐</span>`}
                            </div>
                            <div class="bookmark-details">
                                <div class="bookmark-title">${bookmark.title || '无标题'}</div>
                                <div class="bookmark-url">${Utils.getFaviconDomain(bookmark.url)}</div>
                            </div>
                        </div>
                    `;
                } else {
                    // 文件夹
                    html += `
                        <div class="bookmark-list-item folder-list-item" data-id="${bookmark.id}">
                            <div class="bookmark-icon">
                                <i class="fas fa-folder" onerror="this.style.display='none';this.nextElementSibling.style.display='inline';"></i>
                                <span class="folder-emoji" style="display:none;">📁</span>
                            </div>
                            <div class="bookmark-details">
                                <div class="bookmark-title">${bookmark.title || '无标题文件夹'}</div>
                                <div class="bookmark-url">${bookmark.children ? bookmark.children.length + ' 项' : '0 项'}</div>
                            </div>
                        </div>
                    `;
                }
            }
        });

        bookmarksContent.innerHTML = html;
        this.addClickEvents();
        Search.initSearchEnginesList();
    },

    // 添加书签点击事件
    addClickEvents(): void {
        // 书签点击事件
        const bookmarkElements = document.querySelectorAll('.bookmark-card[data-url], .bookmark-list-item[data-url]');
        bookmarkElements.forEach(element => {
            element.addEventListener('click', function (this: HTMLElement) {
                const url = this.getAttribute('data-url');
                if (url && settings.openInNewTab) {
                    window.open(url, '_blank');
                } else if (url) {
                    window.location.href = url;
                }
            });
        });

        // 文件夹点击事件
        const folderElements = document.querySelectorAll('.folder-card, .folder-list-item:not([data-url])');
        folderElements.forEach(element => {
            element.addEventListener('click', function (this: HTMLElement) {
                const folderId = this.getAttribute('data-id');
                if (folderId) {
                    Bookmarks.load(folderId);
                }
            });
        });
    },

    // 更新文件夹路径导航
    updateFolderPath(): void {
        const folderPath = document.getElementById('folderPath');
        if (!folderPath) return;
        
        if (currentFolderId === '0') {
            folderPath.innerHTML = '<span class="path-item" data-id="0">根目录</span>';
            return;
        }

        if (currentFolderId === '1') {
            folderPath.innerHTML = '<span class="path-item" data-id="0">根目录</span> > <span class="path-item" data-id="1">书签栏</span>';
            return;
        }

        chrome.bookmarks.getTree(function (results) {
            const pathItems: { id: string; title: string }[] = [];
            Bookmarks.findPathToFolder(results[0], currentFolderId, pathItems);

            let pathHtml = '<span class="path-item" data-id="0">根目录</span>';
            pathItems.forEach(item => {
                pathHtml += ` > <span class="path-item" data-id="${item.id}">${item.title}</span>`;
            });

            folderPath.innerHTML = pathHtml;

            // 添加路径项点击事件
            document.querySelectorAll('.path-item').forEach(item => {
                item.addEventListener('click', function (this: HTMLElement) {
                    const folderId = this.getAttribute('data-id');
                    if (folderId) {
                        Bookmarks.load(folderId);
                    }
                });
            });
        });
    },

    // 查找到指定文件夹的路径
    findPathToFolder(node: any, targetId: string, pathItems: { id: string; title: string }[]): boolean {
        if (node.id === targetId) {
            return true;
        }

        if (node.children) {
            for (let i = 0; i < node.children.length; i++) {
                const child = node.children[i];
                if (this.findPathToFolder(child, targetId, pathItems)) {
                    if (child.id !== '0') {
                        pathItems.unshift({
                            id: child.id, title: child.title
                        });
                    }
                    return true;
                }
            }
        }

        return false;
    }
};

// === 搜索模块 ===
const Search = {
    // 处理搜索输入
    handleSearch(): void {
        const searchInput = document.getElementById('searchInput');
        if (!searchInput) return;
        
        const searchTerm = (searchInput as HTMLInputElement).value.trim();
        const searchEnginesList = document.getElementById('searchEnginesList');

        if (searchTerm === '') {
            if (searchEnginesList) {
                searchEnginesList.classList.remove('active');
            }
            currentSelectedEngineIndex = -1;
            // 只有当不是在搜索状态下才显示当前文件夹内容
            const pathItem = document.querySelector('.path-item');
            if (pathItem && !pathItem.textContent?.includes('搜索结果')) {
                Bookmarks.load(currentFolderId);
            }
            return;
        }

        // 显示搜索引擎列表
        if (searchEnginesList) {
            searchEnginesList.classList.add('active');
            currentSelectedEngineIndex = -1;
        }
    },

    // 初始化搜索引擎列表事件
    initSearchEnginesList(): void {
        const searchEngineOptions = document.querySelectorAll('.search-engine-list-option');
        const searchInput = document.getElementById('searchInput');

        // 移除之前可能添加的事件监听器，防止重复绑定
        searchEngineOptions.forEach(option => {
            const newOption = option.cloneNode(true);
            if (option.parentNode) {
                option.parentNode.replaceChild(newOption, option);
            }
        });

        // 重新获取更新后的元素
        const updatedOptions = document.querySelectorAll('.search-engine-list-option');

        updatedOptions.forEach(option => {
            option.addEventListener('click', function (this: HTMLElement, e) {
                e.preventDefault();
                e.stopPropagation();

                const engine = this.getAttribute('data-engine');
                const searchTerm = searchInput ? (searchInput as HTMLInputElement).value.trim() : '';

                if (!searchTerm) return;

                if (engine === 'bookmarks') {
                    SearchEngine.searchBookmarks(searchTerm);
                } else if (engine) {
                    SearchEngine.performWebSearch(searchTerm, engine);
                }

                // 隐藏搜索引擎列表
                const searchEnginesList = document.getElementById('searchEnginesList');
                if (searchEnginesList) {
                    searchEnginesList.classList.remove('active');
                    currentSelectedEngineIndex = -1;
                }

                return false;
            });

            // 鼠标悬停时更新选中状态
            option.addEventListener('mouseenter', function (this: HTMLElement) {
                const allOptions = document.querySelectorAll('.search-engine-list-option');
                const index = Array.from(allOptions).indexOf(this);
                if (index !== -1) {
                    currentSelectedEngineIndex = index;
                    Search.updateSelectedEngine(allOptions);
                }
            });
        });
    },

    // 更新选中的搜索引擎选项
    updateSelectedEngine(options: NodeListOf<Element> | Element[]): void {
        // 移除所有选项的选中状态
        options.forEach(option => {
            option.classList.remove('selected');
        });

        // 添加当前选中选项的样式
        if (currentSelectedEngineIndex >= 0 && currentSelectedEngineIndex < options.length) {
            options[currentSelectedEngineIndex].classList.add('selected');
            // 确保选中的选项在可视区域内
            (options[currentSelectedEngineIndex] as HTMLElement).scrollIntoView({block: 'nearest'});
        }
    }
};

// === 视图切换模块 ===
const View = {
    // 切换视图模式
    switchView(viewType: string): void {
        const bookmarksContent = document.getElementById('bookmarksContent');
        const gridViewBtn = document.getElementById('gridViewBtn');
        const listViewBtn = document.getElementById('listViewBtn');
        const todoViewBtn = document.getElementById('todoViewBtn');

        if (!bookmarksContent) return;

        // 移除所有视图类
        bookmarksContent.classList.remove('grid-view', 'list-view', 'todo-view');

        // 移除所有按钮的active状态
        [gridViewBtn, listViewBtn, todoViewBtn].forEach(btn => {
            if (btn) btn.classList.remove('active');
        });

        // 根据视图类型设置相应状态
        switch(viewType) {
            case 'grid':
                bookmarksContent.classList.add('grid-view');
                if (gridViewBtn) gridViewBtn.classList.add('active');
                if (bookmarksData.length > 0) {
                    Bookmarks.render(bookmarksData);
                }
                break;

            case 'list':
                bookmarksContent.classList.add('list-view');
                if (listViewBtn) listViewBtn.classList.add('active');
                if (bookmarksData.length > 0) {
                    Bookmarks.render(bookmarksData);
                }
                break;

            case 'todo':
                bookmarksContent.classList.add('todo-view');
                if (todoViewBtn) todoViewBtn.classList.add('active');
                Todo.render();
                break;

            default:
                // 默认回到网格视图
                bookmarksContent.classList.add('grid-view');
                if (gridViewBtn) gridViewBtn.classList.add('active');
                if (bookmarksData.length > 0) {
                    Bookmarks.render(bookmarksData);
                }
        }
    }
};

// === 待办事项模块 ===
const Todo = {
    // 树形任务结构
    createTask(text: string, parentId: number | null = null, ddl: string | null = null): Task {
        return {
            id: taskIdCounter++,
            text: text,
            completed: false,
            parentId: parentId,
            children: [],
            createdAt: new Date().toISOString(),
            completedAt: null,
            ddl: ddl
        };
    },

    // 渲染TodoList视图
    render(): void {
        const bookmarksContent = document.getElementById('bookmarksContent');
        if (!bookmarksContent) return;

        // 获取当前周数
        const now = new Date();
        const weekNumber = this.getWeekNumber(now);
        const weekTitle = `第${weekNumber}周计划 (${this.formatDateRange(now)})`;

        // 从存储中加载Todo数据
        chrome.storage.sync.get(['weeklyTodos', 'taskIdCounter'], (result: { [key: string]: any }) => {
            const todos: WeeklyTodos = result.weeklyTodos || {};
            const currentWeekTodos = todos[weekNumber] || [];
            taskIdCounter = result.taskIdCounter || 1;

            // 生成HTML
            let html = `
                <div class="todo-header">
                    <h2>${weekTitle}</h2>
                    <button id="addTodoBtn" class="todo-add-btn">
                        <i class="fas fa-plus"></i> 添加任务
                    </button>
                </div>
                <div class="todo-list">
            `;

            if (currentWeekTodos.length === 0) {
                html += `
                    <div class="empty-todo">
                        <i class="fas fa-clipboard-list" style="font-size: 48px; margin-bottom: 15px; color: #ccc;"></i>
                        <p>本周还没有任何计划</p>
                        <p>点击上方按钮添加任务开始规划吧！</p>
                    </div>
                `;
            } else {
                // 渲染根任务
                currentWeekTodos.forEach(task => {
                    html += this.renderTaskTree(task, 0);
                });
            }

            html += `</div>`;
            bookmarksContent.innerHTML = html;

            // 添加事件监听
            this.setupEvents(weekNumber);
        });
    },

    // 渲染任务树
    renderTaskTree(task: Task, level: number): string {
        const indent = level * 20;
        const createdAt = new Date(task.createdAt);
        const completedAt = task.completedAt ? new Date(task.completedAt) : null;
        const ddl = task.ddl ? new Date(task.ddl) : null;

        // 检查是否过期
        const isOverdue = ddl && !task.completed && ddl < new Date();

        let html = `
            <div class="todo-item ${task.completed ? 'completed' : ''} ${isOverdue ? 'overdue' : ''}" 
                 data-id="${task.id}" 
                 data-level="${level}"
                 style="margin-left: ${indent}px;">
                <div class="todo-main">
                    <input type="checkbox" ${task.completed ? 'checked' : ''} class="todo-check" data-id="${task.id}">
                    <span class="todo-text">${Utils.escapeHtml(task.text)}</span>
                    <div class="todo-actions">
        `;

        // 添加子任务按钮
        html += `<button class="todo-add-subtask" data-id="${task.id}" title="添加子任务">➕</button>`;

        // 删除按钮
        html += `<button class="todo-delete" data-id="${task.id}" title="删除任务">×</button>`;

        html += `
                    </div>
                </div>
                <div class="todo-meta">
                    <span class="todo-time">
                        <i class="fas fa-calendar-plus"></i> 创建: ${Utils.formatDateTime(createdAt)}
                    </span>
        `;

        if (completedAt) {
            html += `
                    <span class="todo-time">
                        <i class="fas fa-check-circle"></i> 完成: ${Utils.formatDateTime(completedAt)}
                    </span>
            `;
        }

        if (ddl) {
            html += `
                    <span class="todo-time ${isOverdue ? 'overdue-time' : ''}">
                        <i class="fas fa-calendar-times"></i> 截止: ${Utils.formatDateTime(ddl)}
                    </span>
            `;
        } else {
            // 添加设置DDL按钮
            html += `<button class="todo-set-ddl" data-id="${task.id}" title="设置截止时间">⏰</button>`;
        }

        html += `
                </div>
            </div>
        `;

        // 递归渲染子任务
        if (task.children && task.children.length > 0) {
            task.children.forEach(child => {
                html += this.renderTaskTree(child, level + 1);
            });
        }

        return html;
    },

    // 获取当前是第几周
    getWeekNumber(date: Date): number {
        const firstDayOfYear = new Date(date.getFullYear(), 0, 1);
        const pastDaysOfYear = (date.getTime() - firstDayOfYear.getTime()) / 86400000;
        return Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7);
    },

    // 格式化日期范围（周一到周日）
    formatDateRange(date: Date): string {
        const day = date.getDay() || 7; // 将周日转换为7
        const monday = new Date(date);
        monday.setDate(date.getDate() - (day - 1));

        const sunday = new Date(monday);
        sunday.setDate(monday.getDate() + 6);

        return `${monday.getMonth()+1}月${monday.getDate()}日 - ${sunday.getMonth()+1}月${sunday.getDate()}日`;
    },

    // 设置Todo事件监听
    setupEvents(weekNumber: number): void {
        // 添加任务按钮
        const addTodoBtn = document.getElementById('addTodoBtn');
        if (addTodoBtn) {
            addTodoBtn.addEventListener('click', () => {
                this.addTaskDialog(weekNumber, null);
            });
        }

        // 任务复选框
        document.querySelectorAll('.todo-check').forEach(checkbox => {
            checkbox.addEventListener('change', function (this: HTMLInputElement) {
                const taskId = parseInt(this.dataset.id || '0');
                Todo.toggleTaskComplete(weekNumber, taskId, this.checked);
            });
        });

        // 删除按钮
        document.querySelectorAll('.todo-delete').forEach(button => {
            button.addEventListener('click', function (this: HTMLElement) {
                const taskId = parseInt(this.dataset.id || '0');
                if (confirm('确定要删除这个任务吗？')) {
                    Todo.deleteTask(weekNumber, taskId);
                }
            });
        });

        // 添加子任务按钮
        document.querySelectorAll('.todo-add-subtask').forEach(button => {
            button.addEventListener('click', function (this: HTMLElement) {
                const parentId = parseInt(this.dataset.id || '0');
                Todo.addTaskDialog(weekNumber, parentId);
            });
        });

        // 设置DDL按钮
        document.querySelectorAll('.todo-set-ddl').forEach(button => {
            button.addEventListener('click', function (this: HTMLElement) {
                const taskId = parseInt(this.dataset.id || '0');
                Todo.setTaskDDL(weekNumber, taskId);
            });
        });
    },

    // 添加任务对话框
    addTaskDialog(weekNumber: number, parentId: number | null): void {
        const taskText = prompt('请输入任务内容:');
        if (taskText && taskText.trim()) {
            // 询问是否设置截止时间
            const setDDL = confirm('是否设置截止时间？');
            let ddl: string | null = null;
            if (setDDL) {
                const ddlStr = prompt('请输入截止时间 (格式: YYYY-MM-DD HH:MM):');
                if (ddlStr) {
                    ddl = ddlStr;
                }
            }
            this.addTask(weekNumber, taskText.trim(), parentId, ddl);
        }
    },

    // 添加新任务
    addTask(weekNumber: number, text: string, parentId: number | null = null, ddl: string | null = null): void {
        chrome.storage.sync.get(['weeklyTodos', 'taskIdCounter'], (result: { [key: string]: any }) => {
            const todos: WeeklyTodos = result.weeklyTodos || {};
            let currentWeekTodos = todos[weekNumber] || [];
            taskIdCounter = result.taskIdCounter || 1;

            const newTask = this.createTask(text, parentId, ddl);
            taskIdCounter = newTask.id + 1;

            if (parentId) {
                // 添加为子任务
                const parentTask = this.findTaskById(currentWeekTodos, parentId);
                if (parentTask) {
                    parentTask.children.push(newTask);
                }
            } else {
                // 添加为根任务
                currentWeekTodos.push(newTask);
            }

            todos[weekNumber] = currentWeekTodos;

            chrome.storage.sync.set({weeklyTodos: todos, taskIdCounter: taskIdCounter}, () => {
                this.render();
            });
        });
    },

    // 根据ID查找任务（包括子任务）
    findTaskById(tasks: Task[], taskId: number): Task | null {
        for (let task of tasks) {
            if (task.id === taskId) {
                return task;
            }
            if (task.children && task.children.length > 0) {
                const found = this.findTaskById(task.children, taskId);
                if (found) return found;
            }
        }
        return null;
    },

    // 切换任务完成状态
    toggleTaskComplete(weekNumber: number, taskId: number, completed: boolean): void {
        chrome.storage.sync.get(['weeklyTodos'], (result: { [key: string]: any }) => {
            const todos: WeeklyTodos = result.weeklyTodos || {};
            if (todos[weekNumber]) {
                const task = this.findTaskById(todos[weekNumber], taskId);
                if (task) {
                    task.completed = completed;
                    task.completedAt = completed ? new Date().toISOString() : null;

                    // 如果完成任务，也完成所有子任务
                    if (completed) {
                        this.completeAllChildren(task.children);
                    }

                    chrome.storage.sync.set({weeklyTodos: todos}, () => {
                        this.render();
                    });
                }
            }
        });
    },

    // 递归完成所有子任务
    completeAllChildren(children: Task[]): void {
        children.forEach(child => {
            child.completed = true;
            child.completedAt = new Date().toISOString();
            if (child.children && child.children.length > 0) {
                this.completeAllChildren(child.children);
            }
        });
    },

    // 删除任务（包括子任务）
    deleteTask(weekNumber: number, taskId: number): void {
        chrome.storage.sync.get(['weeklyTodos'], (result: { [key: string]: any }) => {
            const todos: WeeklyTodos = result.weeklyTodos || {};
            if (todos[weekNumber]) {
                // 从根任务中删除
                todos[weekNumber] = todos[weekNumber].filter(task => task.id !== taskId);

                // 从子任务中递归删除
                this.removeTaskFromChildren(todos[weekNumber], taskId);

                chrome.storage.sync.set({weeklyTodos: todos}, () => {
                    this.render();
                });
            }
        });
    },

    // 从子任务中递归删除任务
    removeTaskFromChildren(tasks: Task[], taskId: number): void {
        tasks.forEach(task => {
            if (task.children) {
                task.children = task.children.filter(child => child.id !== taskId);
                this.removeTaskFromChildren(task.children, taskId);
            }
        });
    },

    // 设置任务DDL
    setTaskDDL(weekNumber: number, taskId: number): void {
        const ddlStr = prompt('请输入截止时间 (格式: YYYY-MM-DD HH:MM):');
        if (ddlStr) {
            chrome.storage.sync.get(['weeklyTodos'], (result: { [key: string]: any }) => {
                const todos: WeeklyTodos = result.weeklyTodos || {};
                if (todos[weekNumber]) {
                    const task = this.findTaskById(todos[weekNumber], taskId);
                    if (task) {
                        try {
                            task.ddl = new Date(ddlStr).toISOString();
                            chrome.storage.sync.set({weeklyTodos: todos}, () => {
                                this.render();
                            });
                        } catch (e) {
                            alert('时间格式不正确！');
                        }
                    }
                }
            });
        }
    }
};

// === 设置模块 ===
const Settings = {
    // 切换设置面板
    togglePanel(): void {
        const settingsPanel = document.getElementById('settingsPanel');
        if (settingsPanel) {
            settingsPanel.classList.toggle('active');
        }
    },

    // 处理背景类型变化
    handleBackgroundTypeChange(): void {
        const backgroundSelect = document.getElementById('backgroundSelect');
        if (!backgroundSelect) return;
        
        const backgroundType = (backgroundSelect as HTMLSelectElement).value;

        // 隐藏所有相关设置
        const colorPickerContainer = document.getElementById('colorPickerContainer');
        const gradientPickerContainer = document.getElementById('gradientPickerContainer');
        const imageUrlContainer = document.getElementById('imageUrlContainer');
        
        if (colorPickerContainer) colorPickerContainer.style.display = 'none';
        if (gradientPickerContainer) gradientPickerContainer.style.display = 'none';
        if (imageUrlContainer) imageUrlContainer.style.display = 'none';

        // 显示相关设置
        switch (backgroundType) {
            case 'color':
                if (colorPickerContainer) colorPickerContainer.style.display = 'flex';
                break;
            case 'gradient':
                if (gradientPickerContainer) gradientPickerContainer.style.display = 'flex';
                break;
            case 'image':
                if (imageUrlContainer) imageUrlContainer.style.display = 'flex';
                break;
        }
    },

    // 加载设置
    load(): void {
        chrome.storage.sync.get('starStreamSettings', (data: { [key: string]: any }) => {
            if (data.starStreamSettings) {
                settings = {...settings, ...data.starStreamSettings};
                // 确保有默认搜索引擎设置
                if (!settings.defaultSearchEngine) {
                    settings.defaultSearchEngine = 'baidu';
                }
            }

            // 初始化当前搜索引擎
            currentSearchEngine = settings.defaultSearchEngine || 'baidu';

            // 更新设置面板中的值
            const backgroundSelect = document.getElementById('backgroundSelect');
            const backgroundColorPicker = document.getElementById('backgroundColorPicker');
            const gradientColor1 = document.getElementById('gradientColor1');
            const gradientColor2 = document.getElementById('gradientColor2');
            const backgroundImageUrl = document.getElementById('backgroundImageUrl');
            const itemsPerRow = document.getElementById('itemsPerRow');
            const itemsPerRowValue = document.getElementById('itemsPerRowValue');
            const defaultViewSelect = document.getElementById('defaultViewSelect');
            const showFavicons = document.getElementById('showFavicons');
            const openInNewTab = document.getElementById('openInNewTab');
            const defaultSearchEngine = document.getElementById('defaultSearchEngine');

            if (backgroundSelect) (backgroundSelect as HTMLSelectElement).value = settings.background;
            if (backgroundColorPicker) (backgroundColorPicker as HTMLInputElement).value = settings.backgroundColor;
            if (gradientColor1) (gradientColor1 as HTMLInputElement).value = settings.gradientColor1;
            if (gradientColor2) (gradientColor2 as HTMLInputElement).value = settings.gradientColor2;
            if (backgroundImageUrl) (backgroundImageUrl as HTMLInputElement).value = settings.backgroundImageUrl;
            if (itemsPerRow) (itemsPerRow as HTMLInputElement).value = settings.itemsPerRow.toString();
            if (itemsPerRowValue) itemsPerRowValue.textContent = settings.itemsPerRow.toString();
            if (defaultViewSelect) (defaultViewSelect as HTMLSelectElement).value = settings.defaultView;
            if (showFavicons) (showFavicons as HTMLInputElement).checked = settings.showFavicons;
            if (openInNewTab) (openInNewTab as HTMLInputElement).checked = settings.openInNewTab;

            // 如果存在搜索引擎选择器，更新它
            if (defaultSearchEngine) {
                (defaultSearchEngine as HTMLSelectElement).value = settings.defaultSearchEngine;
            }

            // 显示正确的背景设置选项
            this.handleBackgroundTypeChange();

            // 应用设置
            this.apply();
        });
    },

    // 应用设置
    apply(): void {
        // 应用背景设置
        const body = document.body;
        if (body) {
            body.style.backgroundImage = '';
            body.style.backgroundColor = '';

            switch (settings.background) {
                case 'color':
                    body.style.backgroundColor = settings.backgroundColor;
                    break;
                case 'gradient':
                    body.style.backgroundImage = `linear-gradient(135deg, ${settings.gradientColor1}, ${settings.gradientColor2})`;
                    break;
                case 'image':
                    if (settings.backgroundImageUrl) {
                        body.style.backgroundImage = `url('${settings.backgroundImageUrl}')`;
                        body.style.backgroundSize = 'cover';
                        body.style.backgroundPosition = 'center';
                    }
                    break;
            }
        }

        // 应用每行显示数量
        document.documentElement.style.setProperty('--items-per-row', settings.itemsPerRow.toString());

        // 应用默认视图
        setTimeout(() => {
            View.switchView(settings.defaultView);
        }, 0);
    },

    // 保存设置
    save(): void {
        // 从UI收集设置
        const backgroundSelect = document.getElementById('backgroundSelect');
        const backgroundColorPicker = document.getElementById('backgroundColorPicker');
        const gradientColor1 = document.getElementById('gradientColor1');
        const gradientColor2 = document.getElementById('gradientColor2');
        const backgroundImageUrl = document.getElementById('backgroundImageUrl');
        const itemsPerRow = document.getElementById('itemsPerRow');
        const defaultViewSelect = document.getElementById('defaultViewSelect');
        const showFavicons = document.getElementById('showFavicons');
        const openInNewTab = document.getElementById('openInNewTab');
        const defaultSearchEngine = document.getElementById('defaultSearchEngine');

        if (backgroundSelect) settings.background = (backgroundSelect as HTMLSelectElement).value as 'color' | 'gradient' | 'image';
        if (backgroundColorPicker) settings.backgroundColor = (backgroundColorPicker as HTMLInputElement).value;
        if (gradientColor1) settings.gradientColor1 = (gradientColor1 as HTMLInputElement).value;
        if (gradientColor2) settings.gradientColor2 = (gradientColor2 as HTMLInputElement).value;
        if (backgroundImageUrl) settings.backgroundImageUrl = (backgroundImageUrl as HTMLInputElement).value;
        if (itemsPerRow) settings.itemsPerRow = parseInt((itemsPerRow as HTMLInputElement).value);
        if (defaultViewSelect) settings.defaultView = (defaultViewSelect as HTMLSelectElement).value as 'grid' | 'list' | 'todo';
        if (showFavicons) settings.showFavicons = (showFavicons as HTMLInputElement).checked;
        if (openInNewTab) settings.openInNewTab = (openInNewTab as HTMLInputElement).checked;

        // 如果存在搜索引擎选择器，保存搜索引擎设置
        if (defaultSearchEngine) {
            settings.defaultSearchEngine = (defaultSearchEngine as HTMLSelectElement).value as 'bookmarks' | 'baidu' | 'google' | 'bing' | 'duckduckgo';
            currentSearchEngine = settings.defaultSearchEngine;
            this.updateSearchEngineDisplay();
        }

        // 保存到Chrome存储
        chrome.storage.sync.set({'starStreamSettings': settings}, () => {
            // 显示保存成功消息
            const saveStatus = document.getElementById('saveStatus');
            if (saveStatus) {
                saveStatus.textContent = '设置已保存';
                saveStatus.style.display = 'block';

                // 3秒后隐藏消息
                setTimeout(() => {
                    saveStatus.style.display = 'none';
                }, 3000);
            }

            // 应用新设置
            this.apply();
        });
    },

    // 重置设置
    reset(): void {
        // 恢复默认设置
        settings = {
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
        };

        // 更新UI
        const backgroundSelect = document.getElementById('backgroundSelect');
        const backgroundColorPicker = document.getElementById('backgroundColorPicker');
        const gradientColor1 = document.getElementById('gradientColor1');
        const gradientColor2 = document.getElementById('gradientColor2');
        const backgroundImageUrl = document.getElementById('backgroundImageUrl');
        const itemsPerRow = document.getElementById('itemsPerRow');
        const itemsPerRowValue = document.getElementById('itemsPerRowValue');
        const defaultViewSelect = document.getElementById('defaultViewSelect');
        const showFavicons = document.getElementById('showFavicons');
        const openInNewTab = document.getElementById('openInNewTab');
        const defaultSearchEngine = document.getElementById('defaultSearchEngine');

        if (backgroundSelect) (backgroundSelect as HTMLSelectElement).value = settings.background;
        if (backgroundColorPicker) (backgroundColorPicker as HTMLInputElement).value = settings.backgroundColor;
        if (gradientColor1) (gradientColor1 as HTMLInputElement).value = settings.gradientColor1;
        if (gradientColor2) (gradientColor2 as HTMLInputElement).value = settings.gradientColor2;
        if (backgroundImageUrl) (backgroundImageUrl as HTMLInputElement).value = settings.backgroundImageUrl;
        if (itemsPerRow) (itemsPerRow as HTMLInputElement).value = settings.itemsPerRow.toString();
        if (itemsPerRowValue) itemsPerRowValue.textContent = settings.itemsPerRow.toString();
        if (defaultViewSelect) (defaultViewSelect as HTMLSelectElement).value = settings.defaultView;
        if (showFavicons) (showFavicons as HTMLInputElement).checked = settings.showFavicons;
        if (openInNewTab) (openInNewTab as HTMLInputElement).checked = settings.openInNewTab;

        // 更新搜索引擎选择器
        if (defaultSearchEngine) {
            (defaultSearchEngine as HTMLSelectElement).value = settings.defaultSearchEngine;
        }

        // 重置当前搜索引擎
        currentSearchEngine = settings.defaultSearchEngine;
        this.updateSearchEngineDisplay();

        // 显示正确的背景设置选项
        this.handleBackgroundTypeChange();

        // 应用设置
        this.apply();

        // 显示重置成功消息
        const saveStatus = document.getElementById('saveStatus');
        if (saveStatus) {
            saveStatus.textContent = '设置已重置';
            saveStatus.style.display = 'block';

            // 3秒后隐藏消息
            setTimeout(() => {
                saveStatus.style.display = 'none';
            }, 3000);
        }
    },

    // 更新搜索引擎显示
    updateSearchEngineDisplay(): void {
        const currentSearchEngineElement = document.getElementById('currentSearchEngine');
        if (!currentSearchEngineElement) return;

        const engineNames: { [key: string]: string } = {
            'bookmarks': '书签',
            'google': 'Google',
            'bing': 'Bing',
            'baidu': '百度',
            'duckduckgo': 'DuckDuckGo'
        };

        currentSearchEngineElement.textContent = engineNames[currentSearchEngine] || '百度';
        currentSearchEngineElement.title = `当前搜索引擎: ${engineNames[currentSearchEngine] || '百度'}`;
    }
};

// === 事件监听器模块 ===
const EventListeners = {
    // 初始化事件监听器
    init(): void {
        // 视图切换按钮
        const gridViewBtn = document.getElementById('gridViewBtn');
        const listViewBtn = document.getElementById('listViewBtn');
        const todoViewBtn = document.getElementById('todoViewBtn');
        
        if (gridViewBtn) gridViewBtn.addEventListener('click', () => View.switchView('grid'));
        if (listViewBtn) listViewBtn.addEventListener('click', () => View.switchView('list'));
        if (todoViewBtn) todoViewBtn.addEventListener('click', () => View.switchView('todo'));

        // 搜索框事件
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            searchInput.addEventListener('input', () => Search.handleSearch());
            searchInput.addEventListener('focus', function() {
                const searchTerm = (this as HTMLInputElement).value.trim();
                if (searchTerm !== '') {
                    const searchEnginesList = document.getElementById('searchEnginesList');
                    if (searchEnginesList) {
                        searchEnginesList.classList.add('active');
                        currentSelectedEngineIndex = -1;
                    }
                }
                Search.handleSearch();
            });
        }

        // 搜索框的keydown事件处理
        if (searchInput) {
            searchInput.addEventListener('keydown', function (e) {
                const searchEnginesList = document.getElementById('searchEnginesList');
                const isListActive = searchEnginesList && searchEnginesList.classList.contains('active');
                let changeFlag = false;

                // 如果搜索引擎列表是激活状态，处理键盘导航
                if (isListActive) {
                    const searchEngineOptions = searchEnginesList ? Array.from(searchEnginesList.querySelectorAll('.search-engine-list-option')) : [];

                    switch (e.key) {
                        case 'ArrowDown':
                            e.preventDefault();
                            currentSelectedEngineIndex = (currentSelectedEngineIndex + 1) % searchEngineOptions.length;
                            Search.updateSelectedEngine(searchEngineOptions);
                            changeFlag = !changeFlag;
                            break;

                        case 'ArrowUp':
                            e.preventDefault();
                            currentSelectedEngineIndex = (currentSelectedEngineIndex - 1 + searchEngineOptions.length) % searchEngineOptions.length;
                            Search.updateSelectedEngine(searchEngineOptions);
                            changeFlag = !changeFlag;
                            break;

                        case 'Enter':
                            e.preventDefault();
                            const searchTerm = (this as HTMLInputElement).value.trim();

                            if (!changeFlag && currentSelectedEngineIndex >= 0 && currentSelectedEngineIndex < searchEngineOptions.length) {
                                const selectedOption = searchEngineOptions[currentSelectedEngineIndex];
                                if (selectedOption) {
                                    (selectedOption as HTMLElement).click();
                                }
                            } else {
                                if (searchTerm) {
                                    SearchEngine.performWebSearch(searchTerm, 'baidu');
                                    if (searchEnginesList) {
                                        searchEnginesList.classList.remove('active');
                                    }
                                }
                            }
                            break;

                        case 'Escape':
                            e.preventDefault();
                            if (searchEnginesList) {
                                searchEnginesList.classList.remove('active');
                                currentSelectedEngineIndex = -1;
                            }
                            break;
                    }
                } else {
                    // 如果列表未激活，处理回车搜索
                    if (e.key === 'Enter') {
                        e.preventDefault();
                        const searchTerm = (this as HTMLInputElement).value.trim();
                        if (searchTerm) {
                            SearchEngine.performWebSearch(searchTerm, 'baidu');
                        }
                    }
                }
            });
        }

        // 设置面板
        const settingsBtn = document.getElementById('settingsBtn');
        const closeSettings = document.getElementById('closeSettings');
        
        if (settingsBtn) settingsBtn.addEventListener('click', () => Settings.togglePanel());
        if (closeSettings) closeSettings.addEventListener('click', () => Settings.togglePanel());

        // 背景类型选择
        const backgroundSelect = document.getElementById('backgroundSelect');
        if (backgroundSelect) {
            backgroundSelect.addEventListener('change', () => Settings.handleBackgroundTypeChange());
        }

        // 每行显示数量滑块
        const itemsPerRowSlider = document.getElementById('itemsPerRow');
        const itemsPerRowValue = document.getElementById('itemsPerRowValue');
        
        if (itemsPerRowSlider && itemsPerRowValue) {
            itemsPerRowSlider.addEventListener('input', function () {
                itemsPerRowValue.textContent = (this as HTMLInputElement).value;
                document.documentElement.style.setProperty('--items-per-row', (this as HTMLInputElement).value);
            });
        }

        // 保存设置按钮
        const saveSettings = document.getElementById('saveSettings');
        if (saveSettings) saveSettings.addEventListener('click', () => Settings.save());

        // 重置设置按钮
        const resetSettings = document.getElementById('resetSettings');
        if (resetSettings) resetSettings.addEventListener('click', () => Settings.reset());

        // 点击页面其他地方关闭搜索引擎列表
        document.addEventListener('click', function (e) {
            const searchInput = document.getElementById('searchInput');
            const searchEnginesList = document.getElementById('searchEnginesList');

            if (searchEnginesList &&
                searchInput &&
                !(searchInput as HTMLElement).contains(e.target as Node) &&
                !searchEnginesList.contains(e.target as Node)) {
                searchEnginesList.classList.remove('active');
                currentSelectedEngineIndex = -1;
            }
        });
    }
};

// === 初始化模块 ===
const App = {
    // 初始化应用
    init(): void {
        console.log('DOM加载完成，开始初始化...');

        // 初始化时间和日期显示
        DateTime.updateDateTime();
        setInterval(() => DateTime.updateDateTime(), 1000);

        // 加载用户设置
        Settings.load();

        // 获取书签数据
        Bookmarks.load();

        // 初始化事件监听器
        EventListeners.init();

        console.log('初始化完成，当前搜索引擎:', currentSearchEngine);
    }
};

// DOM 加载完成后初始化
document.addEventListener('DOMContentLoaded', () => App.init());

export {};