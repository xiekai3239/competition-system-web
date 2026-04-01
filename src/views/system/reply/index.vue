<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="帖子ID" prop="postId">
        <el-input
          v-model="queryParams.postId"
          placeholder="请输入帖子ID"
          clearable
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="父回复ID" prop="parentId">
        <el-input
          v-model="queryParams.parentId"
          placeholder="请输入父回复ID"
          clearable
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="回复人ID" prop="userId">
        <el-input
          v-model="queryParams.userId"
          placeholder="请输入回复人ID"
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
          v-hasPermi="['system:reply:add']"
        >新增</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="success"
          plain
          icon="Edit"
          :disabled="single"
          @click="handleUpdate"
          v-hasPermi="['system:reply:edit']"
        >修改</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="danger"
          plain
          icon="Delete"
          :disabled="multiple"
          @click="handleDelete"
          v-hasPermi="['system:reply:remove']"
        >删除</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="Download"
          @click="handleExport"
          v-hasPermi="['system:reply:export']"
        >导出</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="replyList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="回复ID" align="center" prop="replyId" />
      <el-table-column label="帖子ID" align="center" prop="postId" />
      <el-table-column label="父回复ID" align="center" prop="parentId" />
      <el-table-column label="回复人ID" align="center" prop="userId" />
      <el-table-column label="回复内容" align="center" prop="content" />
      <el-table-column label="状态" align="center" prop="status" />
      <el-table-column label="备注" align="center" prop="remark" />
      <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
        <template #default="scope">
          <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['system:reply:edit']">修改</el-button>
          <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['system:reply:remove']">删除</el-button>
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

    <!-- 添加或修改在线讨论回复对话框 -->
    <el-dialog :title="title" v-model="open" width="500px" append-to-body>
      <el-form ref="replyRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="帖子ID" prop="postId">
          <el-input v-model="form.postId" placeholder="请输入帖子ID" />
        </el-form-item>
        <el-form-item label="父回复ID" prop="parentId">
          <el-input v-model="form.parentId" placeholder="请输入父回复ID" />
        </el-form-item>
        <el-form-item label="回复人ID" prop="userId">
          <el-input v-model="form.userId" placeholder="请输入回复人ID" />
        </el-form-item>
        <el-form-item label="回复内容">
          <editor v-model="form.content" :min-height="192"/>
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

<script setup name="Reply">
import { listReply, getReply, delReply, addReply, updateReply } from "@/api/system/reply"

const { proxy } = getCurrentInstance()

const replyList = ref([])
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
    postId: null,
    parentId: null,
    userId: null,
    content: null,
    status: null,
  },
  rules: {
    postId: [
      { required: true, message: "帖子ID不能为空", trigger: "blur" }
    ],
    userId: [
      { required: true, message: "回复人ID不能为空", trigger: "blur" }
    ],
    content: [
      { required: true, message: "回复内容不能为空", trigger: "blur" }
    ],
  }
})

const { queryParams, form, rules } = toRefs(data)

/** 查询在线讨论回复列表 */
function getList() {
  loading.value = true
  listReply(queryParams.value).then(response => {
    replyList.value = response.rows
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
    replyId: null,
    postId: null,
    parentId: null,
    userId: null,
    content: null,
    status: null,
    delFlag: null,
    createBy: null,
    createTime: null,
    updateBy: null,
    updateTime: null,
    remark: null
  }
  proxy.resetForm("replyRef")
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
  ids.value = selection.map(item => item.replyId)
  single.value = selection.length != 1
  multiple.value = !selection.length
}

/** 新增按钮操作 */
function handleAdd() {
  reset()
  open.value = true
  title.value = "添加在线讨论回复"
}

/** 修改按钮操作 */
function handleUpdate(row) {
  reset()
  const _replyId = row.replyId || ids.value
  getReply(_replyId).then(response => {
    form.value = response.data
    open.value = true
    title.value = "修改在线讨论回复"
  })
}

/** 提交按钮 */
function submitForm() {
  proxy.$refs["replyRef"].validate(valid => {
    if (valid) {
      if (form.value.replyId != null) {
        updateReply(form.value).then(response => {
          proxy.$modal.msgSuccess("修改成功")
          open.value = false
          getList()
        })
      } else {
        addReply(form.value).then(response => {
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
  const _replyIds = row.replyId || ids.value
  proxy.$modal.confirm('是否确认删除在线讨论回复编号为"' + _replyIds + '"的数据项？').then(function() {
    return delReply(_replyIds)
  }).then(() => {
    getList()
    proxy.$modal.msgSuccess("删除成功")
  }).catch(() => {})
}

/** 导出按钮操作 */
function handleExport() {
  proxy.download('system/reply/export', {
    ...queryParams.value
  }, `reply_${new Date().getTime()}.xlsx`)
}

getList()
</script>
