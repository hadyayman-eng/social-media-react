import axios from 'axios'

const axiosInstance = axios.create({
  baseURL: 'https://route-posts.routemisr.com',
  timeout: 100000,
})

axiosInstance.interceptors.request.use((config) => {
  const token = localStorage.getItem('userToken')
  config.headers.Authorization = `Bearer ${token}`
  return config
})

export default axiosInstance