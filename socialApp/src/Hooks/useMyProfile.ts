import { useQuery } from '@tanstack/react-query'
import axiosInstance from '../Axios/AxiosInstance'
import type { ProfileType } from '../types/user.Type'

export default function useMyProfile() {
  return useQuery({
    queryKey: ['getMyProfile'],
    queryFn: () => axiosInstance.get('/users/profile-data'),
    select: (res) => res?.data?.data?.user as ProfileType | undefined,
    enabled: !!localStorage.getItem('userToken'),
  })
}