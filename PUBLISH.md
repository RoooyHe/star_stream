# Star Stream - Chrome Web Store 发布指南

## 发布清单 (Pre-Release Checklist)

### 代码准备
- [x] TypeScript 编译成功 (`npm run build`)
- [x] CSS 通过 Tailwind 编译
- [x] 所有模块导入使用 `.js` 扩展
- [x] 没有控制台错误或警告
- [x] 响应式设计测试完成
- [x] 中文字符编码正确（UTF-8）

### 功能测试
- [ ] 书签加载和显示正常
- [ ] 网格/列表视图切换正常
- [ ] 待办事项功能正常
- [ ] 搜索功能（书签和网络搜索）正常
- [ ] 设置面板所有选项都正常工作
- [ ] 书签导出为 Markdown 正常
- [ ] 背景自定义功能正常
- [ ] 农历节日显示正常

### 资源和配置
- [x] manifest.json 完整配置
- [x] 所有图标（16x16, 48x48, 128x128）就位
- [x] 隐私政策已准备
- [x] 截图已准备（至少 1280x800）
- [x] README.md 文档完整

### 发布前最后检查
- [ ] 版本号已更新（manifest.json 中的 version）
- [ ] 没有敏感信息（API密钥、个人数据等）
- [ ] 所有外部资源都有适当的许可证
- [ ] 性能测试完成（加载时间、内存使用）
- [ ] 跨浏览器兼容性测试（至少 Chrome 最新版本）

---

## 发布步骤

### 1. 准备发布文件

```bash
# 确保代码已编译
npm run build

# 验证所有文件都在正确的位置
ls -la dist/
ls -la public/
```

### 2. 打包扩展

创建一个 `.zip` 文件用于上传到 Chrome Web Store：

```bash
# 不要包括 node_modules、.git 等不需要的文件
zip -r star-stream.zip \
  dist/ \
  public/ \
  src/ \
  manifest.json \
  README.md \
  -x "node_modules/*" ".git/*" ".gitignore" "*.map"
```

### 3. 登录 Chrome Web Store

1. 访问 [Chrome Web Store 开发者中心](https://chrome.google.com/webstore/devconsole)
2. 使用 Google 账户登录
3. 支付一次性 $5 开发者费用（如果是第一次）

### 4. 创建新应用

1. 点击"新建"或"创建新应用"
2. 选择"上传扩展"
3. 选择 `star-stream.zip` 文件上传

### 5. 填写应用信息

#### 基本信息
- **名称**: Star Stream - 美观书签新标签页
- **简短描述**: 个性化书签新标签页体验
- **详细描述**: 见 README.md 中的功能说明
- **版本**: 1.0.0
- **语言**: 简体中文、English

#### 分类
- **类别**: 生产力 / Productivity

#### 权限说明
在"权限"部分清楚地说明为什么需要这些权限：

- **bookmarks** - 访问用户的书签以在新标签页上显示
- **storage** - 保存用户的设置和偏好设置
- **activeTab** - 在新标签页中检测当前标签信息
- **tabs** - 允许打开新标签页功能

#### 隐私和安全
- **隐私政策**: 需要创建一个隐私政策页面（见下方）
- **单一用途**: 声明扩展仅用于提供书签新标签页功能

### 6. 上传图标和截图

#### 图标
- 上传 128x128 像素的 PNG 图标（可使用 public/icons/icon.svg 导出）
- 图标应该清晰、专业、代表应用功能

#### 截图 (至少 2 张)
推荐的截图：
1. 网格视图书签显示 (1280x800)
2. 设置面板 (1280x800)
3. 待办事项视图 (1280x800)

### 7. 隐私政策

在项目根目录创建 `PRIVACY.md`：

```markdown
# Star Stream - 隐私政策

## 数据收集
Star Stream 不收集、不存储、不传输任何用户数据到远程服务器。

## 本地存储
- 所有设置都保存在浏览器的本地存储中
- 用户可以随时通过扩展设置进行修改或删除

## 书签访问
- 仅在用户主动使用新标签页时访问书签
- 书签数据不会被发送到任何外部服务器
- 书签导出功能完全在本地进行

## 权限说明
- bookmarks: 用于在新标签页显示书签
- storage: 用于保存用户设置
- tabs/activeTab: 用于检测标签信息

## 联系方式
如有隐私相关问题，请通过以下方式联系：
[您的联系方式]
```

### 8. 设置价格

- 选择"免费"（Star Stream 是免费扩展）

### 9. 提交审核

1. 检查所有信息是否完整和准确
2. 确认遵守 Chrome Web Store 政策
3. 点击"提交审核"
4. 等待 Google 的审核（通常需要 1-3 天）

---

## Chrome Web Store 政策要点

✅ 必须遵守的事项：
- 不能进行欺骗性操作
- 不能滥用用户数据
- 不能有恶意功能
- 不能与其他扩展冲突
- 必须清楚说明权限用途

❌ 禁止的行为：
- 收集用户浏览历史到外部服务器
- 自动安装其他软件
- 修改用户页面内容（除非是声明的功能）
- 创建垃圾邮件或恶意内容
- 窃取用户凭据

---

## 版本更新指南

### 更新流程

1. 修改 `manifest.json` 中的版本号
   ```json
   "version": "1.0.1"
   ```

2. 更新 CHANGELOG 或在 README 中记录变更

3. 重新编译项目
   ```bash
   npm run build
   ```

4. 重新打包和上传到 Chrome Web Store

### 版本号规则

使用语义版本化 (Semantic Versioning):
- `1.0.0` - 主版本.次版本.补丁版本
- `1.0.1` - 小的bug修复
- `1.1.0` - 新功能添加
- `2.0.0` - 重大改变/不向后兼容

---

## 常见问题

### Q: 审核需要多长时间？
A: 通常 1-3 天，最多可能需要一周。审核期间可以保留已发布版本。

### Q: 如果审核被拒绝了怎么办？
A: Google 会提供详细的拒绝原因。修复问题后可以重新提交。

### Q: 能否随时更新扩展？
A: 可以。修改代码后重新打包并上传新版本。用户会自动收到更新。

### Q: 我需要付钱吗？
A: 只需支付一次 $5 的开发者账户费用。扩展本身是免费的。

### Q: 如何推广我的扩展？
A:
- 在 GitHub 上创建项目
- 发布到产品发现网站（如 Product Hunt）
- 在开发者论坛分享
- 使用社交媒体推广

---

## 发布后的维护

### 定期检查
- 监视用户评论和反馈
- 解决报告的bug
- 测试与新版本 Chrome 的兼容性

### 收集反馈
- 鼓励用户在 Web Store 上留言
- 建立 GitHub Issues 来跟踪bug
- 定期更新和改进功能

### 保持活跃
- 至少每季度检查一次兼容性
- 响应用户的反馈和建议
- 发布新功能更新

---

## 有用的链接

- [Chrome Web Store 开发者指南](https://developer.chrome.com/docs/webstore/)
- [Manifest V3 文档](https://developer.chrome.com/docs/extensions/mv3/)
- [Chrome Web Store 政策](https://developer.chrome.com/docs/webstore/program-policies/)
- [提交扩展指南](https://developer.chrome.com/docs/webstore/publish/)

---

祝你的扩展发布顺利！🚀
