export interface PostType {
  id: string
  _id: string
  body: string
  image?: string
  privacy: string
  user: User
  sharedPost: SharedPost | null
  likes: string[]
  createdAt: string
  commentsCount: number
  topComment: TopComment | null
  sharesCount: number
  likesCount: number
  isShare: boolean
  bookmarked: boolean
}

export interface SharedPost {
  body: string
  image?: string
  user: User
}

export interface User {
  _id: string
  name: string
  username: string
  photo: string
}

export interface TopComment {
  _id: string
  content: string
  image?: string
  commentCreator: CommentCreator
  post: string
  parentComment: unknown
  likes: unknown[]
  createdAt: string
}

export interface CommentCreator {
  _id: string
  name: string
  username: string
  photo: string
}