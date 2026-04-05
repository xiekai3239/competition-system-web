<template>
  <div class="app-container publish-bg">
    <div class="publish-header">
      <div class="title-wrapper">
        <div class="accent-mark"></div>
        <h1 class="main-title">赛事成绩与荣誉公示</h1>
      </div>
      <div class="sub-title">
        <span>Competition Results & Honor Roll</span>
      </div>
    </div>

    <el-card shadow="never" class="search-card">
      <el-form :model="queryParams" ref="queryRef" :inline="true" label-width="80px">
        <el-form-item label="竞赛名称" prop="compName">
          <el-input
              v-model="queryParams.compName"
              placeholder="支持输入赛事全称或关键字"
              clearable
              style="width: 240px"
              @keyup.enter="handleQuery"
          >
            <template #prefix><el-icon><Trophy /></el-icon></template>
          </el-input>
        </el-form-item>
        <el-form-item label="队伍名称" prop="teamName">
          <el-input
              v-model="queryParams.teamName"
              placeholder="请输入参赛队伍或个人名称"
              clearable
              style="width: 240px"
              @keyup.enter="handleQuery"
          >
            <template #prefix><el-icon><User /></el-icon></template>
          </el-input>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="Search" @click="handleQuery" round>检索荣誉</el-button>
          <el-button icon="Refresh" @click="resetQuery" round>重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <div v-loading="loading" class="result-container">
      <el-empty v-if="groupedScores.length === 0" description="未检索到相关成绩或暂无公示信息" />

      <el-row :gutter="24">
        <el-col :xs="24" :sm="24" :md="12" :xl="8" v-for="(group, index) in groupedScores" :key="index" class="mb-24">
          <el-card class="competition-card" shadow="hover">
            <template #header>
              <div class="card-header">
                <div class="comp-title-area">
                  <el-icon class="title-icon"><Medal /></el-icon>
                  <span class="comp-title" :title="group.compName">{{ group.compName }}</span>
                </div>
                <el-tag size="small" type="info" round>共 {{ group.records.length }} 队</el-tag>
              </div>
            </template>

            <el-table
                :data="group.records"
                style="width: 100%"
                size="small"
                :row-class-name="tableRowClassName"
            >
              <el-table-column label="排名" width="65" align="center">
                <template #default="scope">
                  <span :class="['rank-badge', `rank-${scope.row.ranking || 99}`]">
                    {{ scope.row.ranking || '-' }}
                  </span>
                </template>
              </el-table-column>

              <el-table-column label="参赛队伍/个人" prop="teamName" min-width="120" show-overflow-tooltip>
                <template #default="scope">
                  <span class="team-name">{{ scope.row.teamName || `报名号:${scope.row.regId}` }}</span>
                </template>
              </el-table-column>

              <el-table-column label="分数" prop="scoreValue" width="60" align="center">
                <template #default="scope">
                  <span class="score-text">{{ scope.row.scoreValue || '-' }}</span>
                </template>
              </el-table-column>

              <el-table-column label="获奖级别" prop="awardLevel" min-width="90" align="center">
                <template #default="scope">
                  <el-tag :type="getAwardTagType(scope.row.awardLevel)" size="small" effect="dark">
                    {{ scope.row.awardLevel || '优秀奖' }}
                  </el-tag>
                </template>
              </el-table-column>
            </el-table>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <div class="pagination-wrapper">
      <pagination
          v-show="total > 0"
          :total="total"
          v-model:page="queryParams.pageNum"
          v-model:limit="queryParams.pageSize"
          @pagination="getList"
      />
    </div>
  </div>
</template>

<script setup name="ScorePublish">
import { ref, reactive, toRefs, computed, onMounted, getCurrentInstance } from "vue"
import { listScore } from "@/api/system/score"

const { proxy } = getCurrentInstance()

const scoreList = ref([])
const loading = ref(true)
const total = ref(0)

const data = reactive({
  queryParams: {
    pageNum: 1,
    pageSize: 30, // 建议调大分页，因为前端会进行分组
    compName: null, // 改为名称搜索
    teamName: null, // 改为队伍名称搜索
    isPublish: "1"  // 强制只查已发布的数据
  }
})

const { queryParams } = toRefs(data)

/** * 核心逻辑：将扁平的成绩列表按“竞赛名称”进行分组
 */
const groupedScores = computed(() => {
  const groups = {};

  scoreList.value.forEach(item => {
    // 兼容处理：如果后端没传 compName，就用 compId 兜底
    const cName = item.compName || `竞赛活动 (ID:${item.compId})`;

    if (!groups[cName]) {
      groups[cName] = {
        compName: cName,
        records: []
      };
    }
    groups[cName].records.push(item);
  });

  // 对分组后的对象数组进行处理：按竞赛名称排序（可选），且竞赛内部按排名从小到大排序
  return Object.values(groups).map(group => {
    group.records.sort((a, b) => {
      const rankA = a.ranking ? parseInt(a.ranking) : 999;
      const rankB = b.ranking ? parseInt(b.ranking) : 999;
      return rankA - rankB;
    });
    return group;
  });
});

/** 查询已发布的成绩列表 */
function getList() {
  loading.value = true
  listScore(queryParams.value).then(response => {
    scoreList.value = response.rows
    total.value = response.total
    loading.value = false
  })
}

/** 搜索按钮操作 */
function handleQuery() {
  queryParams.value.pageNum = 1
  getList()
}

/** 重置按钮操作 */
function resetQuery() {
  proxy.resetForm("queryRef")
  queryParams.value.isPublish = "1"
  handleQuery()
}

/** 动态渲染前三名的高亮行背景 */
function tableRowClassName({ row }) {
  if (row.ranking === 1 || row.ranking === '1') return 'gold-row';
  if (row.ranking === 2 || row.ranking === '2') return 'silver-row';
  if (row.ranking === 3 || row.ranking === '3') return 'bronze-row';
  return '';
}

/** 根据奖项级别动态渲染 Tag 颜色 */
function getAwardTagType(level) {
  if (!level) return 'info'
  if (level.includes('特等') || level.includes('一等') || level.includes('金')) return 'danger'
  if (level.includes('二等') || level.includes('银')) return 'warning'
  if (level.includes('三等') || level.includes('铜')) return 'success'
  return 'primary'
}

onMounted(() => {
  getList()
})
</script>

<style scoped lang="scss">
.publish-bg {
  background-color: #f1f5f9;
  min-height: calc(100vh - 84px);
  padding: 24px;
}

/* --- 头部样式 --- */
.publish-header {
  padding: 24px 32px;
  background: linear-gradient(135deg, #ffffff 0%, #eef2ff 100%);
  border-radius: 12px;
  margin-bottom: 24px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
}
.title-wrapper {
  display: flex;
  align-items: center;
  gap: 12px;
}
.accent-mark {
  width: 6px;
  height: 28px;
  background-color: #4f46e5;
  border-radius: 4px;
}
.main-title {
  margin: 0;
  font-size: 26px;
  font-weight: 700;
  color: #1e293b;
}
.sub-title {
  margin: 8px 0 0 18px;
  font-size: 14px;
  color: #64748b;
}

/* --- 搜索区域 --- */
.search-card {
  border-radius: 12px;
  border: none;
  margin-bottom: 24px;
  box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1);
}

/* --- 卡片样式 --- */
.mb-24 {
  margin-bottom: 24px;
}
.competition-card {
  border-radius: 12px;
  border: none;
  transition: all 0.3s ease;
  height: 100%;
  display: flex;
  flex-direction: column;

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
  }

  /* 穿透修改 el-card 内部样式确保充满高度 */
  :deep(.el-card__body) {
    flex: 1;
    padding: 10px 20px 20px;
  }
  :deep(.el-card__header) {
    background-color: #f8fafc;
    border-bottom: 1px solid #e2e8f0;
    padding: 15px 20px;
  }
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.comp-title-area {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 80%;
}
.title-icon {
  color: #f59e0b;
  font-size: 20px;
}
.comp-title {
  font-size: 16px;
  font-weight: 600;
  color: #0f172a;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* --- 表格内部样式 --- */
.team-name {
  font-weight: 500;
  color: #334155;
}
.score-text {
  font-family: Monaco, Consolas, monospace;
  font-weight: bold;
  color: #475569;
}

/* 动态排名徽章 */
.rank-badge {
  display: inline-block;
  width: 24px;
  height: 24px;
  line-height: 24px;
  border-radius: 50%;
  background-color: #e2e8f0;
  color: #64748b;
  font-weight: bold;
  font-size: 12px;
}
.rank-1 { background: linear-gradient(135deg, #fde047, #f59e0b); color: white; box-shadow: 0 2px 4px rgba(245,158,11,0.3); }
.rank-2 { background: linear-gradient(135deg, #cbd5e1, #94a3b8); color: white; box-shadow: 0 2px 4px rgba(148,163,184,0.3); }
.rank-3 { background: linear-gradient(135deg, #fed7aa, #ea580c); color: white; box-shadow: 0 2px 4px rgba(234,88,12,0.3); }

/* 高亮表格行 */
:deep(.gold-row) { background-color: #fefce8 !important; }
:deep(.silver-row) { background-color: #f8fafc !important; }
:deep(.bronze-row) { background-color: #fff7ed !important; }

.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
  padding: 20px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1);
}
</style>