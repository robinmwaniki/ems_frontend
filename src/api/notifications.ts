import { client } from './client'
import type { Notification } from '@/types/api'

export const notificationsApi = {
    list: () =>
        client.get<Notification[]>('/api/notifications').then((r) => r.data),

    markRead: (publicId: string) =>
        client.post<void>(`/api/notifications/public/${publicId}/read`),

    markAllRead: () =>
        client.post<void>('/api/notifications/read-all'),
}
