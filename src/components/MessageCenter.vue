<script setup>
import { formatDateTime } from '../utils/date'

const props = defineProps({
  messages: { type: Array, default: () => [] },
  unreadCount: { type: Number, default: 0 },
})

const emit = defineEmits(['open-activity', 'mark-read', 'mark-all-read'])

function handleClickMessage(message) {
  if (!message.isRead) {
    emit('mark-read', message.id)
  }
  emit('open-activity', message.activityId)
}
</script>

<template>
  <div class="panel message-panel">
    <div class="section-title">
      <h2>消息中心</h2>
      <div class="message-header-actions">
        <span v-if="unreadCount" class="unread-badge">{{ unreadCount }} 条未读</span>
        <button
          v-if="unreadCount"
          class="ghost small"
          type="button"
          @click="emit('mark-all-read')"
        >
          全部标为已读
        </button>
      </div>
    </div>

    <ul v-if="messages.length" class="message-list">
      <li
        v-for="message in messages"
        :key="message.id"
        :class="['message-item', { unread: !message.isRead }]"
        @click="handleClickMessage(message)"
      >
        <div class="message-dot" v-if="!message.isRead"></div>
        <div class="message-content">
          <div class="message-top">
            <span :class="['msg-type', message.type === '集合提醒' ? 'type-meetup' : 'type-review']">
              {{ message.type }}
            </span>
            <span class="message-time">{{ formatDateTime(message.createdAt) }}</span>
          </div>
          <strong class="message-title">{{ message.activityTitle }}</strong>
          <p class="message-text">{{ message.content }}</p>
          <span class="message-link">查看活动详情 →</span>
        </div>
      </li>
    </ul>

    <p v-else class="empty">暂无消息</p>
  </div>
</template>
