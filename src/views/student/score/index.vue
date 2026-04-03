<template>
  <div class="app-container">
    <el-row :gutter="20" class="mb20">
      <el-col :span="24">
        <h2 class="page-title"><el-icon><Medal /></el-icon> 我的竞赛成绩</h2>
        <p class="page-desc">天道酬勤，每一份努力都值得被铭记。这里展示了您参与并已正式公布成绩的赛事结果。</p>
      </el-col>
    </el-row>

    <div class="score-list" v-loading="loading">
      <el-empty
          v-if="scoreList.length === 0"
          description="暂无已发布的成绩信息，请耐心等待赛事组委会公布结果。"
          :image-size="150"
      />

      <el-row :gutter="20">
        <el-col :xs="24" :sm="12" :md="8" :lg="6" v-for="(item, index) in scoreList" :key="item.scoreId">
          <el-card
              class="score-card"
              :class="{'is-awarded': item.awardLevel != null && item.awardLevel !== ''}"
              shadow="hover"
          >
            <div class="card-header">
              <div class="comp-icon">
                <el-icon :size="24" color="#E6A23C"><Trophy /></el-icon>
              </div>
              <h3 class="comp-name" :title="getCompName(item.compId)">{{ getCompName(item.compId) }}</h3>
            </div>

            <el-divider border-style="dashed" style="margin: 12px 0;" />

            <div class="card-body">
              <div class="data-item">
                <span class="label">最终得分：</span>
                <span class="value score-text">{{ item.scoreValue != null ? item.scoreValue + ' 分' : '未评分' }}</span>
              </div>
              <div class="data-item">
                <span class="label">队伍排名：</span>
                <span class="value">{{ item.ranking != null ? '第 ' + item.ranking + ' 名' : '--' }}</span>
              </div>
              <div class="data-item">
                <span class="label">获得奖项：</span>
                <span class="value">
                  <dict-tag v-if="item.awardLevel" :options="bus_award_level" :value="item.awardLevel" size="large" />
                  <el-tag v-else type="info" size="large">优秀奖/完赛</el-tag>
                </span>
              </div>
            </div>

            <div class="card-footer" v-if="item.remark">
              <div class="remark-box">
                <el-icon><ChatDotSquare /></el-icon> 评委寄语：{{ item.remark }}
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <pagination
        v-show="total>0"
        :total="total"
        v-model:page="queryParams.pageNum"
        v-model:limit="queryParams.pageSize"
        @pagination="getList"
    />
  </div>
</template>

<script setup name="MyScore">
import { ref, reactive, getCurrentInstance, onMounted } from 'vue';
import { listScore } from "@/api/system/score";
import { listCompetition } from "@/api/system/competition";

const { proxy } = getCurrentInstance();
const { bus_award_level } = proxy.useDict('bus_award_level');

const scoreList = ref([]);
const compMap = ref({}); // 赛事ID -> 名称 映射
const loading = ref(true);
const total = ref(0);

const data = reactive({
  queryParams: {
    pageNum: 1,
    pageSize: 12,
    isPublish: '1' // 【核心业务逻辑】：学生端只允许查询 is_publish 为 1（已发布）的成绩
  }
});

const { queryParams } = toRefs(data);

onMounted(async () => {
  // 先拉取赛事字典，再拉取成绩数据（Frontend Join 模式）
  await initCompMap();
  getList();
});

/** 建立赛事 ID 到 名称 的缓存映射 */
async function initCompMap() {
  try {
    const res = await listCompetition({ pageSize: 1000 });
    res.rows.forEach(comp => {
      compMap.value[comp.compId] = comp.compName;
    });
  } catch (error) {
    console.error("获取赛事字典失败", error);
  }
}

/** 翻译赛事名称 */
function getCompName(compId) {
  return compMap.value[compId] || '未知赛事(ID:' + compId + ')';
}

/** 查询成绩列表 */
function getList() {
  loading.value = true;
  listScore(queryParams.value).then(response => {
    scoreList.value = response.rows;
    total.value = response.total;
    loading.value = false;
  });
}
</script>

<style scoped lang="scss">
.page-title { margin-top: 10px; font-size: 26px; color: #303133; }
.page-desc { color: #909399; margin-bottom: 25px; font-size: 14px; }

.score-card {
  margin-bottom: 20px;
  border-radius: 12px;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;

  &:hover {
    transform: translateY(-5px);
    box-shadow: 0 8px 20px rgba(0,0,0,0.1);
  }

  /* 获奖高亮边框样式 */
  &.is-awarded::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    width: 6px;
    height: 100%;
    background: linear-gradient(to bottom, #F56C6C, #E6A23C);
  }
}

.card-header {
  display: flex;
  align-items: center;
  gap: 10px;

  .comp-icon {
    background: #fdf6ec;
    padding: 8px;
    border-radius: 50%;
    display: flex;
  }

  .comp-name {
    margin: 0;
    font-size: 16px;
    color: #303133;
    font-weight: bold;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
}

.card-body {
  padding: 5px 0;

  .data-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;

    .label { color: #909399; font-size: 14px; }
    .value { color: #303133; font-size: 15px; font-weight: 500; }
    .score-text { color: #F56C6C; font-size: 20px; font-weight: bold; }
  }
}

.card-footer {
  margin-top: 15px;
  background: #f8f8f9;
  padding: 10px;
  border-radius: 6px;

  .remark-box {
    font-size: 13px;
    color: #606266;
    line-height: 1.5;
    display: flex;
    gap: 5px;
  }
}
</style>