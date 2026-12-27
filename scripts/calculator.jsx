
        const { useState, useMemo, useEffect, useRef } = React;

        const Icon = ({ path, color="currentColor", className="w-5 h-5" }) => (
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} dangerouslySetInnerHTML={{__html: path}} />
        );
        
        const paths = {
            database: '<ellipse cx="12" cy="5" rx="9" ry="3"></ellipse><path d="M3 5V19A9 3 0 0 0 21 19V5"></path><path d="M3 12A9 3 0 0 0 21 12"></path>',
            settings: '<circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1Z"></path>',
            map: '<polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"></polygon><line x1="9" y1="3" x2="9" y2="18"></line><line x1="15" y1="6" x2="15" y2="21"></line>',
            wind: '<path d="M12.8 19.6A2 2 0 1 0 14 16H2"/><path d="M17.5 8a2.5 2.5 0 1 0 2-4H2"/><path d="M9.8 4.4A2 2 0 1 1 11 8H2"/>',
            scale: '<path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/>',
            activity: '<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline>',
            cpu: '<rect x="4" y="4" width="16" height="16" rx="2" ry="2"></rect><rect x="9" y="9" width="6" height="6"></rect><line x1="9" y1="1" x2="9" y2="4"></line><line x1="15" y1="1" x2="15" y2="4"></line><line x1="9" y1="20" x2="9" y2="23"></line><line x1="15" y1="20" x2="15" y2="23"></line><line x1="20" y1="9" x2="23" y2="9"></line><line x1="20" y1="14" x2="23" y2="14"></line><line x1="1" y1="9" x2="4" y2="9"></line><line x1="1" y1="14" x2="4" y2="14"></line>',
            book: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path>',
            sigma: '<path d="M18 7V4H6l6 8-6 8h12v-3"></path>',
            bookmark: '<path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>',
            balloon: '<path d="M16.24 7.76a6 6 0 0 0-8.48 0L5 10.5V14h3.5l2.74 2.74a6 6 0 0 0 8.48 0 6 6 0 0 0 0-8.48Z"></path><line x1="8.5" y1="14" x2="5" y2="17.5"></line><line x1="14" y1="8.5" x2="17.5" y2="5"></line>',
            globe: '<circle cx="12" cy="12" r="10"></circle><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path><path d="M2 12h20"></path>',
            flask: '<path d="M9 3H15M10 3V14L3 21H21L14 14V3"></path>',
            shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>',
            alertTri: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line>',
            alertCirc: '<circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line>',
            checkCirc: '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline>',
            clipboard: '<rect width="8" height="4" x="8" y="2" rx="1" ry="1"></rect><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path>',
            clock: '<circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline>',
            crosshair: '<circle cx="12" cy="12" r="10"></circle><line x1="22" y1="12" x2="18" y2="12"></line><line x1="6" y1="12" x2="2" y2="12"></line><line x1="12" y1="6" x2="12" y2="2"></line><line x1="12" y1="22" x2="12" y2="18"></line>',
            play: '<polygon points="5 3 19 12 5 21 5 3"></polygon>',
            pause: '<rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect>',
            droplet: '<path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"></path>'
        };

        const dict = {
            zh: {
                title: "探空气球升空计算器",
                balloonSeries: "气球序列",
                model: "模型",
                variables: "参数调节器",
                balloonTypeSelection: "标称型号选择",
                gasTypeSelection: "充气气体选择",
                gasHydrogen: "氢气 (H₂)",
                gasHelium: "氦气 (He)",
                gasPurity: "气体纯度 (%)",
                presetElectroH2: "电解制氢 (99.9%)",
                presetIndH2: "工业制氢 (98.0%)",
                presetCommHe: "工业氦气 (99.0%)",
                presetHighHe: "高纯氦气 (99.99%)",
                actualBalloonWeight: "实际称重补偿 (g)",
                allowableError: "允许误差",
                elevation: "测站海拔 (m)",
                surfaceTemp: "地表气温 (°C)",
                payload: "探空装置重 (含绳) (g)",
                velocity: "目标升速 (m/min)",
                constantsTable: "底层物理与气球常数表",
                gravity: "重力加速度 (g)",
                rAir: "空气气体常数 (R_air)",
                rGas: "充气气体常数 (R_gas)",
                dragCoef: "标称阻力系数 (K)",
                maxVol: "标称极限体积 (V_max)",
                stationCommand: "测站配重指令台",
                exportLog: "生成业务台账",
                exportSuccess: "✅ 台账已复制到剪贴板",
                normMapping: "遵循探空业务规范",
                totalWeight: "指令施放总配重",
                nozzleAndWeights: "充气嘴重 + 砝码重",
                netLift: "要求气动净举力",
                netLiftEq: "F = 测站配重 - 探空仪",
                estBurstAlt: "推演极限爆破高度",
                burstPressure: "爆破环境气压",
                groundVol: "地面充气体积",
                grossLift: "气动总举力 (A)",
                totalMass: "系统总质量",
                loadFactor: "载荷比系数 (W/A)",
                calcEqs: "计算方程",
                isaEqTitle: "国际标准大气模型 (ISA) 暨 理想气体状态方程",
                tropo: "对流层 (0~11km)",
                strato: "平流层 (11~20km)",
                densityInv: "流体密度反演",
                varPress: "变温层气压",
                isoPress: "等温层气压",
                isaDesc: "按标准大气分层估算气温和气压，再用理想气体方程计算空气密度。",
                dinesTitle: "达因空气动力学经验公式",
                dinesDesc: "世界气象组织(WMO)公认常规探空业务基准。通过目标平均升速 (v) 和特定球型的阻力常数 (K)，反向积分推演气球所需的气动总举力 (A)。无需引入学术界复杂的阻力系数迭代，保障业务稳定。",
                stationEqTitle: "测站配重业务映射公式",
                stationEqDesc: "配重估算值为净举力与载荷质量之和，单位为克。",
                gasEqTitle: "混合气体状态与比举力方程",
                gasEqDesc: "用气体纯度修正空气与充入气体的密度差。",
                burstEqTitle: "张力模型与爆破解析方程",
                burstEqDesc: "按标称最大体积反推标准大气下的爆破高度。压差曲线仅作示意，不参与高度计算。",
                refTitle: "参考文献",
                riskPanelTitle: "探空任务综合风险评估",
                riskToggle: "风险评估（仅供参考）",
                riskHigh: "高危",
                riskMedium: "警告",
                riskInfo: "提示",
                riskSuccess: "评估通过",
                r_expLow: "地面充气体积过大，气球膨胀余量被严重压缩（膨胀比 < 35倍）。在穿越对流层顶急流区时，极易发生结构性早爆，建议减轻载荷或降低升速。",
                r_expMarginal: "充气体积偏大，存在边缘性早爆风险。可适当降低目标升速以减少地面充气量，换取更充裕的高空膨胀极限。",
                r_cold: "极寒地表温度（< -15°C）叠加高充气体积，乳胶球皮处于高张力且弹性模量衰退状态。地面操作极易引发微观撕裂，空中解体风险剧增。",
                r_velHigh: "目标升速超过常规阈值（> 450m/min）。过快的上升会导致强烈的流体涡街脱落，加剧钟摆震荡，可能引起GPS失锁及球皮气动疲劳早爆。",
                r_velLow: "目标升速偏低（< 280m/min）。在穿越降水云系或过冷水滴区时，极易出现积冰导致气球平漂甚至下沉，严重延长探测周期。",
                r_heavy: "当前为重载荷配置。请务必加长探空仪放球绳（建议15-30米）以规避尾流干扰，并规范放球操作以防脱手瞬间扯裂球颈。",
                r_h2Purity: "氢气纯度低于 98% 工业安全底线。制空举力明显下降的同时，放球场静电爆燃风险指数上升，请校验气源或电解水设备状态。",
                r_hePurity: "氦气纯度欠佳。将导致比举力衰减并显著增加充气成本，请确认气瓶纯度规格。",
                r_noRisk: "当前参数未触发这些提示。模型无法判断实际放飞条件。",
                visualTitle: "基于ISA的任务动态仿真参考",
                simFlightTime: "飞行仿真时间轴 (T+)",
                playSim: "播放推演",
                pauseSim: "暂停推演",
                telemetryTitle: "实时遥测与气压差分析",
                tAlt: "当前海拔",
                tPext: "外部环境气压 (P_ext)",
                tPint: "球内推演气压 (P_int)",
                tPdiff: "球皮内外压差 (ΔP)",
                tVol: "当前膨胀体积",
                tTemp: "环境空气温度",
                tExpRate: "当前膨胀率",
                tRh: "参考相对湿度",
                chartTitle: "代表性探空数据参考曲线",
                chartIsaNote: "* 基于 ISA 1976 标准大气模型参考",
                chartTempLine: "标准温度层结曲线",
                chartTropopause: "参考对流层顶",
                chartStrato: "平流层底层",
                timelineTitle: "飞行节点时间轴预测",
                tLaunch: "地面放飞",
                tTropo: "预计穿越对流层顶",
                tBurst: "极限体积爆破",
                tipsTitle: "探空科普与操作指南",
                tip1Title: "1. 长索效应与卡门涡街 (Karman Vortex)",
                tip1Desc: "当探空仪重量 > 1000g 时，建议将吊绳加长至 30 米以上。较短的吊绳会使探空仪深陷气球尾部产生的卡门涡街湍流区中，导致剧烈的钟摆震荡，进而引发探空仪天线多普勒频移，造成 GPS 严重失锁与丢数。",
                tip2Title: "2. 极寒环境下的乳胶结晶与预热",
                tip2Desc: "乳胶在极寒环境下（-15°C 以下）会发生玻璃态相变与微观结晶，导致弹性模量断崖式下降。冬季或高寒地区施放前，气球必须连同外包装在 15-20°C 的室内恒温预热 24 小时以上。严禁冰冻状态下强行充气。",
                tip3Title: "3. 发射场静电防护与氢气爆燃",
                tip3Desc: "充氢操作必须严格接地，消除人体与充气设备静电。放球瞬间严禁拖拽球皮摩擦地面，化纤衣物积聚的静电火花是导致发射场氢气爆燃的首要元凶。雷雨天气下易诱发球皮尖端放电，必须暂停施放。",
                tip4Title: "4. 净举力与升速的非线性衰减",
                tip4Desc: "在达因公式体系下，升速与净举力呈平方根关系。这意味着在重载情况下，想要提高 10% 的升速，可能需要增加 30% 的充气量，这将极大地蚕食气球的高空膨胀余量。“牺牲升速换取高度”是重载探测的核心策略。",
                tip5Title: "5. 乳胶张力与非线性压差 (ΔP)",
                tip5Desc: "气球在充气初期，由于需要克服乳胶的初始屈服应力，球内压强会迅速高于外界（ΔP 约 5-15hPa）。随着气球膨胀，球皮变薄，压差会有所回落；但在接近爆破的极限体积时，橡胶的“应变硬化”会导致压差再次飙升直至破裂。",
                tip6Title: "6. 降水积冰与异常平漂处理",
                tip6Desc: "在穿越浓厚的降水云系（尤其是过冷水滴丰富的锋面云带）时，探空气球表面极易迅速附着一层明冰。这不仅会骤然增加系统死重导致升速跌落甚至平漂，还会加剧气动阻力。遇到此类天气应适当增加初始净举力。",
                tip7Title: "7. 钟摆效应与雷达仰角丢数",
                tip7Desc: "在对流层中上层（7-10km）遭遇大风区时，若气球升速过快且载荷较重，会产生不规则的剧烈钟摆跳跃。这会导致地面雷达（特别是 L 波段体制雷达）在跟踪低仰角目标时发生脱靶。",
                tip8Title: "8. 双球探空与重载策略",
                tip8Desc: "当挂载极重的平流层科学仪器时，单球即便充至极限也难以保证起飞安全。业务中常采用“主副双球体制”：副球提供额外的起飞举力，在预定高度通过切割器主动爆破脱离，主球继续携带仪器慢速爬升。",
                tip9Title: "9. 施放场地的近地层湍流",
                tip9Desc: "气象站周围的高大建筑物或树林会破坏近地层风场的层流结构，形成危险的机械湍流或背风涡旋。在强风天施放时，必须结合现场测风仪数据选择处于上风向的开阔放飞位，以防气球被拍击地面。",
                tip10Title: "10. 太阳辐射与白昼热膨胀",
                tip10Desc: "白昼的探空气球在平流层会吸收大量太阳短波辐射，导致球内气体温度显著高于外部环境温度（可高出 10-20°C）。这种热力膨胀会使气球“提前”达到物理极限体积，因此白天的实际爆破高度通常略低于夜间。",
                tip11Title: "11. 对流层水汽与湿度反演",
                tip11Desc: "近地层湿度通常在 60-80% 之间，随着高度上升，水汽含量呈指数级递减。到了 11km 以上的平流层，空气极其干燥（RH 接近 0%）。水汽的存在会使得湿空气密度略小于干空气，本系统的流体反演已隐性包含了这些大尺度特征。",
                tip12Title: "12. 上升气流与脱靶规避",
                tip12Desc: "在强对流天气高发期，气球一旦被卷入积雨云内部的强上升气流中，其实际升速可能瞬间飙升至 1000m/min 以上。这种超常规的加速度会令 GPS 多普勒测速模块溢出，探测数据出现严重跳变。"
            },
            en: {
                title: "Sounding balloon calculator",
                balloonSeries: "Balloon Series",
                model: "Model",
                variables: "Parameter Controller",
                balloonTypeSelection: "Nominal Model Selection",
                gasTypeSelection: "Lifting Gas Selection",
                gasHydrogen: "Hydrogen (H₂)",
                gasHelium: "Helium (He)",
                gasPurity: "Gas Purity (%)",
                presetElectroH2: "Electrolytic H₂ (99.9%)",
                presetIndH2: "Industrial H₂ (98.0%)",
                presetCommHe: "Commercial He (99.0%)",
                presetHighHe: "High-Purity He (99.99%)",
                actualBalloonWeight: "Actual Balloon Weight Compensation (g)",
                allowableError: "Tolerance",
                elevation: "Station Elevation (m)",
                surfaceTemp: "Surface Temp (°C)",
                payload: "Payload Weight (incl. tether) (g)",
                velocity: "Target Ascent Rate (m/min)",
                constantsTable: "Physical Constants Table",
                gravity: "Gravitational Accel (g)",
                rAir: "Specific Gas Const, Air (R_air)",
                rGas: "Specific Gas Const, Lift Gas (R_gas)",
                dragCoef: "Nominal Drag Coef (K)",
                maxVol: "Nominal Burst Vol (V_max)",
                stationCommand: "Station Counterweight Command",
                exportLog: "Export Launch Log",
                exportSuccess: "✅ Log copied to clipboard",
                normMapping: "Adheres to Sounding Operations Specs",
                totalWeight: "Commanded Counterweight",
                nozzleAndWeights: "Nozzle + Weights",
                netLift: "Required Net Lift",
                netLiftEq: "F = Counterweight - Payload",
                estBurstAlt: "Estimated Burst Altitude",
                burstPressure: "Burst Ambient Pressure",
                groundVol: "Ground Fill Volume",
                grossLift: "Gross Aerodynamic Lift (A)",
                totalMass: "Total System Mass",
                loadFactor: "Load Factor (W/A)",
                calcEqs: "Calculation Equations",
                isaEqTitle: "International Standard Atmosphere (ISA) & Ideal Gas Law",
                tropo: "Troposphere (0~11km)",
                strato: "Stratosphere (11~20km)",
                densityInv: "Fluid Density Inversion",
                varPress: "Gradient Layer Pressure",
                isoPress: "Isothermal Layer Pressure",
                isaDesc: "Temperature and pressure follow a layered standard atmosphere. Density follows the ideal gas law.",
                dinesTitle: "Dines Aerodynamic Empirical Formula",
                dinesDesc: "The recognized benchmark for routine sounding operations by WMO. The aerodynamic gross lift (A) required by the balloon is deduced through reverse integration via target average ascent rate (v) and specific balloon drag constant (K).",
                stationEqTitle: "Station Counterweight Mapping Formula",
                stationEqDesc: "The estimated counterweight is the sum of free lift in gram equivalents and payload mass.",
                gasEqTitle: "Mixed Gas State & Specific Lift Formula",
                gasEqDesc: "The density difference between air and the lifting gas is scaled by gas purity.",
                burstEqTitle: "Tension Model & Burst Analytical Equation",
                burstEqDesc: "Burst altitude is estimated from nominal maximum volume and standard air density. The pressure difference is illustrative and excluded from this estimate.",
                refTitle: "References",
                riskPanelTitle: "AI Sounding Task Risk Assessment",
                riskToggle: "Risk Assessment Engine",
                riskHigh: "HIGH RISK",
                riskMedium: "WARNING",
                riskInfo: "NOTICE",
                riskSuccess: "OPTIMAL",
                r_expLow: "Ground fill volume is excessive, compressing the expansion margin. High risk of premature burst in the tropopause jet stream. Reduce payload or ascent rate.",
                r_expMarginal: "Fill volume is marginally high. Consider slightly reducing target ascent rate to decrease ground fill volume.",
                r_cold: "Extreme cold surface temperature (< -15°C) combined with high fill volume puts latex skin in high-tension. Micro-tears during launch are highly likely.",
                r_velHigh: "Ascent rate exceeds routine thresholds (> 450m/min). Excessive speed intensifies Karman vortex shedding, risking GPS unlock and fatigue.",
                r_velLow: "Ascent rate is low (< 280m/min). When passing through precipitation, ice accretion may cause the balloon to float or descend.",
                r_heavy: "Heavy payload detected. Ensure the sounding line is lengthened (15-30m) to avoid wake interference.",
                r_h2Purity: "Hydrogen purity is below 98%. Specific lift drops while static deflagration risk increases. Verify gas source.",
                r_hePurity: "Helium purity is sub-optimal. This degrades specific lift and increases costs. Check cylinder specifications.",
                r_noRisk: "No thresholds were triggered. This model cannot assess actual launch conditions.",
                visualTitle: "Interactive Mission Simulation & Telemetry",
                simFlightTime: "Flight Simulation Time (T+)",
                playSim: "Play",
                pauseSim: "Pause",
                telemetryTitle: "Live Telemetry & Pressure Delta",
                tAlt: "Current Altitude",
                tPext: "Ambient Pressure (P_ext)",
                tPint: "Internal Press (P_int)",
                tPdiff: "Skin Pressure Delta (ΔP)",
                tVol: "Current Exp. Volume",
                tTemp: "Ambient Temperature",
                tExpRate: "Expansion Rate",
                tRh: "Ref. Relative Humidity",
                chartTitle: "Representative Sounding Curve",
                chartIsaNote: "* Based on ISA 1976 Reference",
                chartTempLine: "Standard Temp Profile",
                chartTropopause: "Ref. Tropopause",
                chartStrato: "Lower Stratosphere",
                timelineTitle: "Flight Nodes Timeline Estimation",
                tLaunch: "Surface Launch",
                tTropo: "Est. Tropopause Crossing",
                tBurst: "Ultimate Volume Burst",
                tipsTitle: "Operational Science & Guidelines (Expert Base)",
                tip1Title: "1. Long Tether Effect & Karman Vortex",
                tip1Desc: "For payloads >1000g, extend the tether to >30m. Short tethers trap the radiosonde in the balloon's wake (Karman Vortex Street), causing severe pendulum oscillation and inducing Doppler shifts that lead to severe GPS unlock.",
                tip2Title: "2. Latex Crystallization & Preheating",
                tip2Desc: "Latex undergoes a glass transition and micro-crystallization in extreme cold (<-15°C), plummeting its elastic modulus. Before winter launches, balloons MUST be preheated at 15-20°C indoors for 24+ hours. Inflating frozen latex causes crystalline tearing shortly after launch.",
                tip3Title: "3. Static Discharge & Deflagration Prevention",
                tip3Desc: "Hydrogen filling requires strict grounding. Dragging the balloon on the ground is strictly prohibited. Static sparks from synthetic clothing are the leading cause of launch pad deflagrations. Operations must pause during thunderstorms due to point discharge risks on wet skins.",
                tip4Title: "4. Non-linear Attenuation of Net Lift",
                tip4Desc: "Under Dines' formula, ascent rate relates to the square root of net lift. Increasing ascent rate by 10% for heavy payloads may require a 30% increase in fill volume, drastically eating into the high-altitude expansion margin. Trading speed for altitude is key for heavy payloads.",
                tip5Title: "5. Latex Tension & Non-linear ΔP",
                tip5Desc: "Initially, the internal pressure quickly exceeds the ambient (ΔP approx 5-15hPa) to overcome latex yield stress. As the balloon expands and thins, ΔP drops slightly, but spikes rapidly due to 'strain hardening' right before burst.",
                tip6Title: "6. Impact of Precipitation Icing",
                tip6Desc: "Traversing thick precipitation clouds (especially supercooled frontal zones) causes rapid clear ice accretion on the balloon. This sudden dead weight drops the ascent rate and asymmetric icing increases aerodynamic drag. Marginally higher initial net lift is advised in such conditions.",
                tip7Title: "7. Pendulum Effect & Radar Data Loss",
                tip7Desc: "When encountering high-wind zones in the mid-to-upper troposphere (7-10km), excessive ascent rate and heavy payloads cause irregular, violent pendulum leaps. This causes ground radars (especially L-band) to lose tracking at low elevation angles. Proper net lift control maintains stable attitude.",
                tip8Title: "8. Dual-Balloon & Heavy Payload Strategies",
                tip8Desc: "When carrying extremely heavy stratospheric instruments, a single balloon is unsafe even at maximum inflation. 'Main-Auxiliary Dual Balloon' configurations are used: the auxiliary balloon provides extra launch lift and is actively released via cutters at a predetermined altitude.",
                tip9Title: "9. Surface Turbulence at Launch Sites",
                tip9Desc: "Tall buildings or forests around meteorological stations disrupt the laminar structure of the surface wind field, forming dangerous mechanical turbulence or lee vortices. Proper upwind launch positions based on anemometer data are essential to prevent balloons from striking the ground immediately after release.",
                tip10Title: "10. Solar Radiation & Diurnal Expansion",
                tip10Desc: "Compared to nocturnal soundings, balloons launched during the day absorb significant shortwave solar radiation in the stratosphere, causing internal gas temperatures to exceed ambient by 10-20°C. This thermal expansion causes premature bursts, making daytime altitudes slightly lower than night flights.",
                tip11Title: "11. Tropospheric Moisture & Humidity Inversion",
                tip11Desc: "Surface humidity is typically 60-80%, decaying exponentially with altitude. The stratosphere above 11km is extremely dry (RH near 0%). Moisture makes humid air slightly less dense than dry air; this fluid inversion is implicitly handled in large-scale system assumptions.",
                tip12Title: "12. Updrafts & Target Loss Evasion",
                tip12Desc: "During severe convective weather, balloons caught in strong updrafts within cumulonimbus clouds can experience ascent rates exceeding 1000m/min. This extreme acceleration overflows the GPS Doppler velocity module, causing severe data jumps."
            }
        };

        const BALLOON_DATABASE = {
            200: { k: 120, vMax: 8, label: "200g", payloadMax: 500 },
            300: { k: 125, vMax: 15, label: "300g", payloadMax: 800 },
            500: { k: 130, vMax: 45, label: "500g", payloadMax: 1200 },
            750: { k: 142, vMax: 125, label: "750g", payloadMax: 2000 },
            1000: { k: 145, vMax: 220, label: "1000g", payloadMax: 2500 },
            1200: { k: 146, vMax: 300, label: "1200g", payloadMax: 3000 },
            1600: { k: 148, vMax: 500, label: "1600g", payloadMax: 4000 }
        };

        const ExactSlider = ({ icon, label, min, max, step, value, onChange, unit, subLabel }) => {
            const [localVal, setLocalVal] = useState(value);
            useEffect(() => { setLocalVal(value); }, [value]);

            const handleBlur = () => {
                let num = String(localVal).trim()==='' ? value : Number(localVal);
                num=Number((min+Math.round((num-min)/step)*step).toFixed(4));
                if (isNaN(num) || num < min) num = min;
                if (num > max) num = max;
                setLocalVal(num);
                onChange(num);
            };

            return (
                <div className="space-y-3">
                    <div className="flex justify-between items-center text-sm text-white">
                        <span className="flex items-center gap-2 font-medium">{icon} {label}</span>
                        <div className="flex items-center gap-1">
                            <input 
                                type="number" aria-label={label} min={min} max={max} step={step} 
                                value={localVal} 
                                onChange={(e) => setLocalVal(e.target.value)}
                                onBlur={handleBlur}
                                onKeyDown={(e) => e.key === 'Enter' && handleBlur()}
                                className="w-20 bg-slate-950 border border-blue-900/60 rounded px-2 py-0.5 text-blue-400 font-bold text-right outline-none focus:border-blue-500 transition-colors"
                            />
                            {unit && <span className="text-slate-400 text-xs w-6">{unit}</span>}
                        </div>
                    </div>
                    <input type="range" aria-label={label} min={min} max={max} step={step} value={value} onChange={(e) => { setLocalVal(e.target.value); onChange(Number(e.target.value)); }} className="w-full h-1 bg-slate-800 accent-blue-500" />
                    {subLabel && <div className="flex justify-between text-[10px] text-slate-400 font-mono mt-1 px-1">{subLabel}</div>}
                </div>
            );
        };

        // 【新增手术点 1】独立包裹变量：将12条专家库文案完全抽离为一个纯渲染包裹变量
        const ExpertGuidePanel = ({ t, className = "" }) => (
            <div className={`bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl ${className}`}>
                <div className="flex items-center gap-2 mb-5">
                    <Icon path={paths.book} className="w-4 h-4 text-white" />
                    <h3 className="text-xs font-bold text-white uppercase tracking-normal">{t.tipsTitle}</h3>
                </div>
                <div className="space-y-6 text-xs">
                    <div className="border-l-2 border-blue-500 pl-3">
                        <h4 className="text-blue-400 font-bold mb-1.5">{t.tip1Title}</h4>
                        <p className="text-slate-400 leading-relaxed font-sans">{t.tip1Desc}</p>
                    </div>
                    <div className="border-l-2 border-blue-500 pl-3">
                        <h4 className="text-blue-400 font-bold mb-1.5">{t.tip2Title}</h4>
                        <p className="text-slate-400 leading-relaxed font-sans">{t.tip2Desc}</p>
                    </div>
                    <div className="border-l-2 border-blue-500 pl-3">
                        <h4 className="text-blue-400 font-bold mb-1.5">{t.tip3Title}</h4>
                        <p className="text-slate-400 leading-relaxed font-sans">{t.tip3Desc}</p>
                    </div>
                    <div className="border-l-2 border-blue-500 pl-3">
                        <h4 className="text-blue-400 font-bold mb-1.5">{t.tip4Title}</h4>
                        <p className="text-slate-400 leading-relaxed font-sans">{t.tip4Desc}</p>
                    </div>
                    <div className="border-l-2 border-blue-500 pl-3">
                        <h4 className="text-blue-400 font-bold mb-1.5">{t.tip5Title}</h4>
                        <p className="text-slate-400 leading-relaxed font-sans">{t.tip5Desc}</p>
                    </div>
                    <div className="border-l-2 border-blue-500 pl-3">
                        <h4 className="text-blue-400 font-bold mb-1.5">{t.tip6Title}</h4>
                        <p className="text-slate-400 leading-relaxed font-sans">{t.tip6Desc}</p>
                    </div>
                    <div className="border-l-2 border-blue-500 pl-3">
                        <h4 className="text-blue-400 font-bold mb-1.5">{t.tip7Title}</h4>
                        <p className="text-slate-400 leading-relaxed font-sans">{t.tip7Desc}</p>
                    </div>
                    <div className="border-l-2 border-blue-500 pl-3">
                        <h4 className="text-blue-400 font-bold mb-1.5">{t.tip8Title}</h4>
                        <p className="text-slate-400 leading-relaxed font-sans">{t.tip8Desc}</p>
                    </div>
                    <div className="border-l-2 border-blue-500 pl-3">
                        <h4 className="text-blue-400 font-bold mb-1.5">{t.tip9Title}</h4>
                        <p className="text-slate-400 leading-relaxed font-sans">{t.tip9Desc}</p>
                    </div>
                    <div className="border-l-2 border-blue-500 pl-3">
                        <h4 className="text-blue-400 font-bold mb-1.5">{t.tip10Title}</h4>
                        <p className="text-slate-400 leading-relaxed font-sans">{t.tip10Desc}</p>
                    </div>
                    <div className="border-l-2 border-blue-500 pl-3">
                        <h4 className="text-blue-400 font-bold mb-1.5">{t.tip11Title}</h4>
                        <p className="text-slate-400 leading-relaxed font-sans">{t.tip11Desc}</p>
                    </div>
                    <div className="border-l-2 border-blue-500 pl-3">
                        <h4 className="text-blue-400 font-bold mb-1.5">{t.tip12Title}</h4>
                        <p className="text-slate-400 leading-relaxed font-sans">{t.tip12Desc}</p>
                    </div>
                </div>
            </div>
        );

        function App() {
            const [lang, setLang] = useState(document.documentElement.lang==='en'?'en':'zh');
            const t = dict[lang];
            useEffect(()=>{document.documentElement.lang=lang; document.title=t.title},[lang]);

            const [nominalType, setNominalType] = useState(750);
            const [actualBalloonWeight, setActualBalloonWeight] = useState(750);
            const [gasType, setGasType] = useState('H2'); 
            const [purity, setPurity] = useState(99.0); 
            const [elevation, setElevation] = useState(4533); 
            const [temp, setTemp] = useState(-5); 
            const [payload, setPayload] = useState(250); 
            const [velocity, setVelocity] = useState(350); 
            
            const [enableRiskAnalysis, setEnableRiskAnalysis] = useState(true);
            const [showToast, setShowToast] = useState(false);
            const [flightTime, setFlightTime] = useState(0);
            const [isPlaying, setIsPlaying] = useState(false);

            const R_AIR = 287.053; 
            const R_H2 = 4124.2; 
            const R_HE = 2077.1; 
            const G = 9.80665; 

            const handleNominalChange = (type) => {
                const typeNum = Number(type);
                setNominalType(typeNum);
                setActualBalloonWeight(typeNum);
                if(payload > BALLOON_DATABASE[typeNum].payloadMax) {
                    setPayload(BALLOON_DATABASE[typeNum].payloadMax);
                }
            };

            const toggleLang = () => {
                const next=lang==='zh'?'en':'zh';
                try{localStorage.setItem('yk-lang',next)}catch{}
                setLang(next);
            };
            const applyPreset = (gas, pur) => { setGasType(gas); setPurity(pur); };

            const getISA = (z) => {
                let T, P;
                if (z <= 11000) {
                    T = 288.15 - 0.0065 * z;
                    P = 1013.25 * Math.pow(T / 288.15, 5.25588);
                } else if (z <= 20000) {
                    T = 216.65;
                    let P11 = 1013.25 * Math.pow(216.65 / 288.15, 5.25588);
                    P = P11 * Math.exp((-G * (z - 11000)) / (R_AIR * 216.65));
                } else if (z <= 32000) {
                    T = 216.65 + 0.001 * (z - 20000);
                    let P11 = 1013.25 * Math.pow(216.65 / 288.15, 5.25588);
                    let P20 = P11 * Math.exp((-G * 9000) / (R_AIR * 216.65));
                    P = P20 * Math.pow(T / 216.65, -34.16319);
                } else {
                    T = 228.65 + 0.0028 * (z - 32000);
                    let P11 = 1013.25 * Math.pow(216.65 / 288.15, 5.25588);
                    let P20 = P11 * Math.exp((-G * 9000) / (R_AIR * 216.65));
                    let P32 = P20 * Math.pow(228.65 / 216.65, -34.16319);
                    P = P32 * Math.pow(T / 228.65, -12.2011);
                }
                const rho = (P * 100) / (R_AIR * T);
                return { P, T, rho };
            };

            const results = useMemo(() => {
                const spec = BALLOON_DATABASE[nominalType];
                const T_ground = temp + 273.15;
                const isa_ground = getISA(elevation);
                const P_ground_hPa = isa_ground.P;
                
                const R_GAS = gasType === 'H2' ? R_H2 : R_HE;
                const eta = purity / 100;

                const rho_air_ground = (P_ground_hPa * 100) / (R_AIR * T_ground); 
                const rho_pure_gas_ground = (P_ground_hPa * 100) / (R_GAS * T_ground);
                
                const l_sp_ground = eta * (rho_air_ground - rho_pure_gas_ground) * 1000; 
                const l_sp_coef = eta * (1 - R_AIR / R_GAS) * 1000; 

                const W_total = actualBalloonWeight + payload;
                let low_A = W_total + 1;
                let high_A = 20000;
                while(spec.k*Math.sqrt(high_A-W_total)/Math.cbrt(high_A)<velocity)high_A*=2;
                let A = (low_A + high_A) / 2;
                
                for (let i = 0; i < 50; i++) {
                    A = (low_A + high_A) / 2;
                    let F = A - W_total;
                    let current_v = spec.k * Math.sqrt(F) / Math.pow(A, 1/3); 
                    if (current_v < velocity) low_A = A;
                    else high_A = A;
                }

                const netLift = A - W_total; 
                const stationWeight = netLift + payload; 
                const volume_ground = A / l_sp_ground; 
                const loadFactor = (W_total / A) * 100; 

                const target_rho_burst = A / (spec.vMax * l_sp_coef); 
                let low_z = elevation;
                let high_z = 50000; 
                let burst_z = elevation;
                let burst_p = P_ground_hPa;

                for (let i = 0; i < 50; i++) {
                    burst_z = (low_z + high_z) / 2;
                    let current_rho = getISA(burst_z).rho;
                    if (current_rho < target_rho_burst) high_z = burst_z; 
                    else low_z = burst_z; 
                }
                burst_p = getISA(burst_z).P;

                return { P_ground: P_ground_hPa, l_sp_ground, grossLift: A, netLift, stationWeight, volume_ground, burstAltitude: burst_z, burstPressure: burst_p, loadFactor, W_total, k: spec.k, vMax: spec.vMax, R_GAS };
            }, [elevation, temp, payload, velocity, nominalType, actualBalloonWeight, gasType, purity]);

            const timeBurst = ((results.burstAltitude - elevation) / velocity) * 60;
            const timeTropo = elevation < 11000 ? ((11000 - elevation) / velocity) * 60 : -1;

            // 自动化循环播放逻辑
            useEffect(() => {
                let interval;
                if (isPlaying) {
                    interval = setInterval(() => {
                        setFlightTime(prev => {
                            if (prev >= timeBurst) {
                                setIsPlaying(false);
                                return timeBurst;
                            }
                            return Math.min(timeBurst,prev + timeBurst / 200); // 约 10 秒演完
                        });
                    }, 50);
                }
                return () => clearInterval(interval);
            }, [isPlaying, timeBurst]);

            // 实时更新模拟器上限
            useEffect(() => {
                if (flightTime > timeBurst) setFlightTime(timeBurst);
            }, [timeBurst, isPlaying]);

            // 高阶热力学遥测 (加入 ΔP 张力物理方程)
            const telemetry = useMemo(() => {
                const z = elevation + (velocity / 60) * flightTime;
                const isa = getISA(z);
                const T_t = isa.T + (temp+273.15-getISA(elevation).T)*Math.max(0,1-flightTime/Math.max(timeBurst,0.001));
                const P_ext = isa.P;
                
                const R_GAS = gasType === 'H2' ? R_H2 : R_HE;
                const eta = purity / 100;
                
                // 估算基础无压差体积
                let V_approx = results.grossLift / (eta * ((P_ext * 100)/(R_AIR * T_t) - (P_ext * 100)/(R_GAS * T_t)) * 1000);
                if (V_approx < results.volume_ground) V_approx = results.volume_ground;
                if (V_approx > results.vMax) V_approx = results.vMax;

                // 乳胶球皮张力经验方程 (呈U型: 初始克服屈服应力大, 中期回落, 后期应变硬化飙升)
                let delta_P = 8 * Math.pow(results.volume_ground / V_approx, 1/3) + 20 * Math.pow(V_approx / results.vMax, 8);
                if (flightTime === 0) delta_P = 0; // 地面未封口时无压差
                
                const P_int = P_ext + delta_P; // 球内绝对气压
                
                // 根据实际 P_int 反演精确体积
                const V_t=flightTime===0?results.volume_ground:V_approx;
                const R_t = Math.pow((3 * V_t) / (4 * Math.PI), 1/3);
                const expansion_rate = V_t / results.volume_ground;
                
                // ISA 经验相对湿度模型
                let rh = Math.max(0, 75 * Math.exp(-z / 3500) - (z > 11000 ? 100 : 0));
                if (z > 11000) rh = 0; // 平流层极度干燥

                return { z, P_ext, P_int, delta_P, T_t, V_t, R_t, expansion_rate, rh };
            }, [flightTime, elevation, velocity, results, temp, gasType, purity]);

            const riskAssessment = useMemo(() => {
                let risks = [];
                const expansionRatio = results.vMax / results.volume_ground;
                if (expansionRatio < 35) risks.push({ level: 'high', title: t.riskHigh, desc: t.r_expLow });
                else if (expansionRatio < 40) risks.push({ level: 'medium', title: t.riskMedium, desc: t.r_expMarginal });
                if (temp < -15 && results.volume_ground > (nominalType / 1000) * 3.5) risks.push({ level: 'high', title: t.riskHigh, desc: t.r_cold });
                if (velocity > 450) risks.push({ level: 'medium', title: t.riskMedium, desc: t.r_velHigh });
                else if (velocity < 280) risks.push({ level: 'medium', title: t.riskMedium, desc: t.r_velLow });
                if (payload > nominalType * 1.5) risks.push({ level: 'info', title: t.riskInfo, desc: t.r_heavy });
                if (gasType === 'H2' && purity < 98) risks.push({ level: 'high', title: t.riskHigh, desc: t.r_h2Purity });
                else if (gasType === 'He' && purity < 98) risks.push({ level: 'info', title: t.riskInfo, desc: t.r_hePurity });
                return risks;
            }, [results, temp, payload, velocity, gasType, purity, nominalType, t]);

            const getRiskStyles = (level) => {
                switch(level) {
                    case 'high': return { bg: 'bg-red-950/30', border: 'border-red-900/50', textTitle: 'text-red-400', icon: <Icon path={paths.alertTri} className="w-5 h-5 text-red-500" /> };
                    case 'medium': return { bg: 'bg-orange-950/30', border: 'border-orange-900/50', textTitle: 'text-orange-400', icon: <Icon path={paths.alertCirc} className="w-5 h-5 text-orange-500" /> };
                    case 'info': return { bg: 'bg-blue-950/30', border: 'border-blue-900/50', textTitle: 'text-blue-400', icon: <Icon path={paths.info} className="w-5 h-5 text-blue-500" /> };
                    default: return { bg: 'bg-slate-800', border: 'border-slate-700', textTitle: 'text-white', icon: null };
                }
            };

            const formatTime = (seconds) => {
                if (seconds < 0) return "--:--";
                const m = Math.floor(seconds / 60);
                const s = Math.floor(seconds % 60);
                return `T+${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
            };

            const exportLog = async () => {
                const logData = `--- Aerology Sounding Operational Log ---\nModel: ${nominalType}G (Actual: ${actualBalloonWeight}g)\nGas: ${gasType} (Purity: ${purity}%)\nEnvironment: Elevation ${elevation}m, Temp ${temp}°C\nPayload: ${payload}g\nTarget Velocity: ${velocity}m/min\n---------------------------------------\nCommanded Counterweight: ${results.stationWeight.toFixed(0)}g\nNet Lift (F): ${results.netLift.toFixed(0)}g\nGround Fill Volume: ${results.volume_ground.toFixed(2)}m³\nEstimated Burst Altitude: ${results.burstAltitude.toFixed(0)}m\nEst. Time to Burst: ${formatTime(timeBurst)}\n---------------------------------------`;
                try{await navigator.clipboard.writeText(logData)}catch{
                    window.prompt(lang==='zh'?'请手动复制记录':'Copy the log manually',logData);return;
                }
                setShowToast(true);
                setTimeout(() => setShowToast(false), 2500);
            };

            // SVG Map functions - Static layout mapping
            const svgZmax = Math.max(35000, results.burstAltitude * 1.05); // Fixed decent scale
            const mapY = (z) => 300 - (z / svgZmax) * 280; // 0 is bottom
            const mapX = (T_C) => ((T_C + 80) / 110) * 160 + 20; // T from -80 to +30

            return (
                <div className="p-4 md:p-8 max-w-7xl mx-auto">
                    {/* 弹出提示 */}
                    {showToast && (
                        <div className="fixed top-6 right-6 bg-blue-600 text-white px-4 py-2 rounded shadow-lg flex items-center gap-2 z-50 toast-enter">
                            {t.exportSuccess}
                        </div>
                    )}

                    <p role="note" style={{color:'#b4c5d8',marginBottom:20,fontSize:14}}>{lang==='zh'?'标准大气模拟 · 仅供研究，不能作为放飞依据。':'Standard atmosphere simulation · Research estimates only. Do not use for launch decisions.'}</p>
                    <header className="border-b border-slate-800 pb-6 mb-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
                        <div>
                            <div className="flex items-center justify-between">
                                <h1 className="text-3xl font-bold text-white tracking-normal flex items-center gap-4">
                                    <Icon path={paths.database} color="#3b82f6" className="w-8 h-8" />
                                    {t.title}
                                </h1>
                            </div>
                        </div>
                        <div className="flex flex-col items-end gap-3 text-xs font-mono">
                            <div className="flex items-center gap-4">
                                <button onClick={toggleLang} className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 border border-slate-700 hover:border-slate-500 rounded-lg text-slate-300 transition-colors">
                                    <Icon path={paths.globe} className="w-3.5 h-3.5" />
                                    {lang === 'zh' ? 'EN' : '中文'}
                                </button>
                                <div className="flex gap-2">
                                    <div className="bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800 shadow-sm text-blue-400 font-bold">{t.balloonSeries}: {nominalType}G</div>
                                </div>
                            </div>
                        </div>
                    </header>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                        {/* 左侧控制台 */}
                        <div className="lg:col-span-4 space-y-6">
                            
                            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-7 shadow-xl">
                                <div className="flex items-center gap-3 text-white border-b border-slate-800 pb-4 mb-6">
                                    <Icon path={paths.settings} color="#3b82f6" />
                                    <h2 className="text-base font-bold tracking-normal">{t.variables}</h2>
                                </div>
                                <div className="space-y-8">
                                    
                                    <div className="space-y-3 pb-3 border-b border-slate-800/50">
                                        <div className="flex justify-between items-center text-sm text-white mb-2">
                                            <span className="flex items-center gap-2 font-medium"><Icon path={paths.balloon} className="w-4 h-4 text-blue-400" /> {t.balloonTypeSelection}</span>
                                        </div>
                                        <div className="flex flex-wrap gap-2">
                                            {Object.keys(BALLOON_DATABASE).map(type => (
                                                <button key={type} onClick={() => handleNominalChange(type)} 
                                                    className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all ${nominalType === Number(type) ? 'bg-blue-600 border border-blue-400 text-white shadow-lg shadow-blue-900/50' : 'bg-slate-950 border border-slate-800 text-slate-400 hover:border-slate-600'}`}>
                                                    {BALLOON_DATABASE[type].label}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="space-y-4 pb-4 border-b border-slate-800/50">
                                        <div className="flex justify-between items-center text-sm text-white">
                                            <span className="flex items-center gap-2 font-medium"><Icon path={paths.flask} className="w-4 h-4 text-blue-400" /> {t.gasTypeSelection}</span>
                                            <div className="flex bg-slate-950 rounded-lg p-1 border border-slate-800">
                                                <button onClick={() => setGasType('H2')} className={`px-3 py-1 rounded text-xs font-bold transition-colors ${gasType === 'H2' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'}`}>{t.gasHydrogen}</button>
                                                <button onClick={() => setGasType('He')} className={`px-3 py-1 rounded text-xs font-bold transition-colors ${gasType === 'He' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'}`}>{t.gasHelium}</button>
                                            </div>
                                        </div>
                                        <ExactSlider icon="" label={t.gasPurity} min={80.0} max={100.0} step={0.01} value={purity} onChange={setPurity} unit="%" />
                                        <div className="flex flex-wrap gap-1.5 mt-2">
                                            <button onClick={() => applyPreset('H2', 99.9)} className="px-2 py-1 bg-slate-800/50 border border-slate-700 rounded text-[10px] text-slate-300 hover:text-blue-300 hover:border-blue-500/50 transition-colors">{t.presetElectroH2}</button>
                                            <button onClick={() => applyPreset('H2', 98.0)} className="px-2 py-1 bg-slate-800/50 border border-slate-700 rounded text-[10px] text-slate-300 hover:text-blue-300 hover:border-blue-500/50 transition-colors">{t.presetIndH2}</button>
                                            <button onClick={() => applyPreset('He', 99.0)} className="px-2 py-1 bg-slate-800/50 border border-slate-700 rounded text-[10px] text-slate-300 hover:text-blue-300 hover:border-blue-500/50 transition-colors">{t.presetCommHe}</button>
                                            <button onClick={() => applyPreset('He', 99.99)} className="px-2 py-1 bg-slate-800/50 border border-slate-700 rounded text-[10px] text-slate-300 hover:text-blue-300 hover:border-blue-500/50 transition-colors">{t.presetHighHe}</button>
                                        </div>
                                    </div>

                                    <ExactSlider icon={<Icon path={paths.scale} className="w-4 h-4 text-blue-400" />} label={t.actualBalloonWeight} min={Math.floor(nominalType * 0.8)} max={Math.ceil(nominalType * 1.2)} step={0.1} value={actualBalloonWeight} onChange={setActualBalloonWeight} unit="g" subLabel={<span>-{Math.floor(nominalType * 0.2)}g {t.allowableError}</span>} />
                                    <ExactSlider icon={<Icon path={paths.map} className="w-4 h-4 text-blue-400" />} label={t.elevation} min={0} max={5500} step={1} value={elevation} onChange={setElevation} unit="m" />
                                    <ExactSlider icon={<Icon path={paths.wind} className="w-4 h-4 text-blue-400" />} label={t.surfaceTemp} min={-60} max={50} step={0.1} value={temp} onChange={setTemp} unit="°C" />
                                    <ExactSlider icon={<Icon path={paths.scale} className="w-4 h-4 text-blue-400" />} label={t.payload} min={50} max={BALLOON_DATABASE[nominalType].payloadMax} step={1} value={payload} onChange={setPayload} unit="g" />
                                    <ExactSlider icon={<Icon path={paths.activity} className="w-4 h-4 text-blue-400" />} label={t.velocity} min={150} max={600} step={1} value={velocity} onChange={setVelocity} unit="m/m" />
                                </div>
                            </div>

                            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
                                <div className="flex items-center gap-2 mb-5">
                                    <Icon path={paths.cpu} className="w-4 h-4 text-white" />
                                    <h3 className="text-xs font-bold text-white uppercase tracking-normal">{t.constantsTable}</h3>
                                </div>
                                <div className="grid grid-cols-2 gap-y-5 gap-x-2 text-xs font-mono text-white opacity-90">
                                    <div><p className="mb-1 font-sans opacity-60">{t.gravity}</p><p>9.80665 m/s²</p></div>
                                    <div><p className="mb-1 font-sans opacity-60">{t.rAir}</p><p>287.05 J/(kg·K)</p></div>
                                    <div><p className="mb-1 font-sans opacity-60 text-blue-300">{t.rGas}</p><p className="text-blue-300 font-bold">{results.R_GAS.toFixed(1)} J/(kg·K)</p></div>
                                    <div><p className="mb-1 font-sans opacity-60 text-blue-300">{t.dragCoef}</p><p className="text-blue-300 font-bold">{results.k}</p></div>
                                    <div className="col-span-2"><p className="mb-1 font-sans opacity-60 text-blue-300">{t.maxVol}</p><p className="text-blue-300 font-bold">{results.vMax}.0 m³</p></div>
                                </div>
                            </div>
                            
                            {/* 【新增手术点 2.1】PC端占位：仅在 PC 大屏时显示于左侧底部 */}
                            <ExpertGuidePanel t={t} className="hidden lg:block" />

                        </div>

                        {/* 右侧结果面板 */}
                        <div className="lg:col-span-8 space-y-6">
                            
                            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                                <div className="md:col-span-7 bg-slate-900 border border-slate-800 rounded-2xl p-7 shadow-2xl relative overflow-hidden">
                                    <div className="absolute right-0 top-0 opacity-10 w-64 h-64 transform translate-x-12 -translate-y-12">
                                        <Icon path={paths.scale} className="w-full h-full text-white" />
                                    </div>
                                    <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-6 relative z-10">
                                        <h2 className="text-lg font-bold text-white tracking-normal">{t.stationCommand}</h2>
                                        <button onClick={exportLog} className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold px-3 py-1.5 rounded transition-colors shadow-lg shadow-blue-900/50">
                                            <Icon path={paths.clipboard} className="w-3.5 h-3.5" />
                                            {t.exportLog}
                                        </button>
                                    </div>
                                    <div className="grid grid-cols-2 gap-8 relative z-10">
                                        <div>
                                            <p className="text-sm text-white font-medium mb-1">{t.totalWeight}</p>
                                            <p className="text-white text-[10px] mb-3 uppercase tracking-wider opacity-60">{t.nozzleAndWeights}</p>
                                            <div className="text-5xl font-semibold text-blue-500 tracking-tight">
                                                {results.stationWeight.toFixed(0)} <span className="text-xl text-blue-400 font-normal">g</span>
                                            </div>
                                        </div>
                                        <div>
                                            <p className="text-sm text-white font-medium mb-1">{t.netLift}</p>
                                            <p className="text-white text-[10px] mb-3 uppercase tracking-wider opacity-60">{t.netLiftEq}</p>
                                            <div className="text-5xl font-semibold text-blue-500 tracking-tight">
                                                {results.netLift.toFixed(0)} <span className="text-xl text-blue-400 font-normal">g</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                
                                <div className="md:col-span-5 bg-blue-500/10 border border-blue-500/30 rounded-2xl p-7 flex flex-col justify-center relative overflow-hidden shadow-2xl">
                                    <p className="text-sm text-white font-bold mb-3 relative z-10 tracking-normal">{t.estBurstAlt}</p>
                                    <div className="text-5xl font-semibold text-blue-400 relative z-10 tracking-tighter">
                                        {results.burstAltitude.toLocaleString('en-US', { maximumFractionDigits: 0 })} <span className="text-xl text-blue-500 font-normal">m</span>
                                    </div>
                                    <p className="text-xs text-blue-300 mt-4 relative z-10 font-mono opacity-80">{t.burstPressure}: {results.burstPressure.toFixed(2)} hPa</p>
                                </div>
                            </div>

                            {/* 交互式任务模拟与可视化分析面板 */}
                            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-7 shadow-xl">
                                <div className="flex items-center gap-3 mb-6 border-b border-slate-800 pb-4">
                                    <Icon path={paths.crosshair} color="#3b82f6" />
                                    <h3 className="text-base font-bold text-white tracking-normal">{t.visualTitle}</h3>
                                </div>
                                
                                <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
                                    
                                    {/* 飞行时间轴滑动器与控制 */}
                                    <div className="md:col-span-5 flex flex-col justify-between">
                                        <div className="space-y-4 mb-8">
                                            <div className="flex justify-between items-center text-sm text-white">
                                                <span className="flex items-center gap-2 font-medium"><Icon path={paths.clock} className="w-4 h-4 text-blue-400" /> {t.simFlightTime}</span>
                                                <span className="text-blue-400 font-bold bg-slate-950 px-3 py-1 rounded border border-blue-900/50">{formatTime(flightTime)}</span>
                                            </div>
                                            <div className="flex items-center gap-4">
                                                <button aria-label={isPlaying?'暂停 / Pause':'播放 / Play'} onClick={() => {if(flightTime>=timeBurst)setFlightTime(0);setIsPlaying(!isPlaying)}} className={`play-btn w-10 h-10 flex items-center justify-center rounded-full text-white shadow-lg ${isPlaying ? 'bg-orange-500 hover:bg-orange-600 shadow-orange-900/50' : 'bg-blue-600 hover:bg-blue-500 shadow-blue-900/50'}`}>
                                                    <Icon path={isPlaying ? paths.pause : paths.play} className="w-4 h-4 ml-[2px]" />
                                                </button>
                                                <input type="range" min="0" aria-label="时间 / Time" max={timeBurst} step="any" value={flightTime} onChange={(e) => {setFlightTime(Number(e.target.value)); setIsPlaying(false);}} className="flex-1 h-1 bg-slate-800 accent-blue-500" />
                                            </div>
                                        </div>

                                        <div className="relative pl-6 border-l border-blue-900/50 space-y-6">
                                            <div className="relative">
                                                <div className="absolute -left-[29px] bg-slate-800 w-3 h-3 rounded-full border-2 border-slate-900"></div>
                                                <p className="text-lg font-semibold text-slate-300 font-mono leading-none">T+00:00</p>
                                                <p className="text-xs text-slate-400 mt-1">{t.tLaunch}</p>
                                            </div>
                                            
                                            {timeTropo > 0 && (
                                                <div className="relative">
                                                    <div className="absolute -left-[29px] bg-blue-600 w-3 h-3 rounded-full border-2 border-slate-900"></div>
                                                    <p className="text-lg font-semibold text-blue-400 font-mono leading-none">{formatTime(timeTropo)}</p>
                                                    <p className="text-xs text-blue-400/60 mt-1">{t.tTropo}</p>
                                                </div>
                                            )}

                                            <div className="relative">
                                                <div className="absolute -left-[29px] bg-orange-500 w-3 h-3 rounded-full border-2 border-slate-900 shadow-[0_0_8px_rgba(249,115,22,0.6)]"></div>
                                                <p className="text-lg font-semibold text-orange-400 font-mono leading-none">{formatTime(timeBurst)}</p>
                                                <p className="text-xs text-orange-400/60 mt-1">{t.tBurst} ({results.burstAltitude.toFixed(0)}m)</p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* 动态图表与遥测数据 */}
                                    <div className="md:col-span-7 grid grid-cols-2 gap-4">
                                        {/* SVG 静态 ISA 背景与动态气球 */}
                                        <div className="col-span-2 lg:col-span-1 bg-slate-950 rounded-xl border border-slate-800 p-4 relative flex flex-col items-center justify-center">
                                            <p className="text-[10px] text-slate-400 mb-1 absolute top-3 left-4">{t.chartTitle}</p>
                                            <p className="text-[9px] text-slate-600 absolute top-7 left-4 italic">{t.chartIsaNote}</p>
                                            <svg viewBox="0 0 200 300" className="w-full h-56 mt-6 overflow-visible">
                                                {/* 背景与网格 */}
                                                <line x1="30" y1="0" x2="30" y2="300" stroke="#1e293b" strokeWidth="1" />
                                                <line x1="30" y1="300" x2="190" y2="300" stroke="#1e293b" strokeWidth="1" />
                                                <text x="5" y="305" fill="#475569" fontSize="8" className="font-mono">0m</text>
                                                <text x="5" y="10" fill="#475569" fontSize="8" className="font-mono">{Math.floor(svgZmax)}m</text>
                                                
                                                {/* 静态 ISA 标准温度层结折线绘图 (-80 to +30) */}
                                                <polyline points={`
                                                    ${mapX(15)},${mapY(0)} 
                                                    ${mapX(-56.5)},${mapY(11000)} 
                                                    ${mapX(-56.5)},${mapY(20000)} 
                                                    ${mapX(-44.5)},${mapY(32000)}
                                                    ${mapX(-20)},${mapY(svgZmax)}
                                                `} fill="none" stroke="#64748b" strokeWidth="2" strokeDasharray="4 2" opacity="0.5"/>
                                                
                                                {/* 静态剖面标注 */}
                                                <line x1="30" y1={mapY(11000)} x2="190" y2={mapY(11000)} stroke="#475569" strokeWidth="1" strokeDasharray="2 2" opacity="0.3" />
                                                <text x="110" y={mapY(11000) - 4} fill="#64748b" fontSize="7" opacity="0.6">{t.chartTropopause}</text>
                                                <text x="135" y={mapY(15500)} fill="#64748b" fontSize="7" opacity="0.5">{t.chartStrato}</text>
                                                <text x="50" y="270" fill="#64748b" fontSize="7" opacity="0.6" transform="rotate(-30, 50, 270)">{t.chartTempLine}</text>

                                                {/* 爆破极限界线 */}
                                                <line x1="30" y1={mapY(results.burstAltitude)} x2="190" y2={mapY(results.burstAltitude)} stroke="#f97316" strokeWidth="1" strokeDasharray="4 2" opacity="0.6" />
                                                
                                                {/* 动态指示器：气球与 ΔP 同步上升 */}
                                                <line x1="30" y1={mapY(telemetry.z)} x2="190" y2={mapY(telemetry.z)} stroke="#3b82f6" strokeWidth="1" opacity="0.8" />
                                                { flightTime < timeBurst && (
                                                    <circle cx="85" cy={mapY(telemetry.z)} r={Math.min(18, Math.max(3, telemetry.R_t * 2.5))} fill="rgba(59,130,246,0.2)" stroke="#3b82f6" strokeWidth="1.5" />
                                                )}
                                                { flightTime >= timeBurst && (
                                                    <g>
                                                        <path d={`M75 ${mapY(telemetry.z)-10} L95 ${mapY(telemetry.z)+10} M75 ${mapY(telemetry.z)+10} L95 ${mapY(telemetry.z)-10}`} stroke="#f97316" strokeWidth="2" opacity="0.8" />
                                                    </g>
                                                )}
                                                
                                                {/* 可视化压差追踪 */}
                                                <text x="110" y={mapY(telemetry.z) - 5} fill="#f97316" fontSize="8" fontWeight="bold">ΔP: +{telemetry.delta_P.toFixed(2)}</text>
                                            </svg>
                                        </div>

                                        {/* 遥测数据表 */}
                                        <div className="col-span-2 lg:col-span-1 space-y-2 flex flex-col justify-between">
                                            <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                                                <p className="text-[10px] text-slate-400 uppercase">{t.tAlt}</p>
                                                <p className="text-lg font-bold text-blue-400 font-mono">{telemetry.z.toFixed(0)} <span className="text-xs">m</span></p>
                                            </div>
                                            <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 flex justify-between items-end">
                                                <div>
                                                    <p className="text-[10px] text-slate-400 uppercase">{t.tPext}</p>
                                                    <p className="text-sm font-bold text-white font-mono">{telemetry.P_ext.toFixed(2)}</p>
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-[10px] text-slate-400 uppercase">{t.tPint}</p>
                                                    <p className="text-sm font-bold text-orange-400 font-mono">{telemetry.P_int.toFixed(2)} <span className="text-xs">hPa</span></p>
                                                </div>
                                            </div>
                                            <div className="bg-slate-950 p-2.5 rounded-lg border border-orange-900/40 relative overflow-hidden">
                                                <div className="absolute right-0 top-0 h-full w-1 bg-orange-500"></div>
                                                <p className="text-[10px] text-orange-400 uppercase">{t.tPdiff}</p>
                                                <p className="text-lg font-bold text-orange-400 font-mono">+{telemetry.delta_P.toFixed(2)} <span className="text-xs">hPa</span></p>
                                            </div>
                                            <div className="grid grid-cols-2 gap-2">
                                                <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                                                    <p className="text-[10px] text-slate-400 uppercase">{t.tVol}</p>
                                                    <p className="text-sm font-bold text-white font-mono">{telemetry.V_t.toFixed(2)} <span className="text-xs">m³</span></p>
                                                </div>
                                                <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                                                    <p className="text-[10px] text-slate-400 uppercase">{t.tExpRate}</p>
                                                    <p className="text-sm font-bold text-white font-mono">{telemetry.expansion_rate.toFixed(1)} <span className="text-xs">x</span></p>
                                                </div>
                                            </div>
                                            <div className="grid grid-cols-2 gap-2">
                                                <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                                                    <p className="text-[10px] text-slate-400 uppercase">{t.tTemp}</p>
                                                    <p className="text-sm font-bold text-blue-300 font-mono">{(telemetry.T_t - 273.15).toFixed(1)} <span className="text-xs">°C</span></p>
                                                </div>
                                                <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                                                    <p className="text-[10px] text-slate-400 uppercase flex items-center gap-1"><Icon path={paths.droplet} className="w-2.5 h-2.5" />{t.tRh}</p>
                                                    <p className="text-sm font-bold text-blue-300 font-mono">{telemetry.rh.toFixed(1)} <span className="text-xs">%</span></p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
                                    <p className="text-xs text-white font-medium mb-2 opacity-80">{t.groundVol}</p>
                                    <div className="text-2xl font-bold text-blue-400 font-mono">{results.volume_ground.toFixed(2)} <span className="text-sm text-blue-400 font-sans opacity-70">m³</span></div>
                                </div>
                                <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
                                    <p className="text-xs text-white font-medium mb-2 opacity-80">{t.grossLift}</p>
                                    <div className="text-2xl font-bold text-blue-400 font-mono">{results.grossLift.toFixed(0)} <span className="text-sm text-blue-400 font-sans opacity-70">g</span></div>
                                </div>
                                <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
                                    <p className="text-xs text-white font-medium mb-2 opacity-80">{t.totalMass}</p>
                                    <div className="text-2xl font-bold text-blue-400 font-mono">{results.W_total.toFixed(0)} <span className="text-sm text-blue-400 font-sans opacity-70">g</span></div>
                                </div>
                                <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
                                    <p className="text-xs text-white font-medium mb-2 opacity-80">{t.loadFactor}</p>
                                    <div className="text-2xl font-bold text-blue-400 font-mono">{results.loadFactor.toFixed(1)} <span className="text-sm text-blue-400 font-sans opacity-70">%</span></div>
                                </div>
                            </div>

                            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-7 mt-4 relative">
                                <div className="flex items-center justify-between mb-6 border-b border-slate-800 pb-4">
                                    <div className="flex items-center gap-3">
                                        <Icon path={paths.shield} color="#3b82f6" />
                                        <h3 className="text-base font-bold text-white tracking-normal">{t.riskPanelTitle}</h3>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs text-slate-400 font-medium">{t.riskToggle}</span>
                                        <label className="relative inline-flex items-center cursor-pointer">
                                            <input type="checkbox" checked={enableRiskAnalysis} onChange={() => setEnableRiskAnalysis(!enableRiskAnalysis)} className="sr-only peer" />
                                            <div className="w-9 h-5 bg-slate-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600"></div>
                                        </label>
                                    </div>
                                </div>

                                {enableRiskAnalysis ? (
                                    <div className="space-y-4">
                                        {riskAssessment.length > 0 ? (
                                            riskAssessment.map((risk, idx) => {
                                                const styles = getRiskStyles(risk.level);
                                                return (
                                                    <div key={idx} className={`border rounded-xl p-4 flex gap-4 items-start transition-colors ${styles.bg} ${styles.border}`}>
                                                        <div className="mt-0.5 shrink-0">{styles.icon}</div>
                                                        <div>
                                                            <h4 className={`text-sm font-bold mb-1 tracking-normal ${styles.textTitle}`}>{risk.title}</h4>
                                                            <p className="text-sm text-slate-300 leading-relaxed font-sans">{risk.desc}</p>
                                                        </div>
                                                    </div>
                                                );
                                            })
                                        ) : (
                                            <div className="border border-green-900/50 bg-green-950/20 rounded-xl p-4 flex gap-4 items-center">
                                                <Icon path={paths.checkCirc} className="w-6 h-6 text-green-500 shrink-0" />
                                                <div>
                                                    <h4 className="text-sm font-bold text-green-400 mb-0.5 tracking-normal">{t.riskSuccess}</h4>
                                                    <p className="text-sm text-slate-300">{t.r_noRisk}</p>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <div className="py-8 text-center text-slate-400 text-sm italic">
                                        {lang === 'zh' ? "智能评估引擎已关闭" : "AI Assessment Engine is offline"}
                                    </div>
                                )}
                            </div>

                            {/* 计算方程模块 */}
                            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-7 mt-4">
                                <div className="flex items-center gap-3 mb-6 border-b border-slate-800 pb-4">
                                    <Icon path={paths.book} color="#ffffff" />
                                    <h3 className="text-base font-bold text-white tracking-normal">{t.calcEqs}</h3>
                                </div>
                                
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-10 gap-y-8">
                                    <div className="space-y-3 lg:col-span-2 border-b border-slate-800 pb-6">
                                        <h4 className="text-sm font-bold text-white flex items-center gap-2"><Icon path={paths.sigma} className="w-4 h-4 text-blue-400" /> {t.isaEqTitle}</h4>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 font-mono text-white flex flex-col justify-center text-sm math-tex shadow-inner gap-2">
                                                <span><span className="text-xs text-white opacity-50 mr-2 font-sans">{t.tropo}</span> <i>T</i> = <i>T</i><sub>0</sub> - 0.0065<i>z</i></span>
                                                <span><span className="text-xs text-white opacity-50 mr-2 font-sans">{t.strato}</span> <i>T</i> = 216.65</span>
                                                <span><span className="text-xs text-white opacity-50 mr-2 font-sans">{t.densityInv}</span> &rho; = (<i>P</i> &times; 100) / (<i>R</i><sub>air</sub> &middot; <i>T</i>)</span>
                                            </div>
                                            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 font-mono text-white flex flex-col justify-center text-sm math-tex shadow-inner gap-2">
                                                <span><span className="text-xs text-white opacity-50 mr-2 font-sans">{t.varPress}</span> <i>P</i> = <i>P</i><sub>b</sub> &middot; (<i>T</i> / <i>T</i><sub>b</sub>)<sup>-g / (L &middot; R)</sup></span>
                                                <span><span className="text-xs text-white opacity-50 mr-2 font-sans">{t.isoPress}</span> <i>P</i> = <i>P</i><sub>b</sub> &middot; <i>e</i><sup>-g(z-z<sub>b</sub>) / (R &middot; T<sub>b</sub>)</sup></span>
                                            </div>
                                        </div>
                                        <p className="text-xs text-white opacity-60 text-justify leading-relaxed mt-2">{t.isaDesc}</p>
                                    </div>

                                    <div className="space-y-3">
                                        <h4 className="text-sm font-bold text-white flex items-center gap-2"><Icon path={paths.sigma} className="w-4 h-4 text-blue-400" /> {t.dinesTitle}</h4>
                                        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 font-mono text-white flex items-center justify-center text-lg math-tex shadow-inner">
                                            <i>v</i> = <i>K</i> &middot; <i>F</i> <sup>1/2</sup> / <i>A</i> <sup>1/3</sup>
                                        </div>
                                        <p className="text-xs text-white opacity-60 text-justify leading-relaxed">{t.dinesDesc}</p>
                                    </div>

                                    <div className="space-y-3">
                                        <h4 className="text-sm font-bold text-white flex items-center gap-2"><Icon path={paths.sigma} className="w-4 h-4 text-blue-400" /> {t.stationEqTitle}</h4>
                                        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 font-mono text-white flex flex-col items-center justify-center text-base math-tex gap-2 shadow-inner">
                                            <span><i>F</i> = <i>A</i> - <i>W</i><sub>total</sub></span>
                                            <span><i>W</i><sub>station</sub> = <i>F</i> + <i>W</i><sub>payload</sub></span>
                                        </div>
                                        <p className="text-xs text-white opacity-60 text-justify leading-relaxed">{t.stationEqDesc}</p>
                                    </div>

                                    <div className="space-y-3">
                                        <h4 className="text-sm font-bold text-white flex items-center gap-2"><Icon path={paths.sigma} className="w-4 h-4 text-blue-400" /> {t.gasEqTitle}</h4>
                                        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 font-mono text-white flex items-center justify-center text-lg math-tex shadow-inner">
                                            <i>l</i><sub>sp</sub> = &eta; &times; (&rho;<sub>air</sub> - &rho;<sub>gas</sub>) &times; 1000
                                        </div>
                                        <p className="text-xs text-white opacity-60 text-justify leading-relaxed">{t.gasEqDesc}</p>
                                    </div>

                                    <div className="space-y-3">
                                        <h4 className="text-sm font-bold text-white flex items-center gap-2"><Icon path={paths.sigma} className="w-4 h-4 text-blue-400" /> {t.burstEqTitle}</h4>
                                        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 font-mono text-white flex items-center justify-center text-base math-tex shadow-inner">
                                            &rho;<sub>burst</sub> = <i>A</i> / [ <i>V</i><sub>max</sub> &times; &eta; &times; (1 - <i>R</i><sub>air</sub> / <i>R</i><sub>gas</sub>) ]
                                        </div>
                                        <p className="text-xs text-white opacity-60 text-justify leading-relaxed">{t.burstEqDesc}</p>
                                    </div>
                                </div>
                            </div>

                            {/* 【新增手术点 2.2】移动端占位：仅在手机小屏时显示于计算方程之后、参考文献之前 */}
                            <ExpertGuidePanel t={t} className="block lg:hidden mt-4" />

                            {/* 参考文献模块 */}
                            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 mt-4">
                                <div className="flex items-center gap-2 mb-4 text-white">
                                    <Icon path={paths.bookmark} className="w-4 h-4 text-blue-400" />
                                    <h4 className="text-sm font-bold tracking-normal">{t.refTitle}</h4>
                                </div>
                                <ul className="space-y-3 text-xs text-white opacity-70 font-sans leading-relaxed list-inside list-decimal pl-2">
                                    <li>China Meteorological Administration. (2010). <i>Standard High-Altitude Meteorological Observation Business Specifications</i> [常规高空气象观测业务规范]. Beijing: China Meteorological Press.</li>
                                    <li>Zhuzhou Rubber Research & Design Institute. (2020). <i>Meteorological Balloon Operation Manual</i> [气象气球使用说明书]. Zhuzhou, Hunan.</li>
                                    <li>World Meteorological Organization. (2018). <i>Guide to Instruments and Methods of Observation</i> (WMO-No. 8, Vol. I). Geneva: WMO.</li>
                                    <li>National Oceanic and Atmospheric Administration, National Aeronautics and Space Administration, & United States Air Force. (1976). <i>U.S. Standard Atmosphere, 1976</i>. Washington, D.C.: U.S. Government Printing Office.</li>
                                    <li>Dines, W. H. (1913). <i>Aerodynamic Empirical Formula for Sounding Balloons</i>. Journal of the Royal Meteorological Society.</li>
                                </ul>
                            </div>

                        </div>
                    </div>
                </div>
            );
        }

        const root = ReactDOM.createRoot(document.getElementById('root'));
        root.render(<App />);
