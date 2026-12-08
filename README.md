# kivvng-3d-web-skills

**Art-Direction-First Agent Skills for Building Stylized, Interactive 3D Websites with AI (Claude Code / Codex / Cursor).**

一套把「视觉导演工作流」与「高趣味交互配方」抽象为可复用 **Agent Skills** 的开源技能包，源自 [kivvng.netlify.app](https://kivvng.netlify.app/) 的完整实战沉淀。

---

## 核心理念 / Philosophy

用 AI 做风格化 3D 网站时，在对话框里反复说“再高级一点、再有张力一点”几乎是徒劳的。
这套 Skill Pack 的核心思路是：**把抽象的审美判断拆解为程序化结构、动态自由度清单（DOF Manifest）和可实时调节的 `/?debug` 视觉导演面板**——AI 负责构建可调系统，人负责观察、否定、拉滑块拍板。

---

## 包含的 5 个标准 Skill / Included Skills

| Skill 名称 | 定位 | 核心能力 |
| :--- | :--- | :--- |
| **`3d-art-direction-workflow`** | 主控流程 Skill | 参考图视觉规则提取 → Three.js 程序化建模 → **泛化运动学自由度分析（不死套单一模型结构）** → 双层 `/?debug` 调参面板 + 一键导出 JSON 固化参数 → 移动端降级与加载超时兜底 |
| **`fx-marker-outline-fisheye`** | 风格化后处理 Skill | Spider-Verse 风格逐帧抖动断笔马克笔描边（三渲二）+ 角点归一化克制桶形鱼眼与边缘色散 |
| **`ui-text-scramble`** | 文本微交互 Skill | 电子信号乱码解码动效（零依赖，支持 `prefers-reduced-motion`） |
| **`motion-spatial-parallax`** | 空间与物理手感 Skill | 背景 / 3D 场景 / 主体 / 前景 UI 四层阻尼视差 + 固定步长欠阻尼弹簧物理 |
| **`fx-glitch-dissolve-audio`** | 转场与音频 Skill | 双视频纹理横向切片撕裂溶解 Shader + Web Audio API 页面状态驱动水下低通滤波与空间混响 |

---

## 快速安装 / Quick Install

支持所有兼容 Agent Skills 规范的工具（**Claude Code / Codex / Cursor**）：

```bash
# 方式 1：使用 skills CLI 安装整个技能包
npx skills add kivvng726/kivvng-3d-web-skills

# 方式 2：手动复制到本地 Agent skills 目录
# Claude Code:
cp -r skills/* ~/.claude/skills/

# Codex:
cp -r skills/* ~/.codex/skills/
```

---

## 使用示例 / Example Prompts

- **从零做一个风格化 3D 交互网站（任意物体自动泛化自由度）**：
  > 使用 `3d-art-direction-workflow`，参考我发给你的这几张图，我想做一个以「复古单车 / 魔方 / 机械表」为核心主体的个人网站。先做视觉规则拆解和运动自由度分析，再搭建程序化模型与 `/?debug` 实时调参面板。
- **单独给现有网页加上某一个交互细节**：
  > 使用 `fx-marker-outline-fisheye`，给当前 Three.js 场景的 hover 物体加上 Spider-Verse 风格的双层抖动马克笔描边和克制鱼眼畸变。
  > 使用 `fx-glitch-dissolve-audio`，给我的作品页视频切换加上横向切片撕裂 Shader，并在打开 ABOUT 页时给背景音乐加上水下低通混响。

---

## License

MIT — Free to reuse, remix, and build cooler things.

## Workflow Overview

![Kivvng 3D Web Skills workflow overview](docs/workflow-overview-v2.png)
