# 初始化、确认与渲染

## 初始化

从 Skill 根目录解析脚本路径；输出放在当前任务工作区的新文件夹：

```powershell
python scripts/init_project.py 'C:/path/口播稿.srt' --output 'C:/work/new-video' --title '视频主题'
```

可选：`--audio <path>` 指定配音；`--duration 30 --complete-cues` 建立 30 秒样片工程；`--start 60` 从源稿 60 秒开始。未指定 duration 时按 SRT 全长创建工程。`--complete-cues` 保留窗口内结束的完整字幕，末尾留白停留，不截入下句；音频也在内容结束点停止。

脚本拒绝覆盖已有目录。输入始终保留。自动音频发现只使用同目录同名的唯一候选；多候选只报告，不擅自选择。

输出包含：

- `source-info.json`：编码、源范围、音频候选、完整字幕和窗口信息。
- `src/captions.json`：平移到当前工程零点的字幕。
- `project.json`：尺寸、时长、源音频偏移、尾部停留、标题。
- `storyboard.json`：初始场景草案，需按语义改写。
- `review-state.json`：画面、样片和成片的确认记录。

## 安装与绘制

```powershell
npm install --no-audit --no-fund
npm run keyframes
npm run studio
```

模板锁定了一组已测试的 Remotion/React 版本。渲染程序优先使用 `CHROME_PATH`，其次寻找本机常用 Chrome/Edge 路径；找不到时让 Remotion 使用其浏览器下载流程，下载失败如实报告。不要依赖本 Skill 制作时的用户目录。

`src/art.js` 是 D 风格绘图函数库，`src/scenes.js` 把当前分镜映射为画面。初始化的 community/document 场景仅用于启动和技术验证；正常制作要替换为符合新稿件的完整分镜与内容专属场景。城市名称为空时不绘制上海地标。

使用 `npm run keyframes` 导出每镜的原生 SVG、PNG 与检查信息，挑关键画面给用户确认。为画面添加动作时改造图层参数，不把整镜封装成无法编辑的 PNG。

## 确认记录

`review-state.json` 的每个确认项至少写入：`status`（pending / approved / waived）、`evidence`（用户实际回复与适用范围）、`confirmedAt`。批准必须来自用户，不从默认样式、浏览器选择或自动检查推断。

用户确认关键帧后，记录 `visual`。用户确认动画样片后，记录 `sample`。样片确认时运行 `node scripts/fingerprint.mjs`，将输出保存到 sample 的 `fingerprint`；后续源画面、字幕、分镜或配置有变化时，重新评估是否影响该批准范围。

## 样片与成片

```powershell
npm run render:sample
npm run render:full
npm run check-media -- out/video.mp4
```

默认样片取工程前 30 秒内最后一个完整字幕结束点，再短停留；短稿使用全长。渲染器要求先有画面确认；全片要求样片确认，并检查样片确认后工程是否发生变化。用户明确要求跳过某节点可记录 waived，不能代替用户默认豁免。

新 Skill 的内部技术验证可以使用 `npm run render:test`，仅输出最多 3 秒且带“技术验证”标记的片段，不记录任何用户批准，不作为正式样片交付。

默认输出 `out/sample.mp4` 或 `out/video.mp4`，H.264、yuv420p；有配音使用 AAC。无配音时允许无声预览与用户已选择的无声成片，交付中说明。只给 SRT 时不能声称已自动完成了配音。

## 验证重点

- 关键帧能被正常渲染，文字无缺字、遮挡和越界；在播放器实际拖动和播放。
- `check-media.mjs` 验证时长、画幅、帧率、完整解码，以及配音是否存在和有有效音量。脚本从 Remotion 自带平台包寻找 ffmpeg/ffprobe，不再安装包含多平台大型二进制的 ffprobe-static。
- 原音频按 SRT 时间同步使用，不根据文字长度重新估计时长。台词内关键词动作需要精确同步时结合原口播检查，不能把句级 SRT 当作逐字时间。
- 字幕换行是排版操作；改词、改数字、改政策和改变叙事范围需要用户确认。
- 在确认范围内修复不重复要求批准；大幅改变已确认的视觉、内容或节奏时展示新结果再确认。
