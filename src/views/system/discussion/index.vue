<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="所属竞赛ID" prop="compId">
        <el-input
          v-model="queryParams.compId"
          placeholder="请输入所属竞赛ID"
          clearable
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="发帖人ID" prop="userId">
        <el-input
          v-model="queryParams.userId"
          placeholder="请输入发帖人ID"
          clearable
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="讨论标题" prop="title">
        <el-input
          v-model="queryParams.title"
          placeholder="请输入讨论标题"
          clearable
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="浏览量" prop="viewCount">
        <el-input
          v-model="queryParams.viewCount"
          placeholder="请输入浏览量"
          clearable
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="是否置顶" prop="isTop">
        <el-input
          v-model="queryParams.isTop"
          placeholder="请输入是否置顶"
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
          v-hasPermi="['system:discussion:add']"
        >新增</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="success"
          plain
          icon="Edit"
          :disabled="single"
          @click="handleUpdate"
          v-hasPermi="['system:discussion:edit']"
        >修改</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="danger"
          plain
          icon="Delete"
          :disabled="multiple"
          @click="handleDelete"
          v-hasPermi="['system:discussion:remove']"
        >删除</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="Download"
          @click="handleExport"
          v-hasPermi="['system:discussion:export']"
        >导出</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="discussionList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="帖子ID" align="center" prop="postId" />
      <el-table-column label="所属竞赛ID" align="center" prop="compId" />
      <el-table-column label="发帖人ID" align="center" prop="userId" />
      <el-table-column label="讨论标题" align="center" prop="title" />
      <el-table-column label="讨论内容" align="center" prop="content" />
      <el-table-column label="浏览量" align="center" prop="viewCount" />
      <el-table-column label="是否置顶" align="center" prop="isTop" />
      <el-table-column label="状态" align="center" prop="status" />
      <el-table-column label="备注" align="center" prop="remark" />
      <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
        <template #default="scope">
          <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['system:discussion:edit']">修改</el-button>
          <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['system:discussion:remove']">删除</el-button>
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

    <!-- 添加或修改在线讨论主题对话框 -->
    <el-dialog :title="title" v-model="open" width="500px" append-to-body>
      <el-form ref="discussionRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="所属竞赛ID" prop="compId">
          <el-input v-model="form.compId" placeholder="请输入所属竞赛ID" />
        </el-form-item>
        <el-form-item label="发帖人ID" prop="userId">
          <el-input v-model="form.userId" placeholder="请输入发帖人ID" />
        </el-form-item>
        <el-form-item label="讨论标题" prop="title">
          <el-input v-model="form.title" placeholder="请输入讨论标题" />
        </el-form-item>
        <el-form-item label="讨论内容">
          <editor v-model="form.content" :min-height="192"/>
        </el-form-item>
        <el-form-item label="浏览量" prop="viewCount">
          <el-input v-model="form.viewCount" placeholder="请输入浏览量" />
        </el-form-item>
        <el-form-item label="是否置顶" prop="isTop">
          <el-input v-model="form.isTop" placeholder="请输入是否置顶" />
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

<script setup name="Discussion">
import { listDiscussion, getDiscussion, delDiscussion, addDiscussion, updateDiscussion } from "@/api/system/discussion"

const { proxy } = getCurrentInstance()

const discussionList = ref([])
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
    title: null,
    content: null,
    viewCount: null,
    isTop: null,
    status: null,
  },
  rules: {
    userId: [
      { required: true, message: "发帖人ID不能为空", trigger: "blur" }
    ],
    title: [
      { required: true, message: "讨论标题不能为空", trigger: "blur" }
    ],
    content: [
      { required: true, message: "讨论内容不能为空", trigger: "blur" }
    ],
  }
})

const { queryParams, form, rules } = toRefs(data)

/** 查询在线讨论主题列表 */
function getList() {
  loading.value = true
  listDiscussion(queryParams.value).then(response => {
    discussionList.value = response.rows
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
    postId: null,
    compId: null,
    userId: null,
    title: null,
    content: null,
    viewCount: null,
    isTop: null,
    status: null,
    delFlag: null,
    createBy: null,
    createTime: null,
    updateBy: null,
    updateTime: null,
    remark: null
  }
  proxy.resetForm("discussionRef")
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
  ids.value = selection.map(item => item.postId)
  single.value = selection.length != 1
  multiple.value = !selection.length
}

/** 新增按钮操作 */
function handleAdd() {
  reset()
  open.value = true
  title.value = "添加在线讨论主题"
}

/** 修改按钮操作 */
function handleUpdate(row) {
  reset()
  const _postId = row.postId || ids.value
  getDiscussion(_postId).then(response => {
    form.value = response.data
    open.value = true
    title.value = "修改在线讨论主题"
  })
}

/** 提交按钮 */
function submitForm() {
  proxy.$refs["discussionRef"].validate(valid => {
    if (valid) {
      if (form.value.postId != null) {
        updateDiscussion(form.value).then(response => {
          proxy.$modal.msgSuccess("修改成功")
          open.value = false
          getList()
        })
      } else {
        addDiscussion(form.value).then(response => {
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
  const _postIds = row.postId || ids.value
  proxy.$modal.confirm('是否确认删除在线讨论主题编号为"' + _postIds + '"的数据项？').then(function() {
    return delDiscussion(_postIds)
  }).then(() => {
    getList()
    proxy.$modal.msgSuccess("删除成功")
  }).catch(() => {})
}

/** 导出按钮操作 */
function handleExport() {
  proxy.download('system/discussion/export', {
    ...queryParams.value
  }, `discussion_${new Date().getTime()}.xlsx`)
}

getList()
</script>
