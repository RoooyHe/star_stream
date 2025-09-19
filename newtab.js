// === 全局变量 ===
let currentFolderId = '0'; // 当前文件夹ID，默认为书签栏
let bookmarksData = []; // 存储书签数据
let settings = {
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
let currentSearchEngine = 'baidu';
let currentSelectedEngineIndex = -1;

// Todo相关全局变量
let taskIdCounter = 1;


// === 工具函数模块 ===
const Utils = {
    // HTML转义函数，防止XSS攻击
    escapeHtml(text) {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return text.replace(/[&<>"']/g, function(m) { return map[m]; });
    },

    // 格式化日期时间
    formatDateTime(date) {
        return `${date.getFullYear()}-${(date.getMonth()+1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')} ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
    },

    // 获取URL的域名部分
    getFaviconDomain(url) {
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
    ],

    // 更新时间和日期显示
    updateDateTime() {
        const now = new Date();

        // 更新时间
        const hours = now.getHours().toString().padStart(2, '0');
        const minutes = now.getMinutes().toString().padStart(2, '0');
        document.getElementById('currentTime').textContent = `${hours}:${minutes}`;

        // 更新日期
        const options = {weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'};
        document.getElementById('currentDate').textContent = now.toLocaleDateString('zh-CN', options);

        // 更新下一个节日信息
        this.updateNextFestival();
    },

    // 计算下一个节日
    getNextFestival() {
        const today = new Date();
        const currentYear = today.getFullYear();
        let nextFestival = null;
        let minDays = Infinity;

        // 处理所有节日，包括公历和农历
        this.festivals.forEach(festival => {
            let festivalDate;
            
            if (!festival.isLunar) {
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
            const diffTime = festivalDate - today;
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
    updateNextFestival() {
        const nextFestival = this.getNextFestival();
        const festivalElement = document.getElementById('nextFestival');
        
        if (festivalElement && nextFestival) {
            festivalElement.textContent = `距离${nextFestival.name}还有${nextFestival.daysLeft}天`;
            festivalElement.style.display = 'block';
        }
    },

    // 检查是否是节日
    isFestivalDay(year, month, day) {
        // 检查公历节日
        const isSolarFestival = this.festivals.some(festival => {
            if (!festival.isLunar) {
                return festival.month === month + 1 && festival.day === day;
            }
            return false;
        });
        
        if (isSolarFestival) return true;
        
        // 检查农历节日
        // 先将公历日期转换为农历日期
        const lunarDate = LunarCalendar.solar2lunar(year, month + 1, day);
        if (lunarDate === -1) return false;
        
        // 检查是否是农历节日
        return this.festivals.some(festival => {
            if (festival.isLunar) {
                return festival.month === lunarDate.lunarMonth && festival.day === lunarDate.lunarDay;
            }
            return false;
        });
    },

    // 获取节日名称
    getFestivalName(year, month, day) {
        // 检查公历节日
        const solarFestival = this.festivals.find(f => 
            !f.isLunar && f.month === month + 1 && f.day === day
        );
        
        if (solarFestival) return solarFestival.name;
        
        // 检查农历节日
        const lunarDate = LunarCalendar.solar2lunar(year, month + 1, day);
        if (lunarDate === -1) return '';
        
        const lunarFestival = this.festivals.find(f => 
            f.isLunar && f.month === lunarDate.lunarMonth && f.day === lunarDate.lunarDay
        );
        
        return lunarFestival ? lunarFestival.name : '';
    },

    // 生成日历HTML
    generateCalendarHTML(date = new Date()) {
        const year = date.getFullYear();
        const month = date.getMonth();
        
        // 获取当月第一天
        const firstDay = new Date(year, month, 1);
        // 获取当月最后一天
        const lastDay = new Date(year, month + 1, 0);
        
        // 当月第一天是星期几（0-6，0是星期日）
        const firstDayOfWeek = firstDay.getDay();
        // 当月天数
        const daysInMonth = lastDay.getDate();
        
        // 当前日期
        const currentDate = new Date();
        const isCurrentMonth = currentDate.getMonth() === month && currentDate.getFullYear() === year;
        const today = isCurrentMonth ? currentDate.getDate() : -1;
        
        // 月份名称
        const monthNames = ["一月", "二月", "三月", "四月", "五月", "六月", "七月", "八月", "九月", "十月", "十一月", "十二月"];
        
        // 生成HTML
        let html = `
            <div class="calendar-header">
                <button class="calendar-nav prev-month">&lt;</button>
                <div class="calendar-title">${year}年 ${monthNames[month]}</div>
                <button class="calendar-nav next-month">&gt;</button>
            </div>
            <div class="calendar-weekdays">
                <div>日</div><div>一</div><div>二</div><div>三</div><div>四</div><div>五</div><div>六</div>
            </div>
            <div class="calendar-days">
        `;
        
        // 添加空白格子直到第一天
        for (let i = 0; i < firstDayOfWeek; i++) {
            html += `<div class="calendar-day empty"></div>`;
        }
        
        // 添加日期
        for (let day = 1; day <= daysInMonth; day++) {
            const isToday = day === today;
            const isFestival = this.isFestivalDay(year, month, day);
            const festivalName = isFestival ? this.getFestivalName(year, month, day) : '';
            
            html += `
                <div class="calendar-day${isToday ? ' today' : ''}${isFestival ? ' festival' : ''}" 
                     ${isFestival ? `title="${festivalName}"` : ''}>
                    ${day}
                    ${isFestival ? `<div class="festival-marker">${festivalName}</div>` : ''}
                </div>
            `;
        }
        
        html += `</div>`;
        return html;
    },

    // 显示日历
    showCalendar() {
        const calendarPopup = document.getElementById('calendarPopup');
        if (!calendarPopup) {
            // 创建日历弹出框
            const popup = document.createElement('div');
            popup.id = 'calendarPopup';
            popup.className = 'calendar-popup';
            popup.innerHTML = this.generateCalendarHTML();
            
            // 添加到页面
            document.body.appendChild(popup);
            
            // 添加月份导航事件
            const prevMonthBtn = popup.querySelector('.prev-month');
            const nextMonthBtn = popup.querySelector('.next-month');
            
            let currentDate = new Date();
            
            prevMonthBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                currentDate.setMonth(currentDate.getMonth() - 1);
                popup.innerHTML = this.generateCalendarHTML(currentDate);
                this.setupCalendarNavigation(popup, currentDate);
            });
            
            nextMonthBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                currentDate.setMonth(currentDate.getMonth() + 1);
                popup.innerHTML = this.generateCalendarHTML(currentDate);
                this.setupCalendarNavigation(popup, currentDate);
            });
            
            // 定位日历
            const timeElement = document.getElementById('currentTime');
            const rect = timeElement.getBoundingClientRect();
            popup.style.top = `${rect.bottom + 10}px`;
            popup.style.right = `${window.innerWidth - rect.right}px`;
            
            // 点击其他地方关闭日历
            document.addEventListener('click', (e) => {
                if (!popup.contains(e.target) && e.target !== timeElement) {
                    this.hideCalendar();
                }
            });
        } else {
            calendarPopup.style.display = 'block';
        }
    },

    // 设置日历导航事件
    setupCalendarNavigation(popup, currentDate) {
        const prevMonthBtn = popup.querySelector('.prev-month');
        const nextMonthBtn = popup.querySelector('.next-month');
        
        prevMonthBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            currentDate.setMonth(currentDate.getMonth() - 1);
            popup.innerHTML = this.generateCalendarHTML(currentDate);
            this.setupCalendarNavigation(popup, currentDate);
        });
        
        nextMonthBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            currentDate.setMonth(currentDate.getMonth() + 1);
            popup.innerHTML = this.generateCalendarHTML(currentDate);
            this.setupCalendarNavigation(popup, currentDate);
        });
    },

    // 隐藏日历
    hideCalendar() {
        const calendarPopup = document.getElementById('calendarPopup');
        if (calendarPopup) {
            calendarPopup.style.display = 'none';
        }
    },

    // 初始化时间更新和事件
    init() {
        this.updateDateTime();
        setInterval(() => this.updateDateTime(), 1000);
        
        // 添加鼠标悬停事件
        const timeElement = document.getElementById('currentTime');
        const dateElement = document.getElementById('currentDate');
        
        timeElement.addEventListener('mouseenter', () => this.showCalendar());
        
        // 创建节日显示元素
        if (!document.getElementById('nextFestival')) {
            const festivalElement = document.createElement('div');
            festivalElement.id = 'nextFestival';
            festivalElement.className = 'next-festival';
            dateElement.parentNode.insertBefore(festivalElement, dateElement.nextSibling);
        }
        
        // 初始更新节日信息
        this.updateNextFestival();
    }
};


// === 搜索引擎模块 ===
const SearchEngine = {
    // 执行网络搜索
    performWebSearch(searchTerm, engine) {
        if (!searchTerm) return;

        const searchEngines = {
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
    searchBookmarks(searchTerm) {
        if (!searchTerm) return;

        const bookmarksContent = document.getElementById('bookmarksContent');
        bookmarksContent.innerHTML = `
            <div class="loading">
                <div class="spinner"></div>
                <p>正在搜索书签...</p>
            </div>
        `;

        chrome.bookmarks.search(searchTerm, function (results) {
            bookmarksData = results;
            Bookmarks.render(results);

            document.getElementById('folderPath').innerHTML = `
                <span class="path-item" data-id="0">根目录</span>
                > <span class="path-item">搜索结果: "${searchTerm}"</span>
            `;

            document.querySelector('.path-item[data-id="0"]').addEventListener('click', function () {
                document.getElementById('searchInput').value = '';
                Bookmarks.load('0');
            });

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
    load(folderId = '1') {
        currentFolderId = folderId;
        this.updateFolderPath();

        const bookmarksContent = document.getElementById('bookmarksContent');
        bookmarksContent.innerHTML = `
            <div class="loading">
                <div class="spinner"></div>
                <p>正在加载书签...</p>
            </div>
        `;

        chrome.bookmarks.getSubTree(folderId, (results) => {
            if (!results || results.length === 0) {
                bookmarksContent.innerHTML = '<p>没有找到书签</p>';
                return;
            }

            const node = results[0];
            bookmarksData = node.children || [];

            this.render(bookmarksData);
        });
    },

    // 渲染书签
    render(bookmarks) {
        const bookmarksContent = document.getElementById('bookmarksContent');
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
    addClickEvents() {
        // 书签点击事件
        const bookmarkElements = document.querySelectorAll('.bookmark-card[data-url], .bookmark-list-item[data-url]');
        bookmarkElements.forEach(element => {
            element.addEventListener('click', function () {
                const url = this.getAttribute('data-url');
                if (settings.openInNewTab) {
                    window.open(url, '_blank');
                } else {
                    window.location.href = url;
                }
            });
        });

        // 文件夹点击事件
        const folderElements = document.querySelectorAll('.folder-card, .folder-list-item:not([data-url])');
        folderElements.forEach(element => {
            element.addEventListener('click', function () {
                const folderId = this.getAttribute('data-id');
                Bookmarks.load(folderId);
            });
        });
    },

    // 更新文件夹路径导航
    updateFolderPath() {
        if (currentFolderId === '0') {
            document.getElementById('folderPath').innerHTML = '<span class="path-item" data-id="0">根目录</span>';
            return;
        }

        if (currentFolderId === '1') {
            document.getElementById('folderPath').innerHTML = '<span class="path-item" data-id="0">根目录</span> > <span class="path-item" data-id="1">书签栏</span>';
            return;
        }

        chrome.bookmarks.getTree(function (results) {
            const pathItems = [];
            Bookmarks.findPathToFolder(results[0], currentFolderId, pathItems);

            let pathHtml = '<span class="path-item" data-id="0">根目录</span>';
            pathItems.forEach(item => {
                pathHtml += ` > <span class="path-item" data-id="${item.id}">${item.title}</span>`;
            });

            document.getElementById('folderPath').innerHTML = pathHtml;

            // 添加路径项点击事件
            document.querySelectorAll('.path-item').forEach(item => {
                item.addEventListener('click', function () {
                    const folderId = this.getAttribute('data-id');
                    Bookmarks.load(folderId);
                });
            });
        });
    },

    // 查找到指定文件夹的路径
    findPathToFolder(node, targetId, pathItems) {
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
    handleSearch() {
        const searchTerm = document.getElementById('searchInput').value.trim();
        const searchEnginesList = document.getElementById('searchEnginesList');

        if (searchTerm === '') {
            if (searchEnginesList) {
                searchEnginesList.classList.remove('active');
            }
            currentSelectedEngineIndex = -1;
            // 只有当不是在搜索状态下才显示当前文件夹内容
            if (document.querySelector('.path-item') &&
                !document.querySelector('.path-item').textContent.includes('搜索结果')) {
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
    initSearchEnginesList() {
        const searchEngineOptions = document.querySelectorAll('.search-engine-list-option');
        const searchInput = document.getElementById('searchInput');

        // 移除之前可能添加的事件监听器，防止重复绑定
        searchEngineOptions.forEach(option => {
            const newOption = option.cloneNode(true);
            option.parentNode.replaceChild(newOption, option);
        });

        // 重新获取更新后的元素
        const updatedOptions = document.querySelectorAll('.search-engine-list-option');

        updatedOptions.forEach(option => {
            option.addEventListener('click', function (e) {
                e.preventDefault();
                e.stopPropagation();

                const engine = this.getAttribute('data-engine');
                const searchTerm = searchInput.value.trim();

                if (!searchTerm) return;

                if (engine === 'bookmarks') {
                    SearchEngine.searchBookmarks(searchTerm);
                } else {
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
            option.addEventListener('mouseenter', function () {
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
    updateSelectedEngine(options) {
        // 移除所有选项的选中状态
        options.forEach(option => {
            option.classList.remove('selected');
        });

        // 添加当前选中选项的样式
        if (currentSelectedEngineIndex >= 0 && currentSelectedEngineIndex < options.length) {
            options[currentSelectedEngineIndex].classList.add('selected');
            // 确保选中的选项在可视区域内
            options[currentSelectedEngineIndex].scrollIntoView({block: 'nearest'});
        }
    }
};


// === 视图切换模块 ===
const View = {
    // 切换视图模式
    switchView(viewType) {
        const bookmarksContent = document.getElementById('bookmarksContent');
        const gridViewBtn = document.getElementById('gridViewBtn');
        const listViewBtn = document.getElementById('listViewBtn');
        const todoViewBtn = document.getElementById('todoViewBtn');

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
    createTask(text, parentId = null, ddl = null) {
        return {
            id: taskIdCounter++,
            text: text,
            completed: false,
            parentId: parentId,
            children: [],
            createdAt: new Date().toISOString(),
            completedAt: null,
            ddl: ddl ? new Date(ddl).toISOString() : null
        };
    },

    // 渲染TodoList视图
    render() {
        const bookmarksContent = document.getElementById('bookmarksContent');

        // 获取当前周数
        const now = new Date();
        const weekNumber = this.getWeekNumber(now);
        const weekTitle = `第${weekNumber}周计划 (${this.formatDateRange(now)})`;

        // 从存储中加载Todo数据
        chrome.storage.sync.get(['weeklyTodos', 'taskIdCounter'], (result) => {
            const todos = result.weeklyTodos || {};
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
            this.setupEvents(weekNumber, currentWeekTodos);
        });
    },

    // 渲染任务树
    renderTaskTree(task, level) {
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
    getWeekNumber(date) {
        const firstDayOfYear = new Date(date.getFullYear(), 0, 1);
        const pastDaysOfYear = (date - firstDayOfYear) / 86400000;
        return Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7);
    },

    // 格式化日期范围（周一到周日）
    formatDateRange(date) {
        const day = date.getDay() || 7; // 将周日转换为7
        const monday = new Date(date);
        monday.setDate(date.getDate() - (day - 1));

        const sunday = new Date(monday);
        sunday.setDate(monday.getDate() + 6);

        return `${monday.getMonth()+1}月${monday.getDate()}日 - ${sunday.getMonth()+1}月${sunday.getDate()}日`;
    },

    // 设置Todo事件监听
    setupEvents(weekNumber, tasks) {
        // 添加任务按钮
        const addTodoBtn = document.getElementById('addTodoBtn');
        if (addTodoBtn) {
            addTodoBtn.addEventListener('click', () => {
                this.addTaskDialog(weekNumber, null);
            });
        }

        // 任务复选框
        document.querySelectorAll('.todo-check').forEach(checkbox => {
            checkbox.addEventListener('change', function() {
                const taskId = parseInt(this.dataset.id);
                Todo.toggleTaskComplete(weekNumber, taskId, this.checked);
            });
        });

        // 删除按钮
        document.querySelectorAll('.todo-delete').forEach(button => {
            button.addEventListener('click', function() {
                const taskId = parseInt(this.dataset.id);
                if (confirm('确定要删除这个任务吗？')) {
                    Todo.deleteTask(weekNumber, taskId);
                }
            });
        });

        // 添加子任务按钮
        document.querySelectorAll('.todo-add-subtask').forEach(button => {
            button.addEventListener('click', function() {
                const parentId = parseInt(this.dataset.id);
                Todo.addTaskDialog(weekNumber, parentId);
            });
        });

        // 设置DDL按钮
        document.querySelectorAll('.todo-set-ddl').forEach(button => {
            button.addEventListener('click', function() {
                const taskId = parseInt(this.dataset.id);
                Todo.setTaskDDL(weekNumber, taskId);
            });
        });
    },

    // 添加任务对话框
    addTaskDialog(weekNumber, parentId) {
        const taskText = prompt('请输入任务内容:');
        if (taskText && taskText.trim()) {
            // 询问是否设置截止时间
            const setDDL = confirm('是否设置截止时间？');
            let ddl = null;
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
    addTask(weekNumber, text, parentId = null, ddl = null) {
        chrome.storage.sync.get(['weeklyTodos', 'taskIdCounter'], (result) => {
            const todos = result.weeklyTodos || {};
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
    findTaskById(tasks, taskId) {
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
    toggleTaskComplete(weekNumber, taskId, completed) {
        chrome.storage.sync.get(['weeklyTodos'], (result) => {
            const todos = result.weeklyTodos || {};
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
    completeAllChildren(children) {
        children.forEach(child => {
            child.completed = true;
            child.completedAt = new Date().toISOString();
            if (child.children && child.children.length > 0) {
                this.completeAllChildren(child.children);
            }
        });
    },

    // 删除任务（包括子任务）
    deleteTask(weekNumber, taskId) {
        chrome.storage.sync.get(['weeklyTodos'], (result) => {
            const todos = result.weeklyTodos || {};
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
    removeTaskFromChildren(tasks, taskId) {
        tasks.forEach(task => {
            if (task.children) {
                task.children = task.children.filter(child => child.id !== taskId);
                this.removeTaskFromChildren(task.children, taskId);
            }
        });
    },

    // 设置任务DDL
    setTaskDDL(weekNumber, taskId) {
        const ddlStr = prompt('请输入截止时间 (格式: YYYY-MM-DD HH:MM):');
        if (ddlStr) {
            chrome.storage.sync.get(['weeklyTodos'], (result) => {
                const todos = result.weeklyTodos || {};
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
    togglePanel() {
        const settingsPanel = document.getElementById('settingsPanel');
        settingsPanel.classList.toggle('active');
    },

    // 处理背景类型变化
    handleBackgroundTypeChange() {
        const backgroundType = document.getElementById('backgroundSelect').value;

        // 隐藏所有相关设置
        document.getElementById('colorPickerContainer').style.display = 'none';
        document.getElementById('gradientPickerContainer').style.display = 'none';
        document.getElementById('imageUrlContainer').style.display = 'none';

        // 显示相关设置
        switch (backgroundType) {
            case 'color':
                document.getElementById('colorPickerContainer').style.display = 'flex';
                break;
            case 'gradient':
                document.getElementById('gradientPickerContainer').style.display = 'flex';
                break;
            case 'image':
                document.getElementById('imageUrlContainer').style.display = 'flex';
                break;
        }
    },

    // 加载设置
    load() {
        chrome.storage.sync.get('starStreamSettings', (data) => {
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
            document.getElementById('backgroundSelect').value = settings.background;
            document.getElementById('backgroundColorPicker').value = settings.backgroundColor;
            document.getElementById('gradientColor1').value = settings.gradientColor1;
            document.getElementById('gradientColor2').value = settings.gradientColor2;
            document.getElementById('backgroundImageUrl').value = settings.backgroundImageUrl;
            document.getElementById('itemsPerRow').value = settings.itemsPerRow;
            document.getElementById('itemsPerRowValue').textContent = settings.itemsPerRow;
            document.getElementById('defaultViewSelect').value = settings.defaultView;
            document.getElementById('showFavicons').checked = settings.showFavicons;
            document.getElementById('openInNewTab').checked = settings.openInNewTab;

            // 如果存在搜索引擎选择器，更新它
            if (document.getElementById('defaultSearchEngine')) {
                document.getElementById('defaultSearchEngine').value = settings.defaultSearchEngine;
            }

            // 显示正确的背景设置选项
            this.handleBackgroundTypeChange();

            // 应用设置
            this.apply();
        });
    },

    // 应用设置
    apply() {
        // 应用背景设置
        const body = document.body;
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

        // 应用每行显示数量
        document.documentElement.style.setProperty('--items-per-row', settings.itemsPerRow);

        // 应用默认视图
        setTimeout(() => {
            View.switchView(settings.defaultView);
        }, 0);
    },

    // 保存设置
    save() {
        // 从UI收集设置
        settings.background = document.getElementById('backgroundSelect').value;
        settings.backgroundColor = document.getElementById('backgroundColorPicker').value;
        settings.gradientColor1 = document.getElementById('gradientColor1').value;
        settings.gradientColor2 = document.getElementById('gradientColor2').value;
        settings.backgroundImageUrl = document.getElementById('backgroundImageUrl').value;
        settings.itemsPerRow = parseInt(document.getElementById('itemsPerRow').value);
        settings.defaultView = document.getElementById('defaultViewSelect').value;
        settings.showFavicons = document.getElementById('showFavicons').checked;
        settings.openInNewTab = document.getElementById('openInNewTab').checked;

        // 如果存在搜索引擎选择器，保存搜索引擎设置
        if (document.getElementById('defaultSearchEngine')) {
            settings.defaultSearchEngine = document.getElementById('defaultSearchEngine').value;
            currentSearchEngine = settings.defaultSearchEngine;
            this.updateSearchEngineDisplay();
        }

        // 保存到Chrome存储
        chrome.storage.sync.set({'starStreamSettings': settings}, () => {
            // 显示保存成功消息
            const saveStatus = document.getElementById('saveStatus');
            saveStatus.textContent = '设置已保存';
            saveStatus.style.display = 'block';

            // 3秒后隐藏消息
            setTimeout(() => {
                saveStatus.style.display = 'none';
            }, 3000);

            // 应用新设置
            this.apply();
        });
    },

    // 重置设置
    reset() {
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
        document.getElementById('backgroundSelect').value = settings.background;
        document.getElementById('backgroundColorPicker').value = settings.backgroundColor;
        document.getElementById('gradientColor1').value = settings.gradientColor1;
        document.getElementById('gradientColor2').value = settings.gradientColor2;
        document.getElementById('backgroundImageUrl').value = settings.backgroundImageUrl;
        document.getElementById('itemsPerRow').value = settings.itemsPerRow;
        document.getElementById('itemsPerRowValue').textContent = settings.itemsPerRow;
        document.getElementById('defaultViewSelect').value = settings.defaultView;
        document.getElementById('showFavicons').checked = settings.showFavicons;
        document.getElementById('openInNewTab').checked = settings.openInNewTab;

        // 更新搜索引擎选择器
        if (document.getElementById('defaultSearchEngine')) {
            document.getElementById('defaultSearchEngine').value = settings.defaultSearchEngine;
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
        saveStatus.textContent = '设置已重置';
        saveStatus.style.display = 'block';

        // 3秒后隐藏消息
        setTimeout(() => {
            saveStatus.style.display = 'none';
        }, 3000);
    },

    // 更新搜索引擎显示
    updateSearchEngineDisplay() {
        const currentSearchEngineElement = document.getElementById('currentSearchEngine');
        if (!currentSearchEngineElement) return;

        const engineNames = {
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
    init() {
        // 视图切换按钮
        document.getElementById('gridViewBtn').addEventListener('click', () => View.switchView('grid'));
        document.getElementById('listViewBtn').addEventListener('click', () => View.switchView('list'));
        document.getElementById('todoViewBtn').addEventListener('click', () => View.switchView('todo'));

        // 搜索框事件
        const searchInput = document.getElementById('searchInput');
        searchInput.addEventListener('input', () => Search.handleSearch());
        searchInput.addEventListener('focus', function() {
            const searchTerm = this.value.trim();
            if (searchTerm !== '') {
                const searchEnginesList = document.getElementById('searchEnginesList');
                if (searchEnginesList) {
                    searchEnginesList.classList.add('active');
                    currentSelectedEngineIndex = -1;
                }
            }
            Search.handleSearch();
        });

        // 搜索框的keydown事件处理
        searchInput.addEventListener('keydown', function (e) {
            const searchEnginesList = document.getElementById('searchEnginesList');
            const isListActive = searchEnginesList && searchEnginesList.classList.contains('active');
            let changeFlag = false;

            // 如果搜索引擎列表是激活状态，处理键盘导航
            if (isListActive) {
                const searchEngineOptions = searchEnginesList.querySelectorAll('.search-engine-list-option');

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
                        const searchTerm = this.value.trim();

                        if (!changeFlag && currentSelectedEngineIndex >= 0 && currentSelectedEngineIndex < searchEngineOptions.length) {
                            searchEngineOptions[currentSelectedEngineIndex].click();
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
                    const searchTerm = this.value.trim();
                    if (searchTerm) {
                        SearchEngine.performWebSearch(searchTerm, 'baidu');
                    }
                }
            }
        });

        // 设置面板
        document.getElementById('settingsBtn').addEventListener('click', () => Settings.togglePanel());
        document.getElementById('closeSettings').addEventListener('click', () => Settings.togglePanel());

        // 背景类型选择
        document.getElementById('backgroundSelect').addEventListener('change', () => Settings.handleBackgroundTypeChange());

        // 每行显示数量滑块
        const itemsPerRowSlider = document.getElementById('itemsPerRow');
        itemsPerRowSlider.addEventListener('input', function () {
            document.getElementById('itemsPerRowValue').textContent = this.value;
            document.documentElement.style.setProperty('--items-per-row', this.value);
        });

        // 保存设置按钮
        document.getElementById('saveSettings').addEventListener('click', () => Settings.save());

        // 重置设置按钮
        document.getElementById('resetSettings').addEventListener('click', () => Settings.reset());

        // 点击页面其他地方关闭搜索引擎列表
        document.addEventListener('click', function (e) {
            const searchInput = document.getElementById('searchInput');
            const searchEnginesList = document.getElementById('searchEnginesList');

            if (searchEnginesList &&
                !searchInput.contains(e.target) &&
                !searchEnginesList.contains(e.target)) {
                searchEnginesList.classList.remove('active');
                currentSelectedEngineIndex = -1;
            }
        });
    }
};


// === 初始化模块 ===
const App = {
    // 初始化应用
    init() {
        console.log('DOM加载完成，开始初始化...');

        // 初始化时间和日期显示
        DateTime.init();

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
