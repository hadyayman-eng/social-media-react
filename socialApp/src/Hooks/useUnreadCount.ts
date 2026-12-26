import { useQuery } from '@tanstack/react-query'
import axiosInstance from '../Axios/AxiosInstance'

export default function useUnreadCount() {
  return useQuery({
    queryKey: ['unreadCount'],
    queryFn: () => axiosInstance.get('/notifications/unread-count'),
    select: (res) => {
      const d = res?.data?.data
      if (typeof d === 'number') return d
      return Number(d?.unreadCount ?? d?.count ?? 0)
    },
    enabled: !!localStorage.getItem('userToken'),
  })
}