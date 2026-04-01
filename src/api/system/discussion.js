import request from '@/utils/request'

// 查询在线讨论主题列表
export function listDiscussion(query) {
  return request({
    url: '/system/discussion/list',
    method: 'get',
    params: query
  })
}

// 查询在线讨论主题详细
export function getDiscussion(postId) {
  return request({
    url: '/system/discussion/' + postId,
    method: 'get'
  })
}

// 新增在线讨论主题
export function addDiscussion(data) {
  return request({
    url: '/system/discussion',
    method: 'post',
    data: data
  })
}

// 修改在线讨论主题
export function updateDiscussion(data) {
  return request({
    url: '/system/discussion',
    method: 'put',
    data: data
  })
}

// 删除在线讨论主题
export function delDiscussion(postId) {
  return request({
    url: '/system/discussion/' + postId,
    method: 'delete'
  })
}
