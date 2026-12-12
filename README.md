# Yyyy614 · 杭州企业 AI 求职作品集

[交付与解决方案](https://yyyy614.github.io/) · [产品经理](https://yyyy614.github.io/product.html) · [Agent 工程](https://yyyy614.github.io/agent.html) · [视觉作品集](https://yyyy614.github.io/builder.html)

各版本共用九个案例、视觉作品和影片，首屏、精选顺序、讲述重点及简历按投递方向分别设置。

| 方向 | 入口 | 对应项目简历 |
| --- | --- | --- |
| 企业 AI 应用交付、FDE、解决方案 | [查看计数修复](https://yyyy614.github.io/#work-sales) | [交付版](Yyyy614-FDE.pdf) |
| AI 产品经理、AI 交付产品经理 | [体验人工接管](https://yyyy614.github.io/product.html#work-sales) | [产品版](Yyyy614-Product.pdf) |
| AI 应用开发、Agent 工程 | [体验任务交接](https://yyyy614.github.io/agent.html#work-tongzhou) | [工程版](Yyyy614-Agent.pdf) |

![应用交付版](media/share-index.jpg)

## 交付案例

- 销售智脑的计数复现与公司业务中台的回款核对使用虚构数据，说明样本、权限和去重规则。数字仅用于展示交互。
- [同舟 0.8 公开测试记录](https://github.com/Yyyy614/tongzhou-agent-framework/blob/b21d5a3ccac0b35db4eb7b361c773c722d3a1b04/docs/V08_DELIVERY.md#L27-L39) 对应 Windows 预览版本机验证。
- 短片入口在 AI 设计区。站点无需安装运行依赖。外部仓库、线上版和 PDF 中的链接需要网络。

## 维护

求职版从 career-main.js 加载交互。builder.html 保留原版封面和 main.js，四个入口共用字体、图像和影片。

- 交付、产品和工程版分别以 index.html、product.html、agent.html 为入口。修改共享布局时同步三个文件，保留各自的分享标题和封面。
- 各方向的首屏文案、项目顺序、验收信息和计数演示在 delivery.js 中。回款核对在 reconcile.js 中，求职版样式在 delivery.css 中。

| 想要更新 | 编辑位置 |
| --- | --- |
| 基础项目资料和画册顺序 | [data.js](data.js)，每段文字按中文、英文排列 |
| 作品图 | media 目录。画册 frames 填文件名，不含 .webp |
| 销售、工位、财务 | business.js 与 business.css |
| 同舟、RPA 流程 | workflow.js 与 workflow.css |
| 审片与教育 | studio、education 对应的 JS 和 CSS |
| 影片与播放章节 | assets 与 cinema.js |
| 首屏交互 | cover.js 与 planes.js |

插入新的应用时，可以先复制相近案例的对象，替换文本和唯一 id，并在对应的工具脚本中添加它的交互。站点不向后台收集演示输入。场景英语在设备支持时调用本机英语语音。

往期版本保留在 [潮汐](https://yyyy614.github.io/tidal/) 和 [赤移](https://yyyy614.github.io/red-shift/)。
三幅封面由 ImageGen 辅助创作。字体附有各自的 OFL 许可。
