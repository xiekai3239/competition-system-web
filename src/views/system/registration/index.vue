<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="90px">
      <el-form-item label="竞赛ID" prop="compId">
        <el-input v-model="queryParams.compId" placeholder="请输入竞赛ID" clearable @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="团队名称" prop="teamName">
        <el-input v-model="queryParams.teamName" placeholder="请输入团队名称" clearable @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="审核状态" prop="auditStatus">
        <el-select v-model="queryParams.auditStatus" placeholder="请选择审核状态" clearable>
          <el-option v-for="dict in bus_audit_status" :key="dict.value" :label="dict.label" :value="dict.value" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['system:registration:add']">新增</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate" v-hasPermi="['system:registration:edit']">修改</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete" v-hasPermi="['system:registration:remove']">删除</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="warning" plain icon="Download" @click="handleExport" v-hasPermi="['system:registration:export']">导出</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="registrationList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="报名ID" align="center" prop="regId" width="80" />
      <el-table-column label="竞赛ID" align="center" prop="compId" width="80" />
      <el-table-column label="团队名称" align="center" prop="teamName" :show-overflow-tooltip="true" />
      <el-table-column label="指导老师" align="center" prop="teacherName" />
      <el-table-column label="成员信息" align="center" prop="memberInfo" :show-overflow-tooltip="true" />
      <el-table-column label="审核状态" align="center" prop="auditStatus">
        <template #default="scope">
          <dict-tag :options="bus_audit_status" :value="scope.row.auditStatus"/>
        </template>
      </el-table-column>
      <el-table-column label="提交时间" align="center" prop="createTime" width="160">
        <template #default="scope">
          <span>{{ parseTime(scope.row.createTime, '{y}-{m}-{d} {h}:{i}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" class-name="small-padding fixed-width" width="220">
        <template #default="scope">
          <el-button v-if="scope.row.auditStatus === '0'" link type="primary" icon="Stamp" @click="handleAudit(scope.row)" v-hasPermi="['system:registration:edit']">审核</el-button>
          <el-button v-else link type="info" icon="View" @click="handleAudit(scope.row)" v-hasPermi="['system:registration:edit']">复审</el-button>

          <el-button link type="success" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['system:registration:edit']">修改</el-button>
          <el-button link type="danger" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['system:registration:remove']">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination v-show="total>0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />

    <el-dialog :title="title" v-model="open" width="600px" append-to-body>
      <el-form ref="registrationRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="竞赛ID" prop="compId">
          <el-input v-model="form.compId" placeholder="请输入竞赛ID" />
        </el-form-item>
        <el-form-item label="团队名称" prop="teamName">
          <el-input v-model="form.teamName" placeholder="请输入团队名称" />
        </el-form-item>
        <el-form-item label="指导老师" prop="teacherName">
          <el-input v-model="form.teacherName" placeholder="请输入指导老师姓名" />
        </el-form-item>
        <el-form-item label="成员信息" prop="memberInfo">
          <el-input v-model="form.memberInfo" type="textarea" placeholder="请输入团队成员信息" />
        </el-form-item>
        <el-form-item label="报名附件" prop="regFile">
          <file-upload v-model="form.regFile" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitForm">确 定</el-button>
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>

    <el-dialog title="参赛报名审核" v-model="openAudit" width="550px" append-to-body>
      <el-form ref="auditRef" :model="auditForm" :rules="auditRules" label-width="100px">
        <el-descriptions :column="1" border style="margin-bottom: 20px;">
          <el-descriptions-item label="团队名称">{{ auditForm.teamName }}</el-descriptions-item>
          <el-descriptions-item label="指导老师">{{ auditForm.teacherName || '无' }}</el-descriptions-item>
          <el-descriptions-item label="成员信息">{{ auditForm.memberInfo }}</el-descriptions-item>
          <el-descriptions-item label="报名附件">
            <el-link v-if="auditForm.regFile" type="primary" :href="auditForm.regFile" target="_blank" icon="Download">点击下载预览文件</el-link>
            <span v-else style="color: #999;">未上传附件</span>
          </el-descriptions-item>
        </el-descriptions>

        <el-form-item label="审核决议" prop="auditStatus">
          <el-radio-group v-model="auditForm.auditStatus">
            <el-radio v-for="dict in bus_audit_status" :key="dict.value" :label="dict.value" v-show="dict.value !== '0'">{{ dict.label }}</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="反馈意见" prop="auditMsg" v-if="auditForm.auditStatus === '2'">
          <el-input v-model="auditForm.auditMsg" type="textarea" :rows="3" placeholder="请输入驳回原因，该意见将反馈给参赛学生..." />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitAudit">确认审核</el-button>
          <el-button @click="openAudit = false">取 消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="Registration">
import { ref, reactive, getCurrentInstance } from 'vue';
import { listRegistration, getRegistration, delRegistration, addRegistration, updateRegistration } from "@/api/system/registration";

const { proxy } = getCurrentInstance();
const { bus_audit_status } = proxy.useDict('bus_audit_status'); // 引入字典

const registrationList = ref([]);
const open = ref(false);
const openAudit = ref(false); // 审核弹窗状态
const loading = ref(true);
const showSearch = ref(true);
const ids = ref([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);
const title = ref("");

const data = reactive({
  form: {},
  auditForm: {}, // 审核表单数据
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    compId: null,
    userId: null,
    teamName: null,
    teacherName: null,
    auditStatus: null,
  },
  rules: {
    compId: [{ required: true, message: "竞赛ID不能为空", trigger: "blur" }],
    userId: [{ required: true, message: "申报人不能为空", trigger: "blur" }],
    teamName: [{ required: true, message: "团队名称不能为空", trigger: "blur" }],
  },
  auditRules: {
    auditStatus: [{ required: true, message: "请选择审核决议", trigger: "change" }],
    auditMsg: [{ required: true, message: "驳回时必须填写反馈意见", trigger: "blur" }]
  }
});

const { queryParams, form, rules, auditForm, auditRules } = toRefs(data);

/** 查询报名参赛列表 */
function getList() {
  loading.value = true;
  listRegistration(queryParams.value).then(response => {
    registrationList.value = response.rows;
    total.value = response.total;
    loading.value = false;
  });
}

function cancel() {
  open.value = false;
  reset();
}

function reset() {
  form.value = {
    regId: null, compId: null, userId: null, teamName: null, teacherName: null,
    memberInfo: null, regFile: null, auditStatus: null, auditMsg: null
  };
  proxy.resetForm("registrationRef");
}

function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

function resetQuery() {
  proxy.resetForm("queryRef");
  handleQuery();
}

function handleSelectionChange(selection) {
  ids.value = selection.map(item => item.regId);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
}

function handleAdd() {
  reset();
  open.value = true;
  title.value = "添加报名参赛";
}

function handleUpdate(row) {
  reset();
  const _regId = row.regId || ids.value;
  getRegistration(_regId).then(response => {
    form.value = response.data;
    open.value = true;
    title.value = "修改报名信息";
  });
}

/** 打开审核面板 */
function handleAudit(row) {
  const _regId = row.regId;
  getRegistration(_regId).then(response => {
    auditForm.value = response.data;
    // 如果当前是待审核状态，默认勾选“已通过”提升操作效率
    if(auditForm.value.auditStatus === '0') {
      auditForm.value.auditStatus = '1';
    }
    openAudit.value = true;
  });
}

/** 提交基础表单 */
function submitForm() {
  proxy.$refs["registrationRef"].validate(valid => {
    if (valid) {
      if (form.value.regId != null) {
        updateRegistration(form.value).then(response => {
          proxy.$modal.msgSuccess("修改成功");
          open.value = false;
          getList();
        });
      } else {
        addRegistration(form.value).then(response => {
          proxy.$modal.msgSuccess("新增成功");
          open.value = false;
          getList();
        });
      }
    }
  });
}

/** 提交审核决议 */
function submitAudit() {
  proxy.$refs["auditRef"].validate(valid => {
    if (valid) {
      // 组装要更新的审核字段
      const updateData = {
        regId: auditForm.value.regId,
        auditStatus: auditForm.value.auditStatus,
        auditMsg: auditForm.value.auditStatus === '1' ? '审核通过' : auditForm.value.auditMsg
      };

      updateRegistration(updateData).then(response => {
        proxy.$modal.msgSuccess("审核处理完成");
        openAudit.value = false;
        getList();
      });
    }
  });
}

function handleDelete(row) {
  const _regIds = row.regId || ids.value;
  proxy.$modal.confirm('是否确认删除报名参赛编号为"' + _regIds + '"的数据项？').then(function() {
    return delRegistration(_regIds);
  }).then(() => {
    getList();
    proxy.$modal.msgSuccess("删除成功");
  }).catch(() => {});
}

function handleExport() {
  proxy.download('system/registration/export', {
    ...queryParams.value
  }, `registration_${new Date().getTime()}.xlsx`);
}

getList();
</script>