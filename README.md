# 物理智能研读室 · Physical AI Reader

[在线阅读](https://jidaivita.github.io/physical-ai-reader/) · [蓝杯实验](https://jidaivita.github.io/physical-ai-reader/#cup) · [跨篇对照](https://jidaivita.github.io/physical-ai-reader/#pair-a9-b3)

A browser-based collection of interactive Chinese reading guides for 37 research papers on physical AI and world models. No account, server or API key required.

![论文书架](preview.png)

从一个具体问题开始读论文。先在蓝杯实验里改变推法，观察结果，再打开 [LeWM 精读](https://jidaivita.github.io/physical-ai-reader/#p1)，理解模型如何在表征空间预测动作的后果。

- 通识卷 30 篇，世界模型精读卷 8 篇。两卷都讨论 LeWM，合计 37 篇不同论文。
- 按六周知识地图或七天精读路线学习，也可并排比较两篇论文的假设、证据与局限。
- 笔记和进度保存在当前浏览器。换设备或清除缓存前，请在「笔记与备份」导出 JSON。Markdown 用于阅读。

## 本地使用与贡献

下载并打开 [docs/index.html](docs/index.html) 即可离线阅读。访问原论文链接需要网络。

使用 Python 3 在仓库根目录运行以下命令，重新生成页面并预览。

```sh
python3 src/build.py
python3 -m http.server 8000 --directory docs
```

打开 http://localhost:8000/ 。修改卷内讲义请编辑 books/ 中的 HTML，修改书架、导航和交互请编辑 src/。构建脚本会核验篇数与交集，扩充书目时需同步更新这些检查。提交时一并更新生成的 docs/index.html。可选测试使用 Node.js、Playwright 和 Chrome，运行 node src/smoke.cjs。

讲义是对论文的解读，实验为教学演示。欢迎通过 Issues 提交勘误，请附论文链接、页码和对应的讲义位置。

原创代码和讲义采用 [MIT](LICENSE) 许可。引用的论文和第三方材料归各自权利人所有。
