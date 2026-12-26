import { useQuery } from '@tanstack/react-query'
import { useParams } from 'react-router-dom'
import axiosInstance from '../../Axios/AxiosInstance'
import type { PostType } from '../../types/post.Type'
import CardPost from '../CardPost/CardPost'
import Loading from '../Loading/Loading'

export default function PostDetails() {
  const { id } = useParams()

  const getPostDetails = () => {
    return axiosInstance.get(`/posts/${id}`)
  }

  const { data, isLoading } = useQuery({
    queryKey: ['details', id],
    queryFn: getPostDetails,
    select: (data) => data?.data?.data?.post,
  })

  const getAllComments = () => {
    return axiosInstance.get(`/posts/${id}/comments`)
  }

  const { data: comments } = useQuery({
    queryKey: ['AllComments', id],
    queryFn: getAllComments,
    select: (data) => data?.data?.data?.comments,
  })

  if (isLoading) {
    return <Loading />
  }

  return (
    <>
      <title>Post Details | socailApp</title>
      <CardPost comments={comments} post={data as PostType} />
    </>
  )
}