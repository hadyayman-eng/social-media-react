export interface ProfileType {
  _id: string
  id: string
  name: string
  username: string
  email: string
  dateOfBirth: string
  gender: string
  photo: string
  cover: string
  followersCount: number
  followingCount: number
  bookmarksCount: number
  createdAt: string
}

export interface SuggestedUser {
  _id: string
  name: string
  username: string
  photo?: string
}