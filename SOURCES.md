# 来源与素材清单

## 事实出处（按页）

每页讲稿里的【出处】汇总在这里。演示里的数字都按公式计算，并用脚本验算过。

### 00 开场

- 第 1 页《封面》：宇宙微波背景温度约 2.725 K；稀释制冷机混合室基温约 10 mK（Bluefors 等厂商的产品指标）。
- 第 2 页《人能穿墙吗？》：方形势垒的数量级估算：T ~ exp(−2κa)，κ = √(2m·ΔV)/ħ，m = 60 kg，ΔV = 1 J，a = 0.1 m；可观测宇宙直径约 8.8×10²⁶ m。
- 第 3 页《这件怪事，怎么变成了技术？》：诺贝尔奖官网 2025 年新闻稿；获奖理由“发现电路中的宏观量子力学隧穿和能量量子化”。

### 01 300 K：隧穿在身边

- 第 5 页《U 盘和固态硬盘：把电子关进墙里》：NAND 闪存的写入和擦除靠电子隧穿氧化层：Cai 等，arXiv:1711.11427；擦写寿命数字见 TechTarget "P/E cycle" 词条和 Cai 等（SLC 约 10 万次，QLC 约 1000 次）；断电保存要求见 JEDEC JESD218（经 Seagate TP618 转载：消费级 30 °C 保存 1 年，企业级 40 °C 保存 3 个月）；3D NAND 多数厂商用电荷俘获层，Solidigm 仍用浮栅（The Memory Guy）。模型是示意：单元个数、电子个数和层厚比例都不是实物比例。
- 第 6 页《硬盘磁头：用穿墙的电流读数据》：隧道磁阻磁头：Computer History Museum《Magnetoresistive Heads》（2004 年 Seagate 首先商用，氧化钛势垒；2005 年初 TDK 用氧化铝；此后业界转向 Parkin、Yuasa 2004 年的氧化镁体系）；MRAM 与读头都用磁隧道结。模型是示意，借用了超导结的画法，层厚比例不是实物比例。
- 第 7 页《扫描隧道显微镜：一个个看见原子》：Binnig, Nobel Lecture 1986（针尖与样品间距几个埃）；0.1 nm 约十倍，按功函数 4.5～5 eV 估算为 8.8～9.9 倍；Guinness World Records "Smallest stop-motion film"（IBM，2013，242 帧，每帧 45 nm × 25 nm）；扫描隧道显微镜 1981 年发明，1986 年诺贝尔物理学奖。
- 第 8 页《芯片越做越小，隧穿成了麻烦》：英特尔 2002-08-13 新闻稿（90 nm 工艺，栅氧 1.2 nm，五个原子层）；Bohr 等，IEEE Spectrum 2007-10“The High-k Solution”（2001 年那一代到两年后约涨一百倍）；英特尔 2007 年 45 nm 高 k 金属栅新闻稿（栅极漏电降到十分之一以下）。趋势线按方形势垒估算：二氧化硅势垒约 3.1 eV，电子有效质量约 0.4 倍电子质量，κ ≈ 5.8 nm⁻¹，每薄 0.2 nm 约涨 10 倍。

### 02 4 K：超导电路已经在用

- 第 9 页《第二站 4 K》：铌的超导转变温度约 9.2 K，铌钛约 10 K，教材。
- 第 10 页《医院的核磁共振：超导磁体》：临床磁共振常用 1.5 T 和 3 T，磁体为 NbTi 超导线圈，工作在液氦温度（约 4.2 K）；传统机型液氦约 1000～1500 L，飞利浦 BlueSeal 只用 7 L；地磁场约 25～65 μT。模型是示意。
- 第 11 页《第一张黑洞照片背后的超导结》：Event Horizon Telescope Collaboration, 论文 II（ApJL 875, L2，arXiv:1906.11239）：2017 年观测，2019 年发布，8 个台站，230 GHz，接收机用 SIS 混频器靠光子辅助隧穿；论文 IV（ApJL 875, L4）：M87 成像用了 7 个台站、5 个地点。230 GHz 的量子极限 hν/k ≈ 11 K，ALMA Band 6 接收机约 60 K（Kerr 等 2014）。页面上的亮环是粒子示意。
- 第 12 页《一个光子就够了：量子通信的探测器》：探测效率实验室纪录：Reddy 等，Optica 7, 1649 (2020)，1550 nm 下 98%；Chang 等，APL Photonics 6, 036114 (2021)，99.5%。1002 km 光纤量子密钥分发：Liu 等，Phys. Rev. Lett. 130, 210801 (2023)，arXiv:2303.15795（上海微系统所的 NbN 探测器，片上效率 94%，系统效率约 60%，冷板 2.2 K）。“九章”用超导纳米线单光子探测器：Zhong 等，Science 370, 1460 (2020)。恢复时间几十纳秒是常见量级。模型是示意，不是实物比例。
- 第 13 页《测脑磁，定伏特》：Clarke 与 Braginski 编《The SQUID Handbook》；脑磁信号约 10 fT～1 pT（Hämäläinen 等, Rev. Mod. Phys. 65, 413 (1993)）；商用 MEG 约 300 个通道（MEGIN 306 通道）；NIST 可编程约瑟夫森电压基准资料（10 V 芯片约 30 万个结）；约瑟夫森常数 K_J = 2e/h。
- 第 14 页《小测：哪一个不靠隧穿》：综合本站内容。

### 03 0.1 K：整个电路穿墙了

- 第 16 页《2025 年诺贝尔物理学奖》：诺贝尔奖官网 2025 年新闻稿；中文译名据新华社 2025-10-07 报道；Devoret, Martinis, Clarke, Phys. Rev. Lett. 55, 1908 (1985)（逃逸速率）；Martinis, Devoret, Clarke, Phys. Rev. Lett. 55, 1543 (1985)（能级）；德沃雷：诺奖页面所属机构为 UCSB，同时任 Google Quantum AI chief scientist for quantum hardware；马蒂尼斯 2020 年离开谷歌，2022 年联合创办 Qolab（CTO），见 qolab.ai/team。搓衣板是示意图。

### 04 0.01 K：量子芯片

- 第 18 页《最低的两级台阶，就是 0 和 1》：量子力学和量子计算教材。
- 第 19 页《为什么要冷到 0.01 K》：两能级的玻尔兹曼分布，hf/k ≈ 0.240 K；数值用脚本验算过。残余激发：Jin 等, Phys. Rev. Lett. 114, 240501 (2015)。
- 第 20 页《纠错：越大越准》：Google Quantum AI，Nature 638, 920（2025），doi:10.1038/s41586-024-08449-y。
- 第 21 页《谁在造量子计算机》：Google Quantum AI，Willow（2024-12），105 比特，Nature 638, 920（2025）；Gao 等，祖冲之三号，105 比特，Phys. Rev. Lett. 134, 090601（2025）；中国电信、国盾量子，天衍-504（2024-12）；IBM Quantum，Condor，1121 比特（2023-12）。
- 第 22 页《量子计算机能算什么？》：Shor 算法：多项式时间分解整数（教材）；Grover 搜索平方加速（教材）；谷歌“量子回声”：Google 博文 The Quantum Echoes algorithm breakthrough（2025-10）与 Nature 论文 Observation of constructive interference at the edge of quantum ergodicity：Willow 65 比特算 OTOC，比超算上最好的经典算法快约 1.3 万倍；分子模拟只做了 15 和 28 个原子的原理验证，没有加速声明；经典分解用数域筛法（亚指数）；本源悟空、天衍云平台对外提供真机，页面只写名字。
- 第 23 页《十年内能破解网银用的加密吗？》：Gidney，arXiv:2505.15917（2025）；Pinnacle 架构，arXiv:2602.11457（2026，预印本）；NIST FIPS 203/204/205（2024，ML-KEM 基于模格问题）；NIST IR 8547（2026 年 10 月，最终版：2030 年后弃用、2035 年后禁用抗量子脆弱的公钥算法）；Chrome、Firefox、Safari 已默认启用混合抗量子密钥交换，证书签名仍是经典算法；NSA、英国 NCSC 不建议用 QKD 保护一般通信；QKD 光源是弱相干脉冲（Liu 等，PRL 130, 210801）；IBM Condor 1121 比特。

### 05 收束

- 第 24 页《同一个隧穿，三种身份》：综合全课。
- 第 25 页《出处与致谢》：见本页。

### 附录 答疑备用

- 第 26 页《附录一 墙与小球》：方形势垒的标准图景，教材。
- 第 27 页《附录二 隧穿滑块》：方形势垒的精确透射公式，见附录三；数值用脚本验算过。
- 第 28 页《附录三　方形势垒的透射概率》：量子力学教材的方形势垒透射系数；数值用脚本验算过。
- 第 29 页《附录四　搓衣板与逃逸速率》：Devoret, Martinis, Clarke, Phys. Rev. Lett. 55, 1908 (1985)；Martinis, Devoret, Clarke, Phys. Rev. Lett. 55, 1543 (1985)。
- 第 30 页《附录五　搓衣板演示》：倾斜搓衣板势能 U(δ) = −E_J(cos δ + δ·I/I_c)，公式见附录四。
- 第 31 页《附录六　为什么非要约瑟夫森结》：Koch 等，Phys. Rev. A 76, 042319 (2007)：transmon 的频率和非谐性。

## 字体（都随课件内嵌，开源可商用）

- 思源宋体 Noto Serif SC（标题）：Google 与 Adobe，SIL Open Font License 1.1。内嵌的是全文用字的 Black 字重子集。
- 思源黑体 Noto Sans SC（正文）：Google 与 Adobe，SIL Open Font License 1.1。内嵌的是 GB2312 常用字加全文用字的子集。
- JetBrains Mono（读数和公式）：JetBrains，SIL Open Font License 1.1，经 @fontsource/jetbrains-mono 获取。

## 程序库

- three.js r170（3D 和粒子）：MIT 许可，https://threejs.org
- GSAP 3（动画时间线）：Webflow（原 GreenSock），GSAP Standard License，2025 年 4 月起对所有用户免费，https://gsap.com/community/standard-license/
- esbuild（打包）和 Playwright（截图质检）：只在构建时使用，不进入课件。

## 图片和视频

全部画面由代码实时生成（three.js 三维模型、粒子、SVG、Canvas），没有使用外部图片、视频、三维模型或生成式图像。趋势图和表面码画面是示意图，不是原始数据。
