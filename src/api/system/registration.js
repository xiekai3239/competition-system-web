import request from '@/utils/request'

// 查询报名参赛列表
export function listRegistration(query) {
  return request({
    url: '/system/registration/list',
    method: 'get',
    params: query
  })
}

// 查询报名参赛详细
export function getRegistration(regId) {
  return request({
    url: '/system/registration/' + regId,
    method: 'get'
  })
}

// 新增报名参赛
export function addRegistration(data) {
  return request({
    url: '/system/registration',
    method: 'post',
    data: data
  })
}

// 修改报名参赛
export function updateRegistration(data) {
  return request({
    url: '/system/registration',
    method: 'put',
    data: data
  })
}

// 删除报名参赛
export function delRegistration(regId) {
  return request({
    url: '/system/registration/' + regId,
    method: 'delete'
  })
}
