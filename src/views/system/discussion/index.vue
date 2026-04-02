<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="讨论标题" prop="title">
        <el-input
            v-model="queryParams.title"
            placeholder="请输入讨论标题"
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
        >发起讨论</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <div class="forum-container" v-loading="loading">
      <el-empty v-if="discussionList.length === 0" description="暂无讨论内容，快来抢沙发吧！" />

      <el-card
          v-for="item in discussionList"
          :key="item.postId"
          class="post-card"
          shadow="hover"
          @click="handleViewDetail(item.postId)"
      >
        <div class="post-header">
          <h3 class="title">
            <el-tag v-if="item.isTop === '1'" type="danger" size="small" effect="dark" class="top-tag">置顶</el-tag>
            {{ item.title }}
          </h3>
        </div>

        <div class="post-summary">
          {{ item.content ? item.content.replace(/<[^>]+>/g, '').substring(0, 120) + '...' : '暂无内容' }}
        </div>

        <div class="post-footer">
          <div class="meta-info">
            <span class="meta-item"><svg-icon icon-class="user" /> {{ item.createBy || item.userId }}</span>
            <span class="meta-item"><svg-icon icon-class="date" /> {{ parseTime(item.createTime, '{y}-{m}-{d} {h}:{i}') }}</span>
            <span class="meta-item"><svg-icon icon-class="eye" /> {{ item.viewCount || 0 }} 浏览</span>
          </div>

          <div class="admin-actions" @click.stop>
            <el-button
                link
                type="primary"
                icon="Edit"
                @click="handleUpdate(item)"
                v-hasPermi="['system:discussion:edit']"
            >编辑</el-button>
            <el-button
                link
                type="danger"
                icon="Delete"
                @click="handleDelete(item)"
                v-hasPermi="['system:discussion:remove']"
            >删除</el-button>
          </div>
        </div>
      </el-card>
    </div>

    <pagination
        v-show="total>0"
        :total="total"
        v-model:page="queryParams.pageNum"
        v-model:limit="queryParams.pageSize"
        @pagination="getList"
    />

    <el-dialog :title="title" v-model="open" width="800px" append-to-body>
      <el-form ref="discussionRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="讨论标题" prop="title">
          <el-input v-model="form.title" placeholder="请输入讨论标题" />
        </el-form-item>
        <el-form-item label="所属竞赛" prop="compId">
          <el-input v-model="form.compId" placeholder="选填，若针对特定竞赛请填写竞赛ID" />
        </el-form-item>
        <el-form-item label="是否置顶" prop="isTop" v-hasPermi="['system:discussion:edit']">
          <el-radio-group v-model="form.isTop">
            <el-radio label="0">否</el-radio>
            <el-radio label="1">是</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="讨论内容" prop="content">
          <editor v-model="form.content" :min-height="192"/>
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
import { ref, reactive, getCurrentInstance } from 'vue';
import { useRouter } from 'vue-router';
import { listDiscussion, getDiscussion, delDiscussion, addDiscussion, updateDiscussion } from "@/api/system/discussion";

const { proxy } = getCurrentInstance();
const router = useRouter();

const discussionList = ref([]);
const open = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const total = ref(0);
const title = ref("");

const data = reactive({
  form: {},
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    compId: null,
    userId: null,
    title: null,
    viewCount: null,
    isTop: null,
    status: null,
  },
  rules: {
    title: [
      { required: true, message: "讨论标题不能为空", trigger: "blur" }
    ],
    content: [
      { required: true, message: "讨论内容不能为空", trigger: "blur" }
    ]
  }
});

const { queryParams, form, rules } = toRefs(data);

/** 查询在线讨论主题列表 */
function getList() {
  loading.value = true;
  listDiscussion(queryParams.value).then(response => {
    discussionList.value = response.rows;
    total.value = response.total;
    loading.value = false;
  });
}

/** 取消按钮 */
function cancel() {
  open.value = false;
  reset();
}

/** 表单重置 */
function reset() {
  form.value = {
    postId: null,
    compId: null,
    userId: null,
    title: null,
    content: null,
    viewCount: null,
    isTop: "0",
    status: "0",
    delFlag: null,
    createBy: null,
    createTime: null,
    updateBy: null,
    updateTime: null,
    remark: null
  };
  proxy.resetForm("discussionRef");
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

/** 新增按钮操作 */
function handleAdd() {
  reset();
  open.value = true;
  title.value = "发起在线讨论";
}

/** 修改按钮操作 (管理员或发帖人可见) */
function handleUpdate(row) {
  reset();
  const _postId = row.postId;
  getDiscussion(_postId).then(response => {
    form.value = response.data;
    open.value = true;
    title.value = "修改讨论内容";
  });
}

/** 提交按钮 */
function submitForm() {
  proxy.$refs["discussionRef"].validate(valid => {
    if (valid) {
      if (form.value.postId != null) {
        updateDiscussion(form.value).then(response => {
          proxy.$modal.msgSuccess("修改成功");
          open.value = false;
          getList();
        });
      } else {
        addDiscussion(form.value).then(response => {
          proxy.$modal.msgSuccess("发布成功");
          open.value = false;
          getList();
        });
      }
    }
  });
}

/** 删除按钮操作 */
function handleDelete(row) {
  const _postIds = row.postId;
  proxy.$modal.confirm('是否确认删除帖子标题为"' + row.title + '"的数据项？').then(function() {
    return delDiscussion(_postIds);
  }).then(() => {
    getList();
    proxy.$modal.msgSuccess("删除成功");
  }).catch(() => {});
}

/** 跳转至详情页 */
function handleViewDetail(postId) {
  // 注意：需要确保你在 src/router/index.js 中配置了这个隐藏路由
  router.push('/system/discussion-detail/index/' + postId);
}

getList();
</script>

<style scoped lang="scss">
.forum-container {
  margin-top: 15px;
}

.post-card {
  margin-bottom: 15px;
  cursor: pointer;
  transition: all 0.3s;
  border-radius: 8px;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1) !important;
  }
}

.post-header {
  margin-bottom: 10px;

  .title {
    margin: 0;
    font-size: 18px;
    color: #303133;
    line-height: 1.4;
    display: flex;
    align-items: center;
  }

  .top-tag {
    margin-right: 8px;
  }
}

.post-summary {
  font-size: 14px;
  color: #606266;
  line-height: 1.6;
  margin-bottom: 15px;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2; /* 限制摘要显示两行 */
  -webkit-box-orient: vertical;
}

.post-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-top: 1px solid #ebeef5;
  padding-top: 10px;

  .meta-info {
    display: flex;
    align-items: center;
    color: #909399;
    font-size: 13px;

    .meta-item {
      margin-right: 20px;
      display: flex;
      align-items: center;

      .svg-icon {
        margin-right: 4px;
        font-size: 14px;
      }
    }
  }

  .admin-actions {
    display: flex;
    gap: 10px;
  }
}
</style>