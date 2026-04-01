<template>
  <div class="app-container home">
    <el-row :gutter="20">
      <el-col :sm="24" :lg="12" style="padding-left: 20px">
        <h2>学生竞赛信息发布与管理平台</h2>
        <p>
          大学生竞赛在高等教育中占据重要地位，是培养学生综合能力和专业素质的关键途径 。像“挑战杯”、“互联网+”等创新创业大赛，能有效提升学生的专业素养、创新实践能力、竞争意识和团队协作精神 。
        </p>
        <p>
          本平台旨在解决传统竞赛组织中信息发布分散、报名方式低效、备赛交流不便等痛点问题 。通过构建前后端分离的现代化Web应用系统，为全校师生提供一个集中、高效、透明的竞赛管理中心 。
        </p>
        <p>
          <b>开发者:</b> <span>谢静 (物联网工程 物联网221)</span>
        </p>
        <p>
          <b>指导老师:</b> <span>高卫香 (实验师)</span>
        </p>
        <p>
          <el-tag type="primary">毕业设计作品</el-tag>
          <el-tag type="success" style="margin-left: 10px">v1.0.0</el-tag>
        </p>
      </el-col>

      <el-col :sm="24" :lg="12" style="padding-left: 50px">
        <el-row>
          <el-col :span="12">
            <h2>技术选型</h2>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="6">
            <h4>后端技术</h4>
            <ul>
              <li>Spring Boot </li>
              <li>Spring Security</li>
              <li>MyBatis</li>
              <li>MySQL </li>
              <li>Redis </li>
              <li>RESTful API </li>
            </ul>
          </el-col>
          <el-col :span="6">
            <h4>前端技术</h4>
            <ul>
              <li>Vue.js </li>
              <li>Element UI </li>
              <li>Axios</li>
              <li>Vue Router</li>
              <li>Sass</li>
            </ul>
          </el-col>
        </el-row>
      </el-col>
    </el-row>
    <el-divider />
    <el-row :gutter="20">
      <el-col :xs="24" :sm="24" :md="12" :lg="8">
        <el-card class="update-log">
          <template v-slot:header>
            <div class="clearfix">
              <span>核心功能模块</span>
            </div>
          </template>
          <div class="body">
            <p>
              <b><el-tag size="small">信息</el-tag> 竞赛信息模块：</b>集中发布各类学科竞赛通知，支持高级检索与信息获取 。
            </p>
            <p>
              <b><el-tag size="small" type="success">报名</el-tag> 报名参赛模块：</b>支持在线组队、报名信息填写、附件上传及管理员审核管理 。
            </p>
            <p>
              <b><el-tag size="small" type="warning">讨论</el-tag> 在线讨论模块：</b>为参赛团队提供便捷的在线交流与经验分享社区 。
            </p>
            <p>
              <b><el-tag size="small" type="danger">成绩</el-tag> 成绩发布模块：</b>及时公布竞赛成绩及获奖等第，支持数据统计与排名显示 。
            </p>
            <p>
              <b><el-tag size="small" type="info">管理</el-tag> 后台管理模块：</b>多角色权限登录，实现数据字典、日志及系统的综合维保 。
            </p>
          </div>
        </el-card>
      </el-col>

      <el-col :xs="24" :sm="24" :md="12" :lg="8">
        <el-card class="update-log">
          <template v-slot:header>
            <div class="clearfix">
              <span>项目基本信息</span>
            </div>
          </template>
          <div class="body">
            <p>
              <i class="el-icon-school"></i> <b>学校：</b>河北工业大学
            </p>
            <p>
              <i class="el-icon-office-building"></i> <b>学院：</b>人工智能与数据科学学院
            </p>
            <p>
              <i class="el-icon-reading"></i> <b>课题性质：</b>设计
            </p>
            <p>
              <i class="el-icon-date"></i> <b>开发周期：</b>2026.03 - 2026.05
            </p>
            <p>
              <i class="el-icon-document-checked"></i> <b>系统架构：</b>前后端分离的 B/S 架构
            </p>
          </div>
        </el-card>
      </el-col>

    </el-row>
  </div>
</template>

<script setup name="Index">
import { useRouter } from 'vue-router'
const router = useRouter()
</script>

<style scoped lang="scss">
.home {
  blockquote {
    padding: 10px 20px;
    margin: 0 0 20px;
    font-size: 17.5px;
    border-left: 5px solid #eee;
  }
  hr {
    margin-top: 20px;
    margin-bottom: 20px;
    border: 0;
    border-top: 1px solid #eee;
  }
  .col-item {
    margin-bottom: 20px;
  }

  ul {
    padding: 0;
    margin: 0;
  }

  font-family: "open sans", "Helvetica Neue", Helvetica, Arial, sans-serif;
  font-size: 13px;
  color: #676a6c;
  overflow-x: hidden;

  ul {
    list-style-type: none;
  }

  h4 {
    margin-top: 0px;
  }

  h2 {
    margin-top: 10px;
    font-size: 26px;
    font-weight: 100;
  }

  p {
    margin-top: 10px;
    line-height: 1.8;
    b {
      font-weight: 700;
    }
  }

  .update-log {
    ol {
      display: block;
      list-style-type: decimal;
      margin-block-start: 1em;
      margin-block-end: 1em;
      margin-inline-start: 0;
      margin-inline-end: 0;
      padding-inline-start: 40px;
    }
  }
}
</style>