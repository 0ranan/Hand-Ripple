# 手势水波纹 / Hand Ripple

实时摄像头画面 + 手势追踪 + WebGL 水波纹折射效果。手指划过画面，留下逼真的水波涟漪。

## 功能特性

- 实时摄像头画面显示（镜像自拍模式）
- MediaPipe Hands 手势追踪（5 指尖 + 支持双手）
- GPU 水波纹模拟（Ping-Pong FBO + 波动方程 Shader）
- 实时折射效果 + 高光反射 + 暗角增强
- 可调参数面板（折射强度 / 阻尼系数 / 波纹半径 / 扰动强度）

## 技术栈

| 模块 | 技术 |
|------|------|
| 构建工具 | Vite |
| 3D 渲染 | Three.js |
| 手势追踪 | MediaPipe Hands（CDN） |
| 语言 | TypeScript |
| Shader | GLSL |

## 快速开始

```bash
# 克隆项目
git clone <repo-url>
cd loot2

# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

浏览器打开 `http://localhost:3000`，允许摄像头权限后即可体验。

## 项目结构

```
loot2/
├── index.html                    # 入口页面 + 控件 UI + CDN 脚本
├── package.json
├── tsconfig.json
├── vite.config.ts
└── src/
    ├── main.ts                   # 入口：初始化 App + 绑定控件
    ├── app.ts                    # 主控：串联摄像头 / 追踪 / 涟漪 / 渲染
    ├── camera.ts                 # getUserMedia → VideoTexture
    ├── handTracker.ts            # MediaPipe Hands 21 关键点追踪
    ├── rippleSimulator.ts        # Ping-Pong FBO 涟漪模拟
    ├── mainRenderer.ts           # 全屏四边形折射渲染
    ├── mediapipe.d.ts            # 全局 MediaPipe 类型声明
    ├── types.ts                  # 共享类型
    └── shaders/
        ├── rippleSim.ts          # 波动方程传播 Shader
        ├── rippleDrop.ts         # 手指位置扰动注入 Shader
        └── mainShader.ts         # 折射合成 + 高光 + 暗角 Shader
```

## 核心原理

### 数据流

```
摄像头 → VideoTexture
                ↓
MediaPipe Hands → 手指关键点坐标 → 注入涟漪扰动
                                    ↓
涟漪模拟 (Ping-Pong FBO) ← 波动方程逐帧传播
                                    ↓
最终渲染: 摄像头纹理 + 涟漪法线 → UV 偏移 → 折射效果
```

### 涟漪模拟

使用两个 `WebGLRenderTarget`（Ping-Pong Buffer），每帧交替读写：

1. **扰动注入**：手指位置映射到涟漪 Buffer 像素坐标，写入高度值
2. **波动传播**：基于二维波动方程离散化

```
h(t+1) = (h_left + h_right + h_top + h_bottom) / 2 - h(t-1)
h(t+1) *= damping
```

纹理 R/G 通道分别存储当前帧和前一帧高度，单次采样即可完成传播计算。

### 折射渲染

从涟漪 Buffer 采样四邻域高度差计算法线方向，以此偏移摄像头纹理的 UV 坐标，模拟光线折射：

```glsl
offset = vec2(hR - hL, hT - hB) * refractionStrength;
color = texture2D(tVideo, videoUV + offset);
```

叠加镜面高光和暗角增强真实感。

## 参数调节

| 参数 | 范围 | 默认值 | 说明 |
|------|------|--------|------|
| 折射强度 | 0 ~ 100 | 50 | 水波折射偏移幅度 |
| 阻尼系数 | 0.90 ~ 1.00 | 0.97 | 波纹衰减速度，越接近 1 衰减越慢 |
| 波纹半径 | 1 ~ 20 | 6 | 手指产生的涟漪扩散范围 |
| 扰动强度 | 0.01 ~ 1.00 | 0.40 | 手指划动时注入的能量大小 |

## 依赖说明

**npm 依赖**

| 包名 | 用途 |
|------|------|
| three | WebGL 渲染框架 |
| @types/three | Three.js 类型定义 |
| vite | 开发构建工具 |
| typescript | 类型检查 |

**CDN 依赖**

| 包名 | 用途 |
|------|------|
| @mediapipe/hands | 手部关键点追踪模型 |
| @mediapipe/camera_utils | 摄像头帧循环工具 |

MediaPipe 包使用 IIFE 格式，不兼容 ESM 导入，因此通过 CDN `<script>` 标签加载，代码中通过全局变量引用。

## 构建

```bash
# 类型检查
npx tsc --noEmit

# 生产构建
npm run build

# 预览构建产物
npm run preview
```

## 许可证

MIT
