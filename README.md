# Yyyy614 · AI 应用与视觉设计

[进入作品集](https://yyyy614.github.io/) · [English](https://yyyy614.github.io/?lang=en) · [SIGNAL / 614](https://yyyy614.github.io/signal/) · [《赤移》独立站](https://yyyy614.github.io/red-shift/)

![Yyyy614 个人作品集](assets/share.jpg)

## 体验

- **三幕封面**　点击缩略图或按左右键切换鲸歌、花火与日蚀。点击右侧取景框查看原画。开启声音后，点按天空的不同位置可以演奏音符。
- **应用**　[同舟](https://github.com/Yyyy614/tongzhou-agent-framework) 与 [AI 信息助手](https://github.com/Yyyy614/ai-info-assistant) 是两个独立的开源项目。网页内的分步演示使用预设示例，真实实现见各自仓库。
- **潮汐**　28 秒原创短片，3D 粒子海、座头鲸、日环食和星图署名。播放时可点章节，按空格暂停，左右键前后跳转三秒。M 静音，F 切换全屏。
- **SIGNAL / 614**　拖动改变视角，调旋钮控制波形与色彩，按相机导出静帧。支持 WebGL 与 Canvas 2D。
- **赤移**　40 秒程序动画。另有 [完整网站与实验室源码](https://github.com/Yyyy614/red-shift)。
- **关于**　移动指针扰动数字，点一下让 614 重新聚合。

## 本地与部署

下载解压后，直接用浏览器打开 `index.html`。不需要安装依赖、模型或 API 密钥。若希望使用本地服务器，在本目录运行以下命令并访问 [本机预览](http://127.0.0.1:8080/)。

```powershell
python -m http.server 8080 --bind 127.0.0.1
```

在线版使用 GitHub Pages 的 main 分支根目录。推送到 main 后，Pages 自动更新。

## 新增项目

在 [projects.js](projects.js) 的 `apps` 数组中复制一项并修改。配图放在 `assets`，建议 3:2 横幅，主体居中。文本数组按中文、英文排列。没有交互示例时可省略 demo 和 steps。

```js
{
  title: ['项目名', 'Project name'],
  kind: ['项目分类', 'Category'],
  image: 'assets/my-project.webp',
  stack: ['Python', 'WebGPU'],
  url: 'https://github.com/Yyyy614',
  story: ['简要介绍项目解决的问题。', 'Explain the problem this solves.']
}
```

新增概念图时，在 `art` 数组末尾追加 id、name 和 note，将同名 WebP 放进 `assets`。前三项同时用于封面，若替换封面，请保持文件名，更新对应的 `-sm.webp` 缩略图。导航与个人介绍在 `index.html`，英文翻译放在 data-en 属性中。

## 创作与资源

网站包含 ImageGen 辅助创作的概念图、原创程序动画、Web Audio 合成声景和本地字体。字体及对应 OFL 许可保存在 fonts 与 signal/fonts。站内无统计脚本或第三方资源请求，外部项目链接需要联网。
