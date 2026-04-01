<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="竞赛ID" prop="compId">
        <el-input
          v-model="queryParams.compId"
          placeholder="请输入竞赛ID"
          clearable
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="申报人/队长ID" prop="userId">
        <el-input
          v-model="queryParams.userId"
          placeholder="请输入申报人/队长ID"
          clearable
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="团队名称" prop="teamName">
        <el-input
          v-model="queryParams.teamName"
          placeholder="请输入团队名称"
          clearable
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="指导老师姓名" prop="teacherName">
        <el-input
          v-model="queryParams.teacherName"
          placeholder="请输入指导老师姓名"
          clearable
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="审核反馈意见" prop="auditMsg">
        <el-input
          v-model="queryParams.auditMsg"
          placeholder="请输入审核反馈意见"
          clearable
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="Plus"
          @click="handleAdd"
          v-hasPermi="['system:registration:add']"
        >新增</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="success"
          plain
          icon="Edit"
          :disabled="single"
          @click="handleUpdate"
          v-hasPermi="['system:registration:edit']"
        >修改</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="danger"
          plain
          icon="Delete"
          :disabled="multiple"
          @click="handleDelete"
          v-hasPermi="['system:registration:remove']"
        >删除</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="Download"
          @click="handleExport"
          v-hasPermi="['system:registration:export']"
        >导出</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="registrationList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="报名ID" align="center" prop="regId" />
      <el-table-column label="竞赛ID" align="center" prop="compId" />
      <el-table-column label="申报人/队长ID" align="center" prop="userId" />
      <el-table-column label="团队名称" align="center" prop="teamName" />
      <el-table-column label="指导老师姓名" align="center" prop="teacherName" />
      <el-table-column label="团队成员信息" align="center" prop="memberInfo" />
      <el-table-column label="报名附件/作品文件地址" align="center" prop="regFile" />
      <el-table-column label="审核状态" align="center" prop="auditStatus" />
      <el-table-column label="审核反馈意见" align="center" prop="auditMsg" />
      <el-table-column label="状态" align="center" prop="status" />
      <el-table-column label="备注" align="center" prop="remark" />
      <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
        <template #default="scope">
          <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['system:registration:edit']">修改</el-button>
          <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['system:registration:remove']">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    
    <pagination
      v-show="total>0"
      :total="total"
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />

    <!-- 添加或修改报名参赛对话框 -->
    <el-dialog :title="title" v-model="open" width="500px" append-to-body>
      <el-form ref="registrationRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="竞赛ID" prop="compId">
          <el-input v-model="form.compId" placeholder="请输入竞赛ID" />
        </el-form-item>
        <el-form-item label="申报人/队长ID" prop="userId">
          <el-input v-model="form.userId" placeholder="请输入申报人/队长ID" />
        </el-form-item>
        <el-form-item label="团队名称" prop="teamName">
          <el-input v-model="form.teamName" placeholder="请输入团队名称" />
        </el-form-item>
        <el-form-item label="指导老师姓名" prop="teacherName">
          <el-input v-model="form.teacherName" placeholder="请输入指导老师姓名" />
        </el-form-item>
        <el-form-item label="团队成员信息" prop="memberInfo">
          <el-input v-model="form.memberInfo" type="textarea" placeholder="请输入内容" />
        </el-form-item>
        <el-form-item label="报名附件/作品文件地址" prop="regFile">
          <file-upload v-model="form.regFile"/>
        </el-form-item>
        <el-form-item label="审核反馈意见" prop="auditMsg">
          <el-input v-model="form.auditMsg" placeholder="请输入审核反馈意见" />
        </el-form-item>
        <el-form-item label="删除标志" prop="delFlag">
          <el-input v-model="form.delFlag" placeholder="请输入删除标志" />
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark" type="textarea" placeholder="请输入内容" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitForm">确 定</el-button>
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="Registration">
import { listRegistration, getRegistration, delRegistration, addRegistration, updateRegistration } from "@/api/system/registration"

const { proxy } = getCurrentInstance()

const registrationList = ref([])
const open = ref(false)
const loading = ref(true)
const showSearch = ref(true)
const ids = ref([])
const single = ref(true)
const multiple = ref(true)
const total = ref(0)
const title = ref("")

const data = reactive({
  form: {},
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    compId: null,
    userId: null,
    teamName: null,
    teacherName: null,
    memberInfo: null,
    regFile: null,
    auditStatus: null,
    auditMsg: null,
    status: null,
  },
  rules: {
    compId: [
      { required: true, message: "竞赛ID不能为空", trigger: "blur" }
    ],
    userId: [
      { required: true, message: "申报人/队长ID不能为空", trigger: "blur" }
    ],
    teamName: [
      { required: true, message: "团队名称不能为空", trigger: "blur" }
    ],
  }
})

const { queryParams, form, rules } = toRefs(data)

/** 查询报名参赛列表 */
function getList() {
  loading.value = true
  listRegistration(queryParams.value).then(response => {
    registrationList.value = response.rows
    total.value = response.total
    loading.value = false
  })
}

// 取消按钮
function cancel() {
  open.value = false
  reset()
}

// 表单重置
function reset() {
  form.value = {
    regId: null,
    compId: null,
    userId: null,
    teamName: null,
    teacherName: null,
    memberInfo: null,
    regFile: null,
    auditStatus: null,
    auditMsg: null,
    status: null,
    delFlag: null,
    createBy: null,
    createTime: null,
    updateBy: null,
    updateTime: null,
    remark: null
  }
  proxy.resetForm("registrationRef")
}

/** 搜索按钮操作 */
function handleQuery() {
  queryParams.value.pageNum = 1
  getList()
}

/** 重置按钮操作 */
function resetQuery() {
  proxy.resetForm("queryRef")
  handleQuery()
}

// 多选框选中数据
function handleSelectionChange(selection) {
  ids.value = selection.map(item => item.regId)
  single.value = selection.length != 1
  multiple.value = !selection.length
}

/** 新增按钮操作 */
function handleAdd() {
  reset()
  open.value = true
  title.value = "添加报名参赛"
}

/** 修改按钮操作 */
function handleUpdate(row) {
  reset()
  const _regId = row.regId || ids.value
  getRegistration(_regId).then(response => {
    form.value = response.data
    open.value = true
    title.value = "修改报名参赛"
  })
}

/** 提交按钮 */
function submitForm() {
  proxy.$refs["registrationRef"].validate(valid => {
    if (valid) {
      if (form.value.regId != null) {
        updateRegistration(form.value).then(response => {
          proxy.$modal.msgSuccess("修改成功")
          open.value = false
          getList()
        })
      } else {
        addRegistration(form.value).then(response => {
          proxy.$modal.msgSuccess("新增成功")
          open.value = false
          getList()
        })
      }
    }
  })
}

/** 删除按钮操作 */
function handleDelete(row) {
  const _regIds = row.regId || ids.value
  proxy.$modal.confirm('是否确认删除报名参赛编号为"' + _regIds + '"的数据项？').then(function() {
    return delRegistration(_regIds)
  }).then(() => {
    getList()
    proxy.$modal.msgSuccess("删除成功")
  }).catch(() => {})
}

/** 导出按钮操作 */
function handleExport() {
  proxy.download('system/registration/export', {
    ...queryParams.value
  }, `registration_${new Date().getTime()}.xlsx`)
}

getList()
</script>
