<template>
  <div class="app-container">
    <el-card class="main-post-card" v-loading="loading">
      <template #header>
        <div class="header-box">
          <el-button icon="Back" circle @click="handleBack" title="返回列表" />
          <h1 class="post-title">{{ post.title }}</h1>
        </div>
      </template>

      <div class="post-meta">
        <span class="meta-item"><el-icon><User /></el-icon> 发帖人：{{ post.createBy }}</span>
        <span class="meta-item"><el-icon><Calendar /></el-icon> 发布时间：{{ post.createTime }}</span>
        <span class="meta-item"><el-icon><View /></el-icon> 阅读量：{{ post.viewCount || 0 }}</span>
        <el-tag v-if="post.compId" type="info" size="small">关联竞赛ID: {{ post.compId }}</el-tag>
      </div>

      <el-divider />

      <div class="post-content" v-html="post.content"></div>
    </el-card>

    <el-card class="reply-card" style="margin-top: 20px;">
      <template #header>
        <div class="card-header">
          <span>全部回复 ({{ total }})</span>
        </div>
      </template>

      <div v-if="replyList.length === 0" class="no-reply">
        <el-empty description="暂无回复，快来发表你的看法吧！" :image-size="100" />
      </div>

      <div v-for="(reply, index) in replyList" :key="reply.replyId" class="reply-item">
        <div class="reply-user-info">
          <el-avatar :size="32" icon="UserFilled" />
          <div class="user-details">
            <span class="username">{{ reply.createBy }}</span>
            <span class="reply-time">{{ reply.createTime }}</span>
          </div>
          <span class="floor-num">#{{ (queryParams.pageNum - 1) * queryParams.pageSize + index + 1 }}楼</span>
        </div>

        <div class="reply-content-body">
          <div v-html="reply.content"></div>
        </div>

        <div class="reply-actions">
          <el-button
              v-if="reply.createBy === currentUserName"
              type="danger"
              link
              icon="Delete"
              @click="handleDeleteReply(reply)"
          >删除回复</el-button>
        </div>
        <el-divider border-style="dashed" />
      </div>

      <pagination
          v-show="total > 0"
          :total="total"
          v-model:page="queryParams.pageNum"
          v-model:limit="queryParams.pageSize"
          @pagination="getReplies"
      />
    </el-card>

    <el-card class="publish-card" style="margin-top: 20px; margin-bottom: 50px;">
      <template #header>
        <span>发表回复</span>
      </template>
      <el-form :model="form" ref="replyFormRef">
        <el-form-item prop="content" :rules="[{ required: true, message: '回复内容不能为空', trigger: 'blur' }]">
          <el-input
              v-model="form.content"
              type="textarea"
              :rows="4"
              placeholder="请文明发言，共同维护良好的讨论氛围..."
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="Promotion" @click="submitReply">发布回复</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup name="DiscussionDetail">
import { ref, onMounted, computed, getCurrentInstance } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { getDiscussion } from "@/api/system/discussion";
import { listReply, addReply, delReply } from "@/api/system/reply";
import useUserStore from '@/store/modules/user';

const { proxy } = getCurrentInstance();
const route = useRoute();
const router = useRouter();
const userStore = useUserStore();

// 获取当前登录用户名（用于权限判断）
const currentUserName = computed(() => userStore.name);

const postId = route.params.postId;
const loading = ref(true);
const post = ref({});
const replyList = ref([]);
const total = ref(0);

// 查询参数：只查询当前帖子的回复
const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  postId: postId
});

// 回复表单
const form = ref({
  postId: postId,
  content: ''
});

onMounted(() => {
  getPostDetail();
  getReplies();
});

/** 获取帖子详情 */
function getPostDetail() {
  loading.value = true;
  getDiscussion(postId).then(response => {
    post.value = response.data;
    loading.value = false;
  }).catch(() => {
    proxy.$modal.msgError("获取帖子详情失败");
    loading.value = false;
  });
}

/** 获取回复列表 */
function getReplies() {
  listReply(queryParams.value).then(response => {
    replyList.value = response.rows;
    total.value = response.total;
  });
}

/** 提交回复 */
function submitReply() {
  proxy.$refs["replyFormRef"].validate(valid => {
    if (valid) {
      addReply(form.value).then(response => {
        proxy.$modal.msgSuccess("回复成功");
        form.value.content = ''; // 清空输入框
        getReplies(); // 刷新列表
      });
    }
  });
}

/** 删除回复 */
function handleDeleteReply(reply) {
  proxy.$modal.confirm('是否确认删除这条回复？').then(function() {
    return delReply(reply.replyId);
  }).then(() => {
    getReplies();
    proxy.$modal.msgSuccess("删除成功");
  }).catch(() => {});
}

/** 返回列表 */
function handleBack() {
  router.push("/discussion");
}
</script>

<style scoped lang="scss">
.header-box {
  display: flex;
  align-items: center;
  gap: 15px;
  .post-title {
    margin: 0;
    font-size: 24px;
    color: #303133;
  }
}

.post-meta {
  color: #909399;
  font-size: 14px;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 20px;
  margin-bottom: 10px;

  .meta-item {
    display: flex;
    align-items: center;
    gap: 4px;
  }
}

.post-content {
  line-height: 1.8;
  font-size: 16px;
  color: #333;
  padding: 10px 0;
  min-height: 100px;
  word-break: break-all;
}

.reply-item {
  padding: 10px 0;

  .reply-user-info {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 12px;
    position: relative;

    .user-details {
      display: flex;
      flex-direction: column;
      .username {
        font-weight: bold;
        font-size: 14px;
        color: #409EFF;
      }
      .reply-time {
        font-size: 12px;
        color: #999;
      }
    }

    .floor-num {
      position: absolute;
      right: 0;
      top: 0;
      color: #C0C4CC;
      font-style: italic;
    }
  }

  .reply-content-body {
    padding-left: 44px;
    font-size: 15px;
    line-height: 1.6;
    color: #444;
    margin-bottom: 10px;
  }

  .reply-actions {
    padding-left: 44px;
    display: flex;
    justify-content: flex-end;
  }
}

.no-reply {
  padding: 40px 0;
}
</style>