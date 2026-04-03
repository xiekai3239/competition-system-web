<template>
  <div class="app-container">
    <el-row :gutter="20" class="mb20">
      <el-col :span="24">
        <h2 class="page-title"><el-icon><DocumentChecked /></el-icon> 我的报名记录</h2>
        <p class="page-desc">追踪您的赛事报名进度，查看管理员审核反馈意见。</p>
      </el-col>
    </el-row>

    <el-form :model="queryParams" ref="queryRef" :inline="true" class="search-form">
      <el-form-item label="团队名称" prop="teamName">
        <el-input v-model="queryParams.teamName" placeholder="请输入团队名称" clearable />
      </el-form-item>
      <el-form-item label="审核状态" prop="auditStatus">
        <el-select v-model="queryParams.auditStatus" placeholder="请选择状态" clearable>
          <el-option v-for="dict in bus_audit_status" :key="dict.value" :label="dict.label" :value="dict.value" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="handleQuery">查询进度</el-button>
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <div class="registration-list" v-loading="loading">
      <el-empty v-if="registrationList.length === 0" description="您还没有报名任何赛事，快去【竞赛大厅】看看吧！" />

      <el-row :gutter="20">
        <el-col :xs="24" :sm="12" :md="8" :lg="8" v-for="item in registrationList" :key="item.regId">
          <el-card class="reg-card" shadow="hover">
            <div class="reg-header">
              <h3 class="team-name">{{ item.teamName }}</h3>
              <dict-tag :options="bus_audit_status" :value="item.auditStatus" class="status-tag"/>
            </div>

            <div class="reg-body">
              <p class="comp-title"><el-icon><Trophy /></el-icon> 赛事：{{ getCompName(item.compId) }}</p>
              <p><el-icon><User /></el-icon> 指导老师：{{ item.teacherName || '无' }}</p>
              <p><el-icon><Clock /></el-icon> 提交时间：{{ parseTime(item.createTime, '{y}-{m}-{d} {h}:{i}') }}</p>

              <el-alert
                  v-if="item.auditStatus === '2' && item.auditMsg"
                  :title="'驳回原因：' + item.auditMsg"
                  type="error"
                  show-icon
                  :closable="false"
                  class="reject-alert"
              />
            </div>

            <div class="reg-footer">
              <el-button type="primary" link @click="handleView(item)">查看填报详情 <el-icon><ArrowRight /></el-icon></el-button>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <pagination v-show="total>0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />

    <el-drawer :title="'报名详情 - ' + currentReg.teamName" v-model="openView" width="500px" direction="rtl">
      <div class="drawer-content">
        <el-descriptions :column="1" border>
          <el-descriptions-item label="赛事名称">{{ getCompName(currentReg.compId) }}</el-descriptions-item>
          <el-descriptions-item label="团队名称">{{ currentReg.teamName }}</el-descriptions-item>
          <el-descriptions-item label="指导老师">{{ currentReg.teacherName || '无' }}</el-descriptions-item>
          <el-descriptions-item label="成员信息">{{ currentReg.memberInfo }}</el-descriptions-item>
          <el-descriptions-item label="提交时间">{{ currentReg.createTime }}</el-descriptions-item>
          <el-descriptions-item label="审核状态">
            <dict-tag :options="bus_audit_status" :value="currentReg.auditStatus" />
          </el-descriptions-item>
          <el-descriptions-item label="审核意见" v-if="currentReg.auditMsg">
            <span style="color: #F56C6C; font-weight: bold;">{{ currentReg.auditMsg }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="报名附件">
            <el-link v-if="currentReg.regFile" type="primary" :href="currentReg.regFile" target="_blank" icon="Download">点击下载/查看附件</el-link>
            <span v-else>未上传附件</span>
          </el-descriptions-item>
        </el-descriptions>
      </div>
    </el-drawer>
  </div>
</template>

<script setup name="MyRegistration">
import { ref, reactive, getCurrentInstance, onMounted } from 'vue';
import { listRegistration } from "@/api/system/registration";
import { listCompetition } from "@/api/system/competition";

const { proxy } = getCurrentInstance();
const { bus_audit_status } = proxy.useDict('bus_audit_status');

const registrationList = ref([]);
const compMap = ref({}); // 用于缓存赛事ID到名称的映射
const loading = ref(true);
const total = ref(0);
const openView = ref(false);
const currentReg = ref({});

const data = reactive({
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    teamName: null,
    auditStatus: null
  }
});

const { queryParams } = toRefs(data);

/** 初始化挂载 */
onMounted(async () => {
  // 核心逻辑：先拉取所有赛事的列表，建立 ID -> Name 的映射表
  await initCompMap();
  // 然后再拉取用户的报名记录
  getList();
});

/** 建立赛事 ID 到 名称 的缓存映射 */
async function initCompMap() {
  try {
    // 查出所有赛事（不受分页限制，实际开发中可用专用接口，此处简写）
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

/** 查询报名记录列表 */
function getList() {
  loading.value = true;
  listRegistration(queryParams.value).then(response => {
    registrationList.value = response.rows;
    total.value = response.total;
    loading.value = false;
  });
}

/** 搜索按钮操作 */
function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

/** 重置按钮操作 */
function resetQuery() {
  proxy.resetForm("queryRef");
  handleQuery();
}

/** 查看详情操作 */
function handleView(row) {
  currentReg.value = row;
  openView.value = true;
}
</script>

<style scoped lang="scss">
.page-title { margin-top: 10px; font-size: 24px; color: #303133; }
.page-desc { color: #909399; margin-bottom: 20px; font-size: 14px; }
.search-form { background: #f8f8f9; padding: 15px 15px 0 15px; border-radius: 8px; margin-bottom: 20px; }

.reg-card {
  margin-bottom: 20px;
  border-radius: 8px;
  border-left: 4px solid #409EFF; /* 左侧边框高亮增加设计感 */
  transition: all 0.3s;
  &:hover { box-shadow: 0 6px 16px rgba(0,0,0,0.1); }
}

.reg-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid #ebeef5;
  padding-bottom: 12px;
  margin-bottom: 12px;

  .team-name {
    margin: 0;
    font-size: 18px;
    color: #303133;
    font-weight: bold;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
}

.reg-body {
  p { margin: 8px 0; color: #606266; font-size: 14px; display: flex; align-items: center; gap: 6px; }
  .comp-title { color: #303133; font-weight: 500; }
  .reject-alert { margin-top: 10px; padding: 5px 10px; }
}

.reg-footer {
  margin-top: 15px;
  text-align: right;
  border-top: 1px dashed #ebeef5;
  padding-top: 10px;
}

.drawer-content {
  padding: 20px;
}
</style>