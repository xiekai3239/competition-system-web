<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="竞赛名称" prop="compName">
        <el-input
          v-model="queryParams.compName"
          placeholder="请输入竞赛名称"
          clearable
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="竞赛级别" prop="compLevel">
        <el-input
          v-model="queryParams.compLevel"
          placeholder="请输入竞赛级别"
          clearable
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="主办单位" prop="organizer">
        <el-input
          v-model="queryParams.organizer"
          placeholder="请输入主办单位"
          clearable
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="报名开始时间" prop="signStartTime">
        <el-date-picker clearable
          v-model="queryParams.signStartTime"
          type="date"
          value-format="YYYY-MM-DD"
          placeholder="请选择报名开始时间">
        </el-date-picker>
      </el-form-item>
      <el-form-item label="报名截止时间" prop="signEndTime">
        <el-date-picker clearable
          v-model="queryParams.signEndTime"
          type="date"
          value-format="YYYY-MM-DD"
          placeholder="请选择报名截止时间">
        </el-date-picker>
      </el-form-item>
      <el-form-item label="竞赛开始时间" prop="compStartTime">
        <el-date-picker clearable
          v-model="queryParams.compStartTime"
          type="date"
          value-format="YYYY-MM-DD"
          placeholder="请选择竞赛开始时间">
        </el-date-picker>
      </el-form-item>
      <el-form-item label="竞赛结束时间" prop="compEndTime">
        <el-date-picker clearable
          v-model="queryParams.compEndTime"
          type="date"
          value-format="YYYY-MM-DD"
          placeholder="请选择竞赛结束时间">
        </el-date-picker>
      </el-form-item>
      <el-form-item label="附件地址" prop="attachment">
        <el-input
          v-model="queryParams.attachment"
          placeholder="请输入附件地址"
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
          v-hasPermi="['system:competition:add']"
        >新增</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="success"
          plain
          icon="Edit"
          :disabled="single"
          @click="handleUpdate"
          v-hasPermi="['system:competition:edit']"
        >修改</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="danger"
          plain
          icon="Delete"
          :disabled="multiple"
          @click="handleDelete"
          v-hasPermi="['system:competition:remove']"
        >删除</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="Download"
          @click="handleExport"
          v-hasPermi="['system:competition:export']"
        >导出</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="competitionList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="竞赛ID" align="center" prop="compId" />
      <el-table-column label="竞赛名称" align="center" prop="compName" />
      <el-table-column label="竞赛级别" align="center" prop="compLevel" />
      <el-table-column label="竞赛类别" align="center" prop="compType" />
      <el-table-column label="主办单位" align="center" prop="organizer" />
      <el-table-column label="报名开始时间" align="center" prop="signStartTime" width="180">
        <template #default="scope">
          <span>{{ parseTime(scope.row.signStartTime, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="报名截止时间" align="center" prop="signEndTime" width="180">
        <template #default="scope">
          <span>{{ parseTime(scope.row.signEndTime, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="竞赛开始时间" align="center" prop="compStartTime" width="180">
        <template #default="scope">
          <span>{{ parseTime(scope.row.compStartTime, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="竞赛结束时间" align="center" prop="compEndTime" width="180">
        <template #default="scope">
          <span>{{ parseTime(scope.row.compEndTime, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="竞赛详情/通知正文" align="center" prop="content" />
      <el-table-column label="附件地址" align="center" prop="attachment" />
      <el-table-column label="发布状态" align="center" prop="status" />
      <el-table-column label="备注" align="center" prop="remark" />
      <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
        <template #default="scope">
          <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['system:competition:edit']">修改</el-button>
          <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['system:competition:remove']">删除</el-button>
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

    <!-- 添加或修改竞赛信息对话框 -->
    <el-dialog :title="title" v-model="open" width="500px" append-to-body>
      <el-form ref="competitionRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="竞赛名称" prop="compName">
          <el-input v-model="form.compName" placeholder="请输入竞赛名称" />
        </el-form-item>
        <el-form-item label="竞赛级别" prop="compLevel">
          <el-input v-model="form.compLevel" placeholder="请输入竞赛级别" />
        </el-form-item>
        <el-form-item label="主办单位" prop="organizer">
          <el-input v-model="form.organizer" placeholder="请输入主办单位" />
        </el-form-item>
        <el-form-item label="报名开始时间" prop="signStartTime">
          <el-date-picker clearable
            v-model="form.signStartTime"
            type="date"
            value-format="YYYY-MM-DD"
            placeholder="请选择报名开始时间">
          </el-date-picker>
        </el-form-item>
        <el-form-item label="报名截止时间" prop="signEndTime">
          <el-date-picker clearable
            v-model="form.signEndTime"
            type="date"
            value-format="YYYY-MM-DD"
            placeholder="请选择报名截止时间">
          </el-date-picker>
        </el-form-item>
        <el-form-item label="竞赛开始时间" prop="compStartTime">
          <el-date-picker clearable
            v-model="form.compStartTime"
            type="date"
            value-format="YYYY-MM-DD"
            placeholder="请选择竞赛开始时间">
          </el-date-picker>
        </el-form-item>
        <el-form-item label="竞赛结束时间" prop="compEndTime">
          <el-date-picker clearable
            v-model="form.compEndTime"
            type="date"
            value-format="YYYY-MM-DD"
            placeholder="请选择竞赛结束时间">
          </el-date-picker>
        </el-form-item>
        <el-form-item label="竞赛详情/通知正文">
          <editor v-model="form.content" :min-height="192"/>
        </el-form-item>
        <el-form-item label="附件地址" prop="attachment">
          <el-input v-model="form.attachment" placeholder="请输入附件地址" />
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

<script setup name="Competition">
import { listCompetition, getCompetition, delCompetition, addCompetition, updateCompetition } from "@/api/system/competition"

const { proxy } = getCurrentInstance()

const competitionList = ref([])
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
    compName: null,
    compLevel: null,
    compType: null,
    organizer: null,
    signStartTime: null,
    signEndTime: null,
    compStartTime: null,
    compEndTime: null,
    content: null,
    attachment: null,
    status: null,
  },
  rules: {
    compName: [
      { required: true, message: "竞赛名称不能为空", trigger: "blur" }
    ],
  }
})

const { queryParams, form, rules } = toRefs(data)

/** 查询竞赛信息列表 */
function getList() {
  loading.value = true
  listCompetition(queryParams.value).then(response => {
    competitionList.value = response.rows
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
    compId: null,
    compName: null,
    compLevel: null,
    compType: null,
    organizer: null,
    signStartTime: null,
    signEndTime: null,
    compStartTime: null,
    compEndTime: null,
    content: null,
    attachment: null,
    status: null,
    delFlag: null,
    createBy: null,
    createTime: null,
    updateBy: null,
    updateTime: null,
    remark: null
  }
  proxy.resetForm("competitionRef")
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
  ids.value = selection.map(item => item.compId)
  single.value = selection.length != 1
  multiple.value = !selection.length
}

/** 新增按钮操作 */
function handleAdd() {
  reset()
  open.value = true
  title.value = "添加竞赛信息"
}

/** 修改按钮操作 */
function handleUpdate(row) {
  reset()
  const _compId = row.compId || ids.value
  getCompetition(_compId).then(response => {
    form.value = response.data
    open.value = true
    title.value = "修改竞赛信息"
  })
}

/** 提交按钮 */
function submitForm() {
  proxy.$refs["competitionRef"].validate(valid => {
    if (valid) {
      if (form.value.compId != null) {
        updateCompetition(form.value).then(response => {
          proxy.$modal.msgSuccess("修改成功")
          open.value = false
          getList()
        })
      } else {
        addCompetition(form.value).then(response => {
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
  const _compIds = row.compId || ids.value
  proxy.$modal.confirm('是否确认删除竞赛信息编号为"' + _compIds + '"的数据项？').then(function() {
    return delCompetition(_compIds)
  }).then(() => {
    getList()
    proxy.$modal.msgSuccess("删除成功")
  }).catch(() => {})
}

/** 导出按钮操作 */
function handleExport() {
  proxy.download('system/competition/export', {
    ...queryParams.value
  }, `competition_${new Date().getTime()}.xlsx`)
}

getList()
</script>
