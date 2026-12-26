import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import { FaRegHeart, FaRegComment, FaShareAlt, FaUserPlus } from 'react-icons/fa'
import { IoNotificationsOutline } from 'react-icons/io5'
import axiosInstance from '../../Axios/AxiosInstance'
import useUnreadCount from '../../Hooks/useUnreadCount'
import type { NotificationType } from '../../types/notification.Type'

dayjs.extend(relativeTime)

const toastOptions = { position: 'top-right', autoClose: 1000, closeOnClick: true } as const

export default function Notifications() {
  const [tab, setTab] = useState<'all' | 'unread'>('all')
  const queryClient = useQueryClient()

  // 1) جلب الإشعارات
  const getNotifications = () => {
    const unread = tab === 'unread'
    return axiosInstance.get(`/notifications?unread=${unread}&page=1&limit=10`)
  }

  const { data: notifications, isLoading } = useQuery({
    queryKey: ['getNotifications', tab],
    queryFn: getNotifications,
    select: (res) => {
      const d = res?.data?.data
      const list = Array.isArray(d) ? d : d?.notifications ?? []
      return list as NotificationType[]
    },
  })

  // 2) عدد غير المقروء
  const { data: unreadCount } = useUnreadCount()

  const refreshNotifications = () => {
    queryClient.invalidateQueries({ queryKey: ['getNotifications'] })
    queryClient.invalidateQueries({ queryKey: ['unreadCount'] })
  }

  // 3) تعليم إشعار واحد كمقروء
  const { mutate: markOne } = useMutation({
    mutationFn: (id: string) => axiosInstance.patch(`/notifications/${id}/read`),
    onSuccess: () => {
      refreshNotifications()
    },
    onError: () => {
      toast.error('failed to mark as read', toastOptions)
    },
  })

  // 4) تعليم الكل كمقروء
  const { mutate: markAll } = useMutation({
    mutationFn: () => axiosInstance.patch('/notifications/read-all'),
    onSuccess: () => {
      refreshNotifications()
      toast.success('all notifications marked as read', toastOptions)
    },
    onError: () => {
      toast.error('failed to mark all as read', toastOptions)
    },
  })

  const iconFor = (type: NotificationType['type']) => {
    if (type === 'like') return <FaRegHeart className='text-rose-500' />
    if (type === 'comment') return <FaRegComment className='text-sky-500' />
    if (type === 'share') return <FaShareAlt className='text-emerald-500' />
    return <FaUserPlus className='text-indigo-500' />
  }

  const textFor = (n: NotificationType) => {
    if (n.type === 'like') return 'liked your post'
    if (n.type === 'comment') return 'commented on your post'
    if (n.type === 'share') return 'shared your post'
    return 'started following you'
  }

  return (
    <main className='min-h-screen bg-base-200 px-3 py-6 sm:px-5'>
      <title>Notifications | socailApp</title>
      <div className='mx-auto max-w-4xl'>
        <section className='rounded-3xl border border-base-300 bg-base-100 p-5 shadow-sm'>
          <div className='flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between'>
            <div>
              <h1 className='text-2xl font-bold sm:text-3xl'>Notifications</h1>
              <p className='mt-1 text-sm text-base-content/60'>
                Realtime updates for likes, comments, shares, and follows.
              </p>
            </div>

            <button
              onClick={() => markAll()}
              className='btn btn-sm btn-ghost rounded-xl border border-base-300'
            >
              Mark all as read
            </button>
          </div>

          <div className='mt-4 flex items-center gap-2'>
            <button
              onClick={() => setTab('all')}
              className={`btn btn-sm rounded-xl border-0 ${
                tab === 'all' ? 'bg-base-200 font-bold' : 'btn-ghost'
              }`}
            >
              All
            </button>

            <button
              onClick={() => setTab('unread')}
              className={`btn btn-sm gap-2 rounded-xl border-0 ${
                tab === 'unread' ? 'bg-base-200 font-bold' : 'btn-ghost'
              }`}
            >
              Unread
              {(unreadCount ?? 0) > 0 && (
                <span className='badge badge-sm badge-primary'>{unreadCount}</span>
              )}
            </button>
          </div>
        </section>

        <section className='mt-4 flex flex-col gap-3'>
          {isLoading && (
            <div className='card items-center bg-base-100 py-10 text-center shadow-sm'>
              <span className='loading loading-spinner loading-md'></span>
            </div>
          )}

          {!isLoading && notifications?.length === 0 && (
            <div className='card items-center gap-3 bg-base-100 py-12 text-center shadow-sm'>
              <IoNotificationsOutline size={40} className='text-base-content/30' />
              <h3 className='text-lg font-bold'>No notifications yet</h3>
              <p className='text-sm text-base-content/60'>
                When someone likes or comments on your posts, you will see it here.
              </p>
            </div>
          )}

          {notifications?.map((n) => (
            <article
              key={n._id}
              className={`flex items-start justify-between gap-3 rounded-2xl border border-base-300 p-4 shadow-sm ${
                n.isRead ? 'bg-base-100' : 'bg-sky-50'
              }`}
            >
              <div className='flex items-start gap-3'>
                <div className='avatar'>
                  <div className='w-11 rounded-full'>
                    <img
                      src={n.actor?.photo || 'https://placehold.co/100'}
                      alt={n.actor?.name}
                    />
                  </div>
                </div>

                <div>
                  <p className='text-sm'>
                    <span className='font-bold'>{n.actor?.name}</span>{' '}
                    <span className='text-base-content/70'>{textFor(n)}</span>
                  </p>

                  {n.entity?.body && (
                    <p className='mt-1 text-xs text-base-content/50 line-clamp-1'>
                      {n.entity.body}
                    </p>
                  )}

                  <div className='mt-2 flex items-center gap-3 text-xs'>
                    <span>{iconFor(n.type)}</span>
                    {!n.isRead && (
                      <button
                        onClick={() => markOne(n._id)}
                        className='text-sky-600 hover:underline cursor-pointer'
                      >
                        Mark as read
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <span className='shrink-0 text-xs text-base-content/50'>
                {dayjs(n.createdAt).fromNow()}
              </span>
            </article>
          ))}
        </section>
      </div>
    </main>
  )
}