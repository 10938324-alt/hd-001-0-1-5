<script setup>
import { computed, nextTick, reactive, ref } from 'vue'
import ActivityCard from './components/ActivityCard.vue'
import ActivityForm from './components/ActivityForm.vue'
import MessageCenter from './components/MessageCenter.vue'
import { activityTypes } from './services/activityStore'
import { useBoard } from './composables/useBoard'
import { formatDateTime } from './utils/date'

const {
  state,
  registrationsByActivity,
  rankedActivities,
  myJoinedActivities,
  sortedMessages,
  unreadMessageCount,
  addActivity,
  updateActivityStatus,
  addRegistration,
  toggleFavorite,
  addReview,
  getActivityMeta,
  getReviews,
  markMessageAsRead,
  markAllMessagesAsRead,
} = useBoard()

const activeView = ref('activities')
const toast = ref('')
const filters = reactive({
  type: '全部',
  area: '',
})
const highlightedActivityId = ref(null)
const activityCardRefs = ref({})

const filteredActivities = computed(() => {
  return state.activities.filter((activity) => {
    const matchType = filters.type === '全部' || activity.type === filters.type
    const keyword = filters.area.trim().toLowerCase()
    const matchArea = !keyword || `${activity.area} ${activity.location}`.toLowerCase().includes(keyword)
    return matchType && matchArea
  })
})

const myHostedActivities = computed(() => {
  const profileName = state.profile.name.trim().toLowerCase()
  if (!profileName) return state.activities
  return state.activities.filter((activity) => activity.organizer.trim().toLowerCase() === profileName)
})

function flash(message) {
  toast.value = message
  window.setTimeout(() => {
    if (toast.value === message) toast.value = ''
  }, 2400)
}

function onJoin(activityId, payload) {
  const result = addRegistration(activityId, payload)
  flash(result.message)
}

function onReview(activityId, payload) {
  const result = addReview(activityId, payload)
  flash(result.message)
}

function onCreate(payload) {
  addActivity(payload)
  activeView.value = 'activities'
  flash('活动已发布')
}

async function openActivityDetail(activityId) {
  activeView.value = 'activities'
  filters.type = '全部'
  filters.area = ''
  highlightedActivityId.value = activityId
  await nextTick()
  const cardEl = activityCardRefs.value[activityId]
  if (cardEl) {
    cardEl.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }
  window.setTimeout(() => {
    highlightedActivityId.value = null
  }, 3000)
}
</script>

<template>
  <main class="app-shell">
    <header class="app-header">
      <div>
        <h1>兴趣约局信息板</h1>
        <p>发布、报名、收藏和评价同城兴趣活动</p>
      </div>
      <nav aria-label="主导航">
        <button :class="{ active: activeView === 'activities' }" @click="activeView = 'activities'">活动</button>
        <button :class="{ active: activeView === 'publish' }" @click="activeView = 'publish'">发布</button>
        <button :class="{ active: activeView === 'rank' }" @click="activeView = 'rank'">排行</button>
        <button :class="{ active: activeView === 'messages' }" @click="activeView = 'messages'">
          消息
          <span v-if="unreadMessageCount" class="nav-badge">{{ unreadMessageCount }}</span>
        </button>
        <button :class="{ active: activeView === 'mine' }" @click="activeView = 'mine'">我的</button>
      </nav>
    </header>

    <p v-if="toast" class="toast">{{ toast }}</p>

    <section v-if="activeView === 'activities'" class="content-layout">
      <aside class="panel filters">
        <div class="section-title">
          <h2>筛选</h2>
          <span>{{ filteredActivities.length }} 个活动</span>
        </div>
        <label>
          活动类型
          <select v-model="filters.type">
            <option>全部</option>
            <option v-for="type in activityTypes" :key="type">{{ type }}</option>
          </select>
        </label>
        <label>
          所在区域
          <input v-model.trim="filters.area" placeholder="文本匹配，如 浦东" />
        </label>
        <div class="stats">
          <strong>{{ state.activities.length }}</strong>
          <span>活动总数</span>
          <strong>{{ state.registrations.length }}</strong>
          <span>报名总数</span>
        </div>
      </aside>

      <section class="activity-list">
        <ActivityCard
          v-for="activity in filteredActivities"
          :key="activity.id"
          :ref="(el) => { if (el) activityCardRefs[activity.id] = el.$el || el }"
          :class="{ 'card-highlight': highlightedActivityId === activity.id }"
          :activity="activity"
          :meta="getActivityMeta(activity)"
          :registrations="registrationsByActivity[activity.id] || []"
          :reviews="getReviews(activity.id)"
          @favorite="toggleFavorite"
          @join="onJoin"
          @review="onReview"
          @status="updateActivityStatus"
        />
        <p v-if="!filteredActivities.length" class="empty panel">没有匹配的活动</p>
      </section>
    </section>

    <section v-else-if="activeView === 'messages'" class="single-column">
      <MessageCenter
        :messages="sortedMessages"
        :unread-count="unreadMessageCount"
        @open-activity="openActivityDetail"
        @mark-read="markMessageAsRead"
        @mark-all-read="markAllMessagesAsRead"
      />
    </section>

    <section v-else-if="activeView === 'publish'" class="single-column">
      <ActivityForm @create="onCreate" />
    </section>

    <section v-else-if="activeView === 'rank'" class="single-column">
      <div class="panel">
        <div class="section-title">
          <h2>活动排行榜</h2>
          <span>报名人数与活动评分综合排序</span>
        </div>
        <ol class="ranking-list">
          <li v-for="activity in rankedActivities" :key="activity.id">
            <span class="rank-type">{{ activity.type }}</span>
            <div>
              <strong>{{ activity.title }}</strong>
              <small>{{ activity.location }} · {{ formatDateTime(activity.meetupTime) }}</small>
            </div>
            <b>{{ activity.score.toFixed(1) }}</b>
            <span>{{ activity.joined }} 人 · {{ activity.rating || '暂无评分' }}</span>
          </li>
        </ol>
      </div>
    </section>

    <section v-else class="dashboard-grid">
      <div class="panel identity-panel">
        <div class="section-title">
          <h2>我的身份</h2>
          <span>用于匹配报名和发布记录</span>
        </div>
        <label>
          昵称
          <input v-model.trim="state.profile.name" placeholder="与报名或发起人昵称一致" />
        </label>
        <label>
          联系方式
          <input v-model.trim="state.profile.contact" placeholder="与报名联系方式一致" />
        </label>
      </div>

      <div class="panel">
        <div class="section-title">
          <h2>我报名的活动</h2>
          <span>按活动时间区分</span>
        </div>
        <div class="compact-list">
          <article v-for="activity in myJoinedActivities" :key="activity.id">
            <strong>{{ activity.title }}</strong>
            <span>{{ activity.meta.isEnded ? '已结束' : '待开始' }} · {{ formatDateTime(activity.meetupTime) }}</span>
          </article>
          <p v-if="!myJoinedActivities.length" class="empty">暂无报名记录</p>
        </div>
      </div>

      <div class="panel">
        <div class="section-title">
          <h2>我发布的活动</h2>
          <span>可查看报名名单</span>
        </div>
        <div class="compact-list">
          <article v-for="activity in myHostedActivities" :key="activity.id">
            <strong>{{ activity.title }}</strong>
            <span>{{ activity.status }} · {{ registrationsByActivity[activity.id]?.length || 0 }}/{{ activity.capacity }} 人</span>
            <small>
              {{ (registrationsByActivity[activity.id] || []).map((item) => item.name).join('、') || '暂无报名' }}
            </small>
          </article>
        </div>
      </div>
    </section>
  </main>
</template>
