import { useForm } from 'react-hook-form'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { AiOutlineLoading3Quarters } from 'react-icons/ai'
import { IoSend } from 'react-icons/io5'
import { MdPhotoSizeSelectActual } from 'react-icons/md'
import axiosInstance from '../../Axios/AxiosInstance'

interface ValuesComment {
  content: string
  image: FileList | null
}

export default function CommentCreation({ postId }: { postId: string }) {
  const queryClient = useQueryClient()

  const { register, handleSubmit, reset } = useForm<ValuesComment>({
    defaultValues: {
      content: '',
      image: null,
    },
  })

  const createComment = (formData: FormData) => {
    return axiosInstance.post(`/posts/${postId}/comments`, formData)
  }

  const { isPending, mutate } = useMutation({
    mutationFn: createComment,
        onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['AllComments'] })
      queryClient.invalidateQueries({ queryKey: ['AllPosts'] })
      queryClient.invalidateQueries({ queryKey: ['details'] })
      reset()
    },
  })

  const handleCreateComment = (values: ValuesComment) => {
    const content = values?.content
    const image = values?.image?.[0]

    if (!content && !image) {
      return
    }

    const formData = new FormData()
    if (content) formData.append('content', content)
    if (image) formData.append('image', image)

    mutate(formData)
  }

  return (
    <form onSubmit={handleSubmit(handleCreateComment)} className='w-full my-2 px-5'>
      <div className='bg-white border border-slate-200/80 rounded-2xl p-2.5 shadow-xs transition focus-within:ring-2'>
        <div className='flex items-center gap-2'>
          <input
            {...register('content')}
            type='text'
            className='w-full bg-transparent outline-none text-sm px-2'
            placeholder='Write a comment...'
          />
          <label htmlFor={`commentImage-${postId}`}>
            <MdPhotoSizeSelectActual className='text-2xl cursor-pointer' />
          </label>
          <input hidden id={`commentImage-${postId}`} type='file' {...register('image')} />
          <button
            type='submit'
            disabled={isPending}
            className='rounded-full bg-blue-600 text-white p-2 cursor-pointer'
          >
            {isPending ? <AiOutlineLoading3Quarters className='animate-spin' /> : <IoSend />}
          </button>
        </div>
      </div>
    </form>
  )
}