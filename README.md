# Yyyy614 · AI Builder

[打开作品集](https://yyyy614.github.io/) · [English](https://yyyy614.github.io/?lang=en) · [交互应用](https://yyyy614.github.io/#apps) · [分镜手册](https://yyyy614.github.io/#design)

![Yyyy614 作品集](media/share.jpg)

## 作品导览

- **封面**　左右键、滑动或箭头可以切换风镜、夜行与液态花。字符模式使用 Y、6、1、4 等字符重新绘制主视觉。声波按钮开启合成声音。
- **AI 应用**　9 个案例可按企业业务、创意工具和教育学习筛选。销售、交接、工位、对账、审片、学习等互动均为前端重制演示，使用虚构或固定的示例数据，不连接实际业务系统。
- **AI 设计**　8 张设计板组成 6 组作品。切换人物设定和分镜，点击图像放大查看。在动态影像中观看《潮汐》《赤移》，或进入 [SIGNAL / 614](https://yyyy614.github.io/signal/)。
- **作品短片**　首页播放 24 秒个人混剪。播放时使用空格暂停或继续，左右方向键前后跳转，M 静音，F 全屏。

[同舟 Agent 框架](https://github.com/Yyyy614/tongzhou-agent-framework) 和 [AI 信息助手](https://github.com/Yyyy614/ai-info-assistant) 的实现可在各自的公开仓库查看。

## 修改和运行

直接在浏览器打开 index.html 即可。也可以在本目录运行 `python -m http.server 8080 --bind 127.0.0.1`，访问 http://127.0.0.1:8080/ 。无需安装前端依赖。GitHub Pages 从 main 分支根目录发布。

| 想要更新 | 编辑位置 |
| --- | --- |
| 项目资料、案例说明和画册顺序 | [data.js](data.js)，每段文字按中文、英文排列 |
| 作品图 | media 目录。画册 frames 填文件名，不含 .webp |
| 销售、工位、财务 | business.js 与 business.css |
| 同舟、RPA 流程 | workflow.js 与 workflow.css |
| 审片与教育 | studio、education 对应的 JS 和 CSS |
| 影片与播放章节 | assets 与 cinema.js |
| 首屏交互 | cover.js 与 planes.js |

插入新的应用时，可以先复制相近案例的对象，替换文本和唯一 id，并在对应的工具脚本中添加它的交互。站点不向后台收集演示输入。场景英语在设备支持时调用本机英语语音。

往期版本保留在 [潮汐](https://yyyy614.github.io/tidal/) 和 [赤移](https://yyyy614.github.io/red-shift/)。
三幅封面由 ImageGen 辅助创作。字体附有各自的 OFL 许可。
