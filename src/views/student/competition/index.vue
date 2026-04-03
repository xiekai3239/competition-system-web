<template>
  <div class="app-container">
    <el-row :gutter="20">
      <el-col :span="24">
        <h2 class="hall-title"><el-icon><Trophy /></el-icon> 竞赛大厅</h2>
        <p class="hall-desc">发现最新赛事，展示你的才华，与全校精英同台竞技。</p>
      </el-col>
    </el-row>

    <el-form :model="queryParams" ref="queryRef" :inline="true" class="search-form">
      <el-form-item label="竞赛名称" prop="compName">
        <el-input v-model="queryParams.compName" placeholder="请输入关键字" clearable @keyup.enter="getList" />
      </el-form-item>
      <el-form-item label="赛事级别" prop="compLevel">
        <el-select v-model="queryParams.compLevel" placeholder="请选择级别" clearable @change="getList">
          <el-option v-for="dict in bus_comp_level" :key="dict.value" :label="dict.label" :value="dict.value" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="getList">检索赛事</el-button>
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <div class="competition-list" v-loading="loading">
      <el-empty v-if="competitionList.length === 0" description="该分类下近期暂无发布的竞赛" />

      <el-row :gutter="20">
        <el-col :xs="24" :sm="12" :md="8" :lg="6" v-for="item in competitionList" :key="item.compId">
          <el-card class="comp-card" shadow="hover">
            <div class="comp-header">
              <dict-tag :options="bus_comp_level" :value="item.compLevel" class="level-tag"/>
              <h3 class="comp-name" :title="item.compName">{{ item.compName }}</h3>
            </div>
            <div class="comp-body">
              <p><el-icon><Calendar /></el-icon> 报名截止: {{ parseTime(item.signEndTime, '{y}-{m}-{d}') }}</p>
              <p><el-icon><OfficeBuilding /></el-icon> 主办方: {{ item.organizer }}</p>
            </div>
            <div class="comp-footer">
              <el-button type="primary" plain @click="handleApply(item)" class="apply-btn">立即报名</el-button>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <pagination v-show="total>0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />

    <el-dialog :title="'报名赛事：' + currentComp.compName" v-model="open" width="600px" append-to-body>
      <el-form ref="regRef" :model="form" :rules="rules" label-width="100px">
        <el-alert title="请如实填写团队及指导老师信息，提交后将由管理员审核。" type="info" show-icon style="margin-bottom: 20px;" />
        <el-form-item label="团队名称" prop="teamName">
          <el-input v-model="form.teamName" placeholder="请输入团队名称" />
        </el-form-item>
        <el-form-item label="指导老师" prop="teacherName">
          <el-input v-model="form.teacherName" placeholder="请输入指导老师姓名(选填)" />
        </el-form-item>
        <el-form-item label="成员信息" prop="memberInfo">
          <el-input v-model="form.memberInfo" type="textarea" placeholder="例：张三(队长, 计科221), 李四(队员, 软工221)" :rows="3" />
        </el-form-item>
        <el-form-item label="报名附件" prop="regFile">
          <file-upload
              v-model="form.regFile"
              :limit="1"
              :file-size="20"
              :file-type="['pdf', 'doc', 'docx', 'zip', 'rar']"
              placeholder="请上传报名表或相关作品附件"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitApply">确认提交</el-button>
          <el-button @click="open = false">取 消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="CompetitionHall">
import { ref, reactive, toRefs, getCurrentInstance } from 'vue';
import { listCompetition } from "@/api/system/competition.js";
import { addRegistration } from "@/api/system/registration.js";

const { proxy } = getCurrentInstance();
// 引入赛事级别和赛事类别的字典
const { bus_comp_level, bus_comp_category } = proxy.useDict('bus_comp_level', 'bus_comp_category');

const competitionList = ref([]);
const loading = ref(true);
const total = ref(0);
const open = ref(false);
const currentComp = ref({});
const activeCategory = ref('all');

const data = reactive({
  form: {},
  queryParams: {
    pageNum: 1,
    pageSize: 12,
    compName: null,
    compLevel: null,
    compCategory: null, // 类别查询参数
    status: '0' // 状态为“已发布(0)”的竞赛
  },
  rules: {
    teamName: [{ required: true, message: "团队名称不能为空", trigger: "blur" }],
    memberInfo: [{ required: true, message: "成员信息不能为空", trigger: "blur" }]
  }
});

const { queryParams, form, rules } = toRefs(data);

/** 分类 Tab 切换事件 */
function handleCategoryChange(tab) {
  queryParams.value.compCategory = tab.paneName === 'all' ? null : tab.paneName;
  queryParams.value.pageNum = 1; // 重置页码
  getList();
}

/** 查询列表 */
function getList() {
  loading.value = true;
  listCompetition(queryParams.value).then(response => {
    competitionList.value = response.rows;
    total.value = response.total;
    loading.value = false;
  });
}

/** 重置按钮操作 */
function resetQuery() {
  proxy.resetForm("queryRef");
  activeCategory.value = 'all';
  queryParams.value.compCategory = null;
  queryParams.value.pageNum = 1;
  getList();
}

/** 打开报名弹窗 */
function handleApply(comp) {
  currentComp.value = comp;
  form.value = {
    compId: comp.compId,
    teamName: null,
    teacherName: null,
    memberInfo: null,
    regFile: null
  };
  open.value = true;
}

/** 提交报名请求 */
function submitApply() {
  proxy.$refs["regRef"].validate(valid => {
    if (valid) {
      addRegistration(form.value).then(response => {
        proxy.$modal.msgSuccess("报名成功，请在【我的报名】中查看审核进度");
        open.value = false;
      });
    }
  });
}

getList();
</script>

<style scoped lang="scss">
/* --- 平台头部专属样式 --- */
.hall-title { margin-top: 10px; font-size: 28px; color: #303133; }
.hall-desc { color: #909399; margin-bottom: 20px; }
.platform-header {
  padding: 24px 32px;
  background: linear-gradient(135deg, #ffffff 0%, #f8fafc 100%);
  border-bottom: 1px solid #e2e8f0;
  margin-bottom: 24px;
  border-radius: 8px;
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
  background-color: var(--el-color-primary, #409eff);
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
  margin: 6px 0 0 17px;
  font-size: 13px;
  color: #64748b;
  font-weight: 400;
  letter-spacing: 0.5px;
}

/* --- 分类导航样式 --- */
.category-nav {
  margin-bottom: 20px;
  background-color: #fff;
  padding: 0 10px;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.02);

  :deep(.el-tabs__nav-wrap::after) {
    height: 1px;
    background-color: #f0f2f5;
  }
  :deep(.el-tabs__item) {
    font-size: 16px;
    height: 50px;
    line-height: 50px;
    padding: 0 25px;
  }
  :deep(.el-tabs__item.is-active) {
    font-weight: bold;
  }
}

/* --- 原有查询区域及卡片样式 --- */
.search-form { background: #f8f8f9; padding: 15px; border-radius: 8px; margin-bottom: 20px; }
.comp-card {
  margin-bottom: 20px; border-radius: 10px; transition: transform 0.3s;
  &:hover { transform: translateY(-5px); }
}
.comp-header {
  border-bottom: 1px solid #ebeef5; padding-bottom: 10px; margin-bottom: 10px;
  .comp-name { font-size: 16px; margin: 10px 0 0 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: #303133; }
}
.comp-body p { color: #606266; font-size: 14px; margin: 8px 0; display: flex; align-items: center; gap: 5px; }
.comp-footer { margin-top: 15px; text-align: center; }
.apply-btn { width: 100%; border-radius: 20px; }
</style>