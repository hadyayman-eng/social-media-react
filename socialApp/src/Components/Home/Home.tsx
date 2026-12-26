import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import axiosInstance from '../../Axios/AxiosInstance'
import type { PostType } from '../../types/post.Type'
import type { SuggestedUser } from '../../types/user.Type'
import CardPost from '../CardPost/CardPost'
import Loading from '../Loading/Loading'
import PostCreation from '../PostCreation/PostCreation'

const toastOptions = { position: 'top-right', autoClose: 1000, closeOnClick: true } as const

export default function Home() {
  const queryClient = useQueryClient()

  // 1) البوستات
  const getAllPosts = () => {
    return axiosInstance.get('/posts')
  }

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['AllPosts'],
    queryFn: getAllPosts,
    select: (data) => data?.data.data.posts,
  })

  // 2) مقترحات المتابعة
  const getSuggestions = () => {
    return axiosInstance.get('/users/suggestions?limit=10')
  }

  const { data: suggestions } = useQuery({
    queryKey: ['getMyFollow'],
    queryFn: getSuggestions,
    select: (res) => {
      const d = res?.data?.data
      return (Array.isArray(d) ? d : d?.suggestions ?? d?.users ?? []) as SuggestedUser[]
    },
  })

  // 3) متابعة يوزر (بنجرب اللينكين المحتملين)
  const followUser = async (userId: string) => {
    try {
      return await axiosInstance.put(`/users/${userId}/follow`)
    } catch {
      return axiosInstance.put('/users/follow', { userId })
    }
  }

  const { mutate: follow, isPending } = useMutation({
    mutationFn: followUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['getMyFollow'] })
      queryClient.invalidateQueries({ queryKey: ['getMyProfile'] })
      toast.success('followed successfully', toastOptions)
    },
    onError: () => {
      toast.error('failed to follow', toastOptions)
    },
  })

  if (isLoading) {
    return <Loading />
  }

  if (isError) {
    return (
      <h1 className='flex justify-center w-[50%] p-5 bg-red-300 text-4xl text-white rounded-2xl mx-auto'>
        {error.message}
      </h1>
    )
  }

  return (
    <>
      <title>Home | socailApp</title>
      <div>
        <PostCreation />

        {(suggestions?.length ?? 0) > 0 && (
          <section className='w-full sm:w-[70%] md:w-[60%] lg:w-[45%] mx-auto py-4'>
            <div className='rounded-2xl border border-base-300 bg-base-100 p-4 shadow-sm'>
              <h2 className='mb-3 text-lg font-bold'>Who to follow</h2>

              <div className='flex flex-col gap-3'>
                {suggestions?.map((user) => (
                  <div
                    key={user._id}
                    className='flex items-center justify-between gap-3 rounded-xl border border-base-200 p-3'
                  >
                    <div className='flex items-center gap-3'>
                      <div className='avatar'>
                        <div className='w-10 rounded-full'>
                          <img src={user.photo || 'https://placehold.co/100'} alt={user.name} />
                        </div>
                      </div>
                      <div>
                        <p className='text-sm font-bold'>{user.name}</p>
                        <p className='text-xs text-base-content/60'>@{user.username}</p>
                      </div>
                    </div>

                    <button
                      disabled={isPending}
                      onClick={() => follow(user._id)}
                      className='btn btn-sm btn-primary rounded-xl'
                    >
                      Follow
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {data?.map((post: PostType) => (
          <CardPost key={post.id} post={post} />
        ))}
      </div>
    </>
  )
}