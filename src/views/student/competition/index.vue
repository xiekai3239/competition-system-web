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
        <el-input v-model="queryParams.compName" placeholder="请输入关键字" clearable />
      </el-form-item>
      <el-form-item label="赛事级别" prop="compLevel">
        <el-select v-model="queryParams.compLevel" placeholder="请选择级别" clearable>
          <el-option v-for="dict in bus_comp_level" :key="dict.value" :label="dict.label" :value="dict.value" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="getList">检索赛事</el-button>
      </el-form-item>
    </el-form>

    <div class="competition-list" v-loading="loading">
      <el-empty v-if="competitionList.length === 0" description="近期暂无发布的竞赛" />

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
import { ref, reactive, getCurrentInstance } from 'vue';
import { listCompetition } from "@/api/system/competition.js"; // 复用原有的API
import { addRegistration } from "@/api/system/registration.js"; // 复用原有的API

const { proxy } = getCurrentInstance();
const { bus_comp_level } = proxy.useDict('bus_comp_level'); // 引入竞赛级别字典

const competitionList = ref([]);
const loading = ref(true);
const total = ref(0);
const open = ref(false);
const currentComp = ref({});

const data = reactive({
  form: {},
  queryParams: {
    pageNum: 1,
    pageSize: 12,
    compName: null,
    compLevel: null,
    status: '0' // 【关键】：只查询状态为“已发布(0)”的竞赛
  },
  rules: {
    teamName: [{ required: true, message: "团队名称不能为空", trigger: "blur" }],
    memberInfo: [{ required: true, message: "成员信息不能为空", trigger: "blur" }]
  }
});

const { queryParams, form, rules } = toRefs(data);

function getList() {
  loading.value = true;
  listCompetition(queryParams.value).then(response => {
    competitionList.value = response.rows;
    total.value = response.total;
    loading.value = false;
  });
}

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
.hall-title { margin-top: 10px; font-size: 28px; color: #303133; }
.hall-desc { color: #909399; margin-bottom: 20px; }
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