# AI 失效博物馆 · 新展品扩展与开源贡献指南（Exhibit Authoring Guide）

> 借鉴 `s010s/prehistoric-animal-museum` 与 `magcius/noclip.website` 的数据驱动注册表架构：新增第 09 件展品（例如「AI Agent 越权操作」或「深度伪造视频鉴真」）无需修改主路由框架。

## 一、新增一件展品的 4 个标准步骤

1. **注册展品元数据**：在 `src/data/museumData.ts` 的 `EXHIBITS` 中新增一条展品配置（生活化标题、一句话痛点、真实事故、互动任务、带走的防骗检验法、3D 标本几何形态）。
2. **补充溯源卷宗（必填）**：在 `src/data/provenance.ts` 中为该展品添加结构化 `ProvenanceRecord`：
   - `primaryPaper`：原始论文标题、作者、发表年份与 `arXiv / DOI` 标识；
   - `realWorldIncident`：真实世界翻车事故出处；
   - `engineBasis`：浏览器内本地白箱计算原理（**严禁引入需外部 API Key 的黑箱依赖**）；
   - `hotspots`：供 Smithsonian 风格 3D 检视台展示的 3 个标本解剖热点标注。
3. **编写交互组件**：在 `src/exhibits/` 下新建 `ExhibitM9Xxx.tsx`，接收 `onComplete: () => void` 回调（在观众完成关键验证动作时触发自动盖章）。
4. **挂载注册表**：在 `src/App.tsx` 的 `renderExhibitBody` 中增加 1 行 case 映射，运行 `npm run build` 验证零类型错误。

## 二、质量与无障碍铁律

- **音频不自动播放**：所有声效必须经由用户显式点击/交互后通过 `museumAudio` 触发，禁止页面加载即发声。
- **尊重减弱动态偏好**：3D 动画与粒子特效自动检测 `prefers-reduced-motion: reduce`。
- **100% 离线确定性**：所有随机演示必须使用 `mulberry32` 固定种子，确保评委与研究者在任意离线环境下复现完全一致的实验结果。
- **AI 协作透明政策**：本仓库欢迎人机协作贡献，但所有核心算法公式、溯源文献编号与事故日期必须经过人工核验，禁止未经核查的 AI 生成引用入库。
