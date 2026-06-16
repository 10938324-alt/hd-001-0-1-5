const STORAGE_KEY = 'interest-board-state-v1'

const activityTypes = ['羽毛球', '桌游', '骑行', '读书', '露营', '观影', '饭搭子']
const statuses = ['招募中', '已满员', '已结束']

const createId = (prefix) => `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`

const seedActivities = [
  {
    id: 'act-seed-1',
    type: '羽毛球',
    title: '周三晚羽毛球双打',
    location: '浦东 张江体育中心',
    area: '浦东',
    organizer: '林川',
    meetupTime: '2026-06-17T19:30',
    capacity: 8,
    feeType: 'AA制',
    feeNote: '场地费和球费均摊，约 45 元/人',
    signupDeadline: '2026-06-17T12:00',
    status: '招募中',
    photo: '',
    createdAt: '2026-06-12T10:00:00.000Z',
  },
  {
    id: 'act-seed-2',
    type: '桌游',
    title: '周末策略桌游局',
    location: '徐汇 衡山路桌游店',
    area: '徐汇',
    organizer: '阿宁',
    meetupTime: '2026-06-20T14:00',
    capacity: 6,
    feeType: '固定费用',
    feeNote: '包间 68 元/人，含饮品',
    signupDeadline: '2026-06-19T22:00',
    status: '招募中',
    photo: '',
    createdAt: '2026-06-11T09:30:00.000Z',
  },
  {
    id: 'act-seed-3',
    type: '读书',
    title: '城市漫读分享会',
    location: '静安 大田路书店',
    area: '静安',
    organizer: '木子',
    meetupTime: '2026-06-10T19:00',
    capacity: 12,
    feeType: '免费',
    feeNote: '自备一本最近读完的书',
    signupDeadline: '2026-06-09T18:00',
    status: '已结束',
    photo: '',
    createdAt: '2026-05-29T08:20:00.000Z',
  },
]

const seedRegistrations = [
  {
    id: 'reg-seed-1',
    activityId: 'act-seed-1',
    name: '小周',
    contact: '13800000001',
    note: '中等水平',
    createdAt: '2026-06-13T12:00:00.000Z',
  },
  {
    id: 'reg-seed-2',
    activityId: 'act-seed-1',
    name: 'Grace',
    contact: 'grace@example.com',
    note: '',
    createdAt: '2026-06-13T14:20:00.000Z',
  },
  {
    id: 'reg-seed-3',
    activityId: 'act-seed-2',
    name: 'Leo',
    contact: '13900000002',
    note: '想玩勃艮第',
    createdAt: '2026-06-14T11:00:00.000Z',
  },
]

const seedReviews = [
  {
    id: 'rev-seed-1',
    activityId: 'act-seed-3',
    activityRating: 5,
    organizerRating: 5,
    content: '节奏很好，大家分享都很真诚。',
    createdAt: '2026-06-11T12:00:00.000Z',
  },
  {
    id: 'rev-seed-2',
    activityId: 'act-seed-3',
    activityRating: 4,
    organizerRating: 5,
    content: '地点安静，适合交流。',
    createdAt: '2026-06-11T13:10:00.000Z',
  },
]

const messageTypes = ['集合提醒', '评价提醒']

const seedMessages = [
  {
    id: 'msg-seed-1',
    type: '集合提醒',
    activityId: 'act-seed-3',
    activityTitle: '城市漫读分享会',
    content: '你报名的「城市漫读分享会」将在 2 小时后开始，请准时到达集合地点。',
    isRead: true,
    createdAt: '2026-06-10T17:00:00.000Z',
  },
  {
    id: 'msg-seed-2',
    type: '评价提醒',
    activityId: 'act-seed-3',
    activityTitle: '城市漫读分享会',
    content: '「城市漫读分享会」已结束，快来分享你的活动体验吧！',
    isRead: false,
    createdAt: '2026-06-10T21:30:00.000Z',
  },
]

const defaultState = {
  profile: {
    name: '',
    contact: '',
  },
  activities: seedActivities,
  registrations: seedRegistrations,
  favorites: ['act-seed-1'],
  reviews: seedReviews,
  messages: seedMessages,
  generatedMessageKeys: [],
}

function clone(value) {
  return JSON.parse(JSON.stringify(value))
}

export function loadBoardState() {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) return clone(defaultState)

  try {
    return { ...clone(defaultState), ...JSON.parse(raw) }
  } catch {
    return clone(defaultState)
  }
}

export function saveBoardState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}

export function createActivity(payload) {
  return {
    id: createId('act'),
    title: `${payload.type}${payload.location ? ` · ${payload.location}` : ''}`,
    createdAt: new Date().toISOString(),
    status: '招募中',
    ...payload,
    capacity: Number(payload.capacity),
  }
}

export function createRegistration(activityId, payload) {
  return {
    id: createId('reg'),
    activityId,
    createdAt: new Date().toISOString(),
    ...payload,
  }
}

export function createReview(activityId, payload) {
  return {
    id: createId('rev'),
    activityId,
    activityRating: Number(payload.activityRating),
    organizerRating: Number(payload.organizerRating),
    content: payload.content.trim(),
    createdAt: new Date().toISOString(),
  }
}

export function createMessage(payload) {
  return {
    id: createId('msg'),
    isRead: false,
    createdAt: new Date().toISOString(),
    ...payload,
  }
}

export { activityTypes, statuses, messageTypes }
