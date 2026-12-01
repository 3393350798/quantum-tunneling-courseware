# 会“穿墙”的电路

这份交互课件从闪存、硬盘磁头和扫描隧道显微镜讲起，沿着稀释制冷机一路降温，介绍超导电路和量子芯片中的隧穿现象。共 31 页，含 6 页答疑附录。

## 放映

下载本仓库或单独下载 `index.html`，在 Chrome 或 Edge 中打开。课件的字体、图形和动画都已打包，可以离线播放。

| 按键 | 动作 |
| --- | --- |
| 右方向键、空格 / 左方向键 | 下一步 / 上一步 |
| 数字 + 回车 | 跳到指定页 |
| F 或 F5 | 全屏 |
| O / S | 总览 / 讲者视图 |
| L / Q | 亮场模式 / 切换画质 |
| H | 按键帮助 |

附录第 27 页的势垒宽度和第 30 页的电流可用鼠标调节。支持交互的三维模型可以拖动旋转。

## 构建

需要 Node.js、Chrome、Python 3 及 Pillow、fontTools、Brotli。安装 Noto Sans SC 和 Noto Serif SC 的可变字体，将 `DECK_NOTO` 和 `DECK_NOTO_SERIF` 指到相应 TTF；Windows 下默认查找 `C:\Windows\Fonts`。

```sh
python -m pip install pillow fonttools brotli
npm ci
npm run build
```

如需内嵌总览和讲者视图的缩略图，再运行：

```sh
node tools/qa.cjs --file index.html --out qa
python tools/make_thumbs.py qa/qa.json qa/thumbs.json
npm run build -- --thumbs qa/thumbs.json
```

事实出处见 [SOURCES.md](SOURCES.md)。第三方版权及许可说明见 [licenses](licenses)；本仓库公开可浏览，不为课件原创内容另行授予开源许可。
