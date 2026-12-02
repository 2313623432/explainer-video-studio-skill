# Explainer Video Studio Skill

一个可直接交给任意 Coding Agent（Antigravity / Claude Code / Codex / Cursor）使用的**60fps 高张力科普视频全自动制作 Skill**。

只需输入一段科普文案，Agent 即可自动完成：**分镜脚本设计 → 中文配音与毫秒级 SRT 生成 → 剪纸软木板 × 暗场动效 60fps 渲染 → Freesound CC0 真实音效检索与 `-14 LUFS` 广播级混音**，并一次性交付三个独立成品文件（永不覆盖旧文件）：

1. **`<标题>_有声字幕版.mp4`** — 60fps 完整成片（内嵌字幕 + 精修人声 + Freesound 真实音效 + 自动闪避 BGM）
2. **`<标题>_无声无字幕版.mp4`** — 60fps 纯净无声无字幕画面（方便二次剪辑、真人重配音或导入剪映加花字）
3. **`<标题>.srt`** — 精确到毫秒时间轴的 UTF-8 字幕文件

## 融合的子项目与子 Skill

本 Skill 已完整打包以下方法论、脚本与贴图资源：
- **[aolyus/paper-prompt-six-steps](https://github.com/aolyus/paper-prompt-six-steps)**：软木板视差镜头、手剪纸卡、3D 飞入落纸回弹（`PaperPlace`）、红色图钉、红线连接、印章与金砖/票据组件（内置 `cork.jpg` / `paper.jpg` 与 `PaperSystem.tsx`）。
- **[vibe-motion/skills](https://github.com/vibe-motion/skills)**：迪士尼动画 12 原则（`disney-animation-rule-skill`）、摆动聚光灯（`light-spotlight-render`）、尺子刻度进度条（`ruler-progress-render`）、高分 Canvas 暗黑终端图表（`remotion-candlestick`）、CRT 屏摄暗角与亮黄荧光笔划词（`fisheye-motion`）。
- **[vibe-motion/sound](https://github.com/vibe-motion/sound)**：内置 `scripts/sfx.py`，直接检索并并行下载 Freesound 高评分 CC0 真实音效。

## 安装方式

### 方式一：通过 `skills` CLI 安装
```bash
npx skills add 2313623432/explainer-video-studio-skill
```

### 方式二：直接克隆到 Agent 的 Skills 目录
```bash
# Antigravity / 通用工作区
git clone https://github.com/2313623432/explainer-video-studio-skill.git .agents/skills/explainer-video-studio

# 或 Claude Code 全局目录
git clone https://github.com/2313623432/explainer-video-studio-skill.git ~/.claude/skills/explainer-video-studio
```

## 目录结构

```text
explainer-video-studio-skill/
├── SKILL.md                             # Agent 主执行规范（7 步 SOP）
├── README.md                            # 使用说明
├── scripts/
│   ├── init_project.py                  # 一键初始化 60fps Remotion 工程
│   ├── gen_voiceover_and_srt.py         # 自动调速 edge-tts 配音 + timeline.json + .srt
│   ├── master_and_export.py             # 人声 EQ/压缩 + Freesound 音效 + 自动闪避 BGM + -14 LUFS 封装
│   └── sfx.py                           # Freesound CC0 音效检索与并行下载工具
├── references/
│   ├── paper-prompt-six-steps.md        # 剪纸风软木板视觉系统规范
│   ├── vibe-motion-techniques.md        # vibe-motion 动效与分镜张力指南
│   └── sound-design-guide.md            # Freesound 选音与广播级混音指南
└── assets/
    ├── textures/                        # cork.jpg, paper.jpg 软木与纸张贴图
    └── template/                        # 完整 60fps Remotion 4 + TS 起步模板（含 showSubtitles 开关）
```

## 使用示例

安装后直接对 Agent 说：

```text
使用 explainer-video-studio skill，用下面这段文案做一个 1 分钟以内的 60fps 科普视频，输出有声字幕版、无声无字幕版和 srt 字幕：

<粘贴你的文案>
```

## 环境依赖

- Node.js 18+ & `pnpm`（或 `npm`）
- Python 3.10+ & `pip install edge-tts`
- `ffmpeg` / `ffprobe`
- 本地 Chrome / Chromium 浏览器
