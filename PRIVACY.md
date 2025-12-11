# Star Stream - 隐私政策 / Privacy Policy

## 中文版本 / Chinese Version

### 隐私政策

**更新日期**: 2025年12月11日

Star Stream（以下称"本扩展"）致力于保护用户隐私。本隐私政策说明我们如何处理您的信息。

#### 数据收集

本扩展**不收集、不存储、不传输**任何用户数据到远程服务器或第三方服务。

#### 本地数据存储

所有用户数据均存储在您的浏览器本地，包括：

- **书签设置**: 书签显示偏好、文件夹选择
- **用户设置**:
  - 背景颜色/图片选择
  - 网格布局偏好
  - 搜索引擎选择
  - 显示选项（图标、新标签页等）
- **待办事项**: 您创建的任务和截止日期
- **缓存数据**: 临时存储的书签信息

#### 权限说明

本扩展请求以下权限及其用途：

| 权限 | 用途 | 数据流向 |
|------|------|--------|
| `bookmarks` | 在新标签页中读取和显示您的书签 | 仅在浏览器本地使用，不发送到远程 |
| `storage` | 保存您的设置和偏好（本地存储） | 仅保存在浏览器本地 |
| `activeTab` | 检测当前标签信息，用于新标签页功能 | 仅在浏览器本地使用 |
| `tabs` | 允许打开新标签页 | 不收集标签历史数据 |

#### 书签导出功能

- 书签导出为 Markdown 格式完全在您的计算机上进行
- 导出的文件由您本人下载和管理
- 导出的文件内容不会被发送到任何在线服务器

#### 第三方服务

本扩展可能使用以下第三方资源（仅在前端显示，不传输用户数据）：

- **Favicon API** (Google): 用于显示网站图标
  - 仅在显示书签时调用
  - 不关联用户身份信息
  - Google 的隐私政策适用于此调用

- **Font Awesome CDN**: 用于显示图标
  - 仅用于UI展示
  - 不传输用户数据

#### 用户控制

您可以随时：
- 在扩展设置中修改或删除所有存储的数据
- 清空浏览器缓存来清除临时数据
- 卸载扩展来删除所有相关数据

#### 数据安全

由于所有数据都存储在您的本地浏览器中，数据安全完全取决于您的计算机安全：

- 保持您的 Chrome 浏览器更新
- 定期检查您的计算机是否有恶意软件
- 使用强密码保护您的 Google 账户

#### 日志和跟踪

本扩展**不进行**：
- 用户行为跟踪
- 使用分析
- 广告投放
- 性能监视（发送到远程）

#### 儿童保护

本扩展不面向13岁以下儿童。我们不会故意向儿童收集信息。

#### 政策更新

如果本隐私政策发生更改，我们将在此页面通知您。继续使用本扩展表示您接受更新的政策。

#### 联系方式

如您对本隐私政策有任何疑问，请通过以下方式联系：

- **GitHub**: [Star Stream Repository](https://github.com/yourusername/StarStream)
- **电子邮件**: [your.email@example.com]

---

## English Version

### Privacy Policy

**Last Updated**: December 11, 2025

Star Stream (hereinafter referred to as "the Extension") is committed to protecting user privacy. This privacy policy explains how we handle your information.

#### Data Collection

The Extension **does not collect, store, or transmit** any user data to remote servers or third-party services.

#### Local Data Storage

All user data is stored locally in your browser, including:

- **Bookmark Settings**: Bookmark display preferences, folder selections
- **User Preferences**:
  - Background color/image selection
  - Grid layout preferences
  - Search engine selection
  - Display options (icons, new tab behavior, etc.)
- **To-Do Items**: Tasks and deadlines you create
- **Cache Data**: Temporarily stored bookmark information

#### Permissions Explanation

The Extension requests the following permissions and their purposes:

| Permission | Purpose | Data Flow |
|-----------|---------|-----------|
| `bookmarks` | Read and display your bookmarks on the new tab page | Used locally in the browser only, not sent remotely |
| `storage` | Save your settings and preferences (local storage) | Stored locally in your browser only |
| `activeTab` | Detect current tab information for new tab functionality | Used locally in the browser only |
| `tabs` | Allow opening new tabs | Does not collect tab history |

#### Bookmark Export Function

- Bookmark export to Markdown format is performed entirely on your computer
- Exported files are downloaded and managed by you
- Exported file contents are not sent to any online servers

#### Third-Party Services

The Extension may use the following third-party resources (used only for frontend display, no user data is transmitted):

- **Favicon API** (Google): Used to display website icons
  - Only called when displaying bookmarks
  - Not associated with user identity
  - Google's privacy policy applies to this call

- **Font Awesome CDN**: Used to display icons
  - Used for UI display only
  - Does not transmit user data

#### User Control

You can at any time:
- Modify or delete all stored data in the Extension settings
- Clear your browser cache to delete temporary data
- Uninstall the Extension to delete all related data

#### Data Security

Since all data is stored locally in your browser, data security depends entirely on your computer's security:

- Keep your Chrome browser updated
- Regularly check your computer for malware
- Use a strong password to protect your Google account

#### Logging and Tracking

The Extension **does not**:
- Track user behavior
- Perform usage analytics
- Display advertisements
- Monitor performance (send to remote servers)

#### Children's Protection

The Extension is not directed to children under 13. We will not knowingly collect information from children.

#### Policy Updates

If this privacy policy changes, we will notify you on this page. Continued use of the Extension indicates your acceptance of the updated policy.

#### Contact

If you have any questions about this privacy policy, please contact us through:

- **GitHub**: [Star Stream Repository](https://github.com/yourusername/StarStream)
- **Email**: [your.email@example.com]

---

## 数据流图 / Data Flow Diagram

```
┌─────────────────┐
│   User's PC     │
│  ┌───────────┐  │
│  │ Chrome    │  │
│  │  Browser  │  │
│  ├───────────┤  │
│  │ Bookmarks │  │  <─── No transmission to remote
│  │ Settings  │  │
│  │ To-Do's   │  │
│  │ Cache     │  │
│  └───────────┘  │
└─────────────────┘
        │
        └──(Only for display purposes)
              │
        ┌─────┴─────┐
        │           │
    Favicon API   Font Awesome
     (Google)      (CDN)

No user identification or behavior tracking
```

---

**本扩展遵守 Chrome Web Store 政策和国际隐私法规。**
**This Extension complies with Chrome Web Store policies and international privacy regulations.**
