export interface NotificationType {
  _id: string
  actor?: {
    _id: string
    name: string
    username: string
    photo: string
  }
  type: 'like' | 'comment' | 'share' | 'follow'
  entity?: {
    _id: string
    body?: string
  }
  isRead: boolean
  createdAt: string
}