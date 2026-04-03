<template>
    <div class="platform-header">
      <div class="title-wrapper">
        <div class="accent-mark"></div>
        <h1 class="main-title">学生竞赛信息发布与管理平台</h1>
      </div>
      <div class="sub-title">
        <span>Student Competition Information & Management Platform</span>
      </div>
    </div>
  <div class="dashboard-editor-container">
    <el-row :gutter="40" class="panel-group">
      <el-col :xs="12" :sm="12" :lg="6" class="card-panel-col">
        <div class="card-panel">
          <div class="card-panel-icon-wrapper icon-people">
            <svg-icon icon-class="peoples" class-name="card-panel-icon" />
          </div>
          <div class="card-panel-description">
            <div class="card-panel-text">累计报名队伍</div>
            <div class="card-panel-num">{{ stats.totalRegs }}</div>
          </div>
        </div>
      </el-col>
      <el-col :xs="12" :sm="12" :lg="6" class="card-panel-col">
        <div class="card-panel">
          <div class="card-panel-icon-wrapper icon-message">
            <svg-icon icon-class="form" class-name="card-panel-icon" />
          </div>
          <div class="card-panel-description">
            <div class="card-panel-text">发布竞赛总数</div>
            <div class="card-panel-num">{{ stats.totalComps }}</div>
          </div>
        </div>
      </el-col>
      <el-col :xs="12" :sm="12" :lg="6" class="card-panel-col">
        <div class="card-panel">
          <div class="card-panel-icon-wrapper icon-money">
            <svg-icon icon-class="message" class-name="card-panel-icon" />
          </div>
          <div class="card-panel-description">
            <div class="card-panel-text">社区讨论热度</div>
            <div class="card-panel-num">{{ stats.totalDiscussions }}</div>
          </div>
        </div>
      </el-col>
      <el-col :xs="12" :sm="12" :lg="6" class="card-panel-col">
        <div class="card-panel">
          <div class="card-panel-icon-wrapper icon-shopping">
            <svg-icon icon-class="chart" class-name="card-panel-icon" />
          </div>
          <div class="card-panel-description">
            <div class="card-panel-text">已公布成绩数</div>
            <div class="card-panel-num">{{ stats.totalScores }}</div>
          </div>
        </div>
      </el-col>
    </el-row>

    <el-row :gutter="32">
      <el-col :xs="24" :sm="24" :lg="16">
        <div class="chart-wrapper" v-loading="loading">
          <div class="chart-title">热门赛事报名队伍排行 (TOP 5)</div>
          <div ref="barChartRef" style="height: 350px;" />
        </div>
      </el-col>
      <el-col :xs="24" :sm="24" :lg="8">
        <div class="chart-wrapper" v-loading="loading">
          <div class="chart-title">赛事级别分布占比</div>
          <div ref="pieChartRef" style="height: 350px;" />
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script setup name="Index">
import { ref, reactive, onMounted, nextTick, onBeforeUnmount } from 'vue';
import * as echarts from 'echarts';

// 引入现有API
import { listCompetition } from "@/api/system/competition";
import { listRegistration } from "@/api/system/registration";
import { listDiscussion } from "@/api/system/discussion";
import { listScore } from "@/api/system/score";

const barChartRef = ref(null);
const pieChartRef = ref(null);
let barChart = null;
let pieChart = null;

const loading = ref(true);

// 核心指标数据
const stats = reactive({
  totalComps: 0,
  totalRegs: 0,
  totalDiscussions: 0,
  totalScores: 0
});

onMounted(() => {
  initDashboardData();
  // 监听窗口大小变化，自适应图表
  window.addEventListener('resize', handleResize);
});

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize);
  if (barChart) barChart.dispose();
  if (pieChart) pieChart.dispose();
});

function handleResize() {
  if (barChart) barChart.resize();
  if (pieChart) pieChart.resize();
}

/** 初始化面板数据 */
async function initDashboardData() {
  loading.value = true;
  try {
    // 1. 并发请求各模块全量数据（毕设场景下允许使用大pageSize统计）
    const [compRes, regRes, discRes, scoreRes] = await Promise.all([
      listCompetition({ pageNum: 1, pageSize: 1000 }),
      listRegistration({ pageNum: 1, pageSize: 2000 }),
      listDiscussion({ pageNum: 1, pageSize: 1000 }),
      listScore({ pageNum: 1, pageSize: 2000 })
    ]);

    // 2. 填充顶部统计卡片
    stats.totalComps = compRes.total || 0;
    stats.totalRegs = regRes.total || 0;
    stats.totalDiscussions = discRes.total || 0;
    stats.totalScores = scoreRes.total || 0;

    // 3. 处理前端聚合逻辑
    processChartData(compRes.rows, regRes.rows);
  } catch (error) {
    console.error("加载大屏数据失败", error);
  } finally {
    loading.value = false;
  }
}

/** 处理并渲染图表数据 */
function processChartData(comps, regs) {
  // --- 柱状图数据处理：计算每个竞赛的报名数量 ---
  const regCountMap = {};
  regs.forEach(reg => {
    regCountMap[reg.compId] = (regCountMap[reg.compId] || 0) + 1;
  });

  const compStats = comps.map(comp => ({
    name: comp.compName,
    value: regCountMap[comp.compId] || 0
  }));

  // 排序并取前5名
  compStats.sort((a, b) => b.value - a.value);
  const top5Comps = compStats.slice(0, 5);

  const barXData = top5Comps.map(item => item.name.length > 10 ? item.name.substring(0, 10) + '...' : item.name); // 名字过长做截断
  const barYData = top5Comps.map(item => item.value);

  // --- 饼图数据处理：计算赛事级别分布 ---
  const levelMap = { '1': '国家级', '2': '省级', '3': '校级' };
  const levelCount = { '国家级': 0, '省级': 0, '校级': 0, '其他': 0 };

  comps.forEach(comp => {
    const levelName = levelMap[comp.compLevel] || '其他';
    levelCount[levelName]++;
  });

  const pieData = Object.keys(levelCount)
  .filter(key => levelCount[key] > 0)
  .map(key => ({ name: key, value: levelCount[key] }));

  // 渲染图表
  nextTick(() => {
    initBarChart(barXData, barYData);
    initPieChart(pieData);
  });
}

/** 渲染柱状图 */
function initBarChart(xData, yData) {
  barChart = echarts.init(barChartRef.value);
  barChart.setOption({
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: [{
      type: 'category',
      data: xData,
      axisTick: { alignWithLabel: true },
      axisLabel: { interval: 0, rotate: 15, color: '#666' }
    }],
    yAxis: [{ type: 'value', minInterval: 1 }],
    series: [{
      name: '报名队伍数',
      type: 'bar',
      barWidth: '40%',
      data: yData,
      itemStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: '#83bff6' },
          { offset: 0.5, color: '#188df0' },
          { offset: 1, color: '#188df0' }
        ]),
        borderRadius: [4, 4, 0, 0]
      }
    }]
  });
}

/** 渲染饼图 */
function initPieChart(data) {
  pieChart = echarts.init(pieChartRef.value);
  pieChart.setOption({
    tooltip: { trigger: 'item', formatter: '{a} <br/>{b} : {c} ({d}%)' },
    legend: { bottom: '10', left: 'center' },
    series: [
      {
        name: '赛事级别',
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        itemStyle: { borderRadius: 10, borderColor: '#fff', borderWidth: 2 },
        label: { show: false, position: 'center' },
        emphasis: {
          label: { show: true, fontSize: '20', fontWeight: 'bold' }
        },
        labelLine: { show: false },
        data: data,
        color: ['#409EFF', '#67C23A', '#909399', '#E6A23C']
      }
    ]
  });
}
</script>

<style scoped lang="scss">
.dashboard-editor-container {
  padding: 32px;
  background-color: #f0f2f5;
  min-height: calc(100vh - 84px);

  .chart-wrapper {
    background: #fff;
    padding: 16px 16px 0;
    margin-bottom: 32px;
    border-radius: 8px;
    box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);

    .chart-title {
      font-size: 16px;
      color: #333;
      font-weight: bold;
      padding-bottom: 15px;
      border-bottom: 1px solid #eee;
      margin-bottom: 10px;
    }
  }
}

.panel-group {
  margin-top: 18px;

  .card-panel-col {
    margin-bottom: 32px;
  }

  .card-panel {
    height: 108px;
    cursor: pointer;
    font-size: 12px;
    position: relative;
    overflow: hidden;
    color: #666;
    background: #fff;
    box-shadow: 4px 4px 40px rgba(0, 0, 0, .05);
    border-color: rgba(0, 0, 0, .05);
    border-radius: 8px;
    transition: transform 0.3s ease;

    &:hover {
      transform: translateY(-5px);
      .card-panel-icon-wrapper {
        color: #fff;
      }
      .icon-people { background: #40c9c6; }
      .icon-message { background: #36a3f7; }
      .icon-money { background: #f4516c; }
      .icon-shopping { background: #34bfa3; }
    }

    .icon-people { color: #40c9c6; }
    .icon-message { color: #36a3f7; }
    .icon-money { color: #f4516c; }
    .icon-shopping { color: #34bfa3; }

    .card-panel-icon-wrapper {
      float: left;
      margin: 14px 0 0 14px;
      padding: 16px;
      transition: all 0.38s ease-out;
      border-radius: 6px;
    }

    .card-panel-icon {
      float: left;
      font-size: 48px;
    }

    .card-panel-description {
      float: right;
      font-weight: bold;
      margin: 26px;
      margin-left: 0px;

      .card-panel-text {
        line-height: 18px;
        color: #8c8c8c;
        font-size: 14px;
        margin-bottom: 12px;
      }

      .card-panel-num {
        font-size: 24px;
        color: #333;
      }
    }
  }
}
.platform-header {
  padding: 24px 26px;
  background: linear-gradient(135deg, #ffffff 0%, #f8fafc 100%);
  border-bottom: 1px solid #e2e8f0;
  margin-bottom: 24px;
  border-radius: 8px; /* 如果页面非全屏铺满，建议保留圆角 */
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.02);
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.title-wrapper {
  display: flex;
  align-items: center;
  gap: 12px;
}

.accent-mark {
  width: 5px;
  height: 26px;
  background-color: #409eff; /* 建议替换为你的全局主题色，如 var(--el-color-primary) */
  border-radius: 3px;
}

.main-title {
  margin: 0;
  font-size: 26px;
  font-weight: 600;
  color: #1e293b;
  letter-spacing: 1px;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
}

.sub-title {
  margin: 6px 0 0 17px; /* 与主标题的强调线对齐 */
  font-size: 13px;
  color: #64748b;
  font-weight: 400;
  letter-spacing: 0.5px;
}
</style>