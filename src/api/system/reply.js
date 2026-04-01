import request from '@/utils/request'

// 查询在线讨论回复列表
export function listReply(query) {
  return request({
    url: '/system/reply/list',
    method: 'get',
    params: query
  })
}

// 查询在线讨论回复详细
export function getReply(replyId) {
  return request({
    url: '/system/reply/' + replyId,
    method: 'get'
  })
}

// 新增在线讨论回复
export function addReply(data) {
  return request({
    url: '/system/reply',
    method: 'post',
    data: data
  })
}

// 修改在线讨论回复
export function updateReply(data) {
  return request({
    url: '/system/reply',
    method: 'put',
    data: data
  })
}

// 删除在线讨论回复
export function delReply(replyId) {
  return request({
    url: '/system/reply/' + replyId,
    method: 'delete'
  })
}
