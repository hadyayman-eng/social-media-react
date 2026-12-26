import { useContext, useRef, useState } from 'react'
import axios from 'axios'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { FaRegEdit, FaRegTrashAlt } from 'react-icons/fa'
import { toast } from 'react-toastify'
import axiosInstance from '../../Axios/AxiosInstance'
import { UserContext } from '../../Context/UserContext'
import type { TopComment } from '../../types/post.Type'

const toastOptions = { position: 'top-right', autoClose: 1000, closeOnClick: true } as const

interface SingleCommentProps {
  comment: TopComment
  postId: string
  isTop?: boolean
}

const getMessage = (error: unknown, fallback: string) => {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.message || fallback
  }
  return fallback
}

export default function SingleComment({ comment, postId, isTop }: SingleCommentProps) {
  const { myId } = useContext(UserContext)
  const queryClient = useQueryClient()
  const [isEditing, setIsEditing] = useState(false)
  const editInput = useRef<HTMLInputElement>(null)

  const isMyComment = myId !== null && myId === comment?.commentCreator?._id

  const refreshComments = () => {
    queryClient.invalidateQueries({ queryKey: ['AllComments'] })
    queryClient.invalidateQueries({ queryKey: ['AllPosts'] })
    queryClient.invalidateQueries({ queryKey: ['details'] })
    queryClient.invalidateQueries({ queryKey: ['myPosts'] })
    queryClient.invalidateQueries({ queryKey: ['savedPosts'] })
  }

  // تعديل الكومنت
  const { mutate: updateComment, isPending: isSaving } = useMutation({
    mutationFn: (formData: FormData) =>
      axiosInstance.put(`/posts/${postId}/comments/${comment._id}`, formData),
    onSuccess: () => {
      refreshComments()
      setIsEditing(false)
      toast.success('comment updated successfully', toastOptions)
    },
    onError: (error) => {
      toast.error(getMessage(error, 'failed to update comment'), toastOptions)
    },
  })

  // حذف الكومنت
  const { mutate: deleteComment, isPending: isDeleting } = useMutation({
    mutationFn: () => axiosInstance.delete(`/posts/${postId}/comments/${comment._id}`),
    onSuccess: () => {
      refreshComments()
      toast.success('comment deleted successfully', toastOptions)
    },
    onError: (error) => {
      toast.error(getMessage(error, 'failed to delete comment'), toastOptions)
    },
  })

  const handleSave = () => {
    const content = editInput.current?.value.trim()

    if (!content) {
      toast.error('comment can not be empty', toastOptions)
      return
    }

    if (content === comment.content) {
      setIsEditing(false)
      return
    }

    const formData = new FormData()
    formData.append('content', content)
    updateComment(formData)
  }

  return (
    <div className='topcomment p-5'>
      <div className='px-5 pt-2 pb-4 bg-[#F8FAFC] rounded-2xl'>
        {isTop && (
          <span className='uppercase text-[12px] text-[#62748E]'>top comment</span>
        )}
        <div className='detailComment flex items-start space-x-2 pt-2'>
          <figure>
            <img
              className='size-10 rounded-full'
              src={comment.commentCreator?.photo}
              alt={comment.commentCreator?.name}
            />
          </figure>
          <div className='bg-[#FFFFFF] rounded-2xl w-full px-3 pt-3 pb-2'>
            <h5>{comment.commentCreator?.name}</h5>

            {isEditing ? (
              <div className='mt-1 flex items-center gap-2'>
                <input
                  ref={editInput}
                  defaultValue={comment.content}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSave()
                  }}
                  className='input input-sm input-bordered w-full rounded-xl'
                />
                <button
                  onClick={handleSave}
                  disabled={isSaving}
                  className='btn btn-sm btn-primary cursor-pointer'
                >
                  Save
                </button>
                <button
                  onClick={() => setIsEditing(false)}
                  className='btn btn-sm cursor-pointer'
                >
                  Cancel
                </button>
              </div>
            ) : (
              <p>{comment.content}</p>
            )}

            {comment.image && (
              <img
                src={comment.image}
                alt='comment'
                className='mt-2 mb-2 max-h-64 rounded-xl object-cover'
              />
            )}

            {isMyComment && !isEditing && (
              <div className='mt-2 flex items-center gap-4 text-xs'>
                <button
                  onClick={() => setIsEditing(true)}
                  className='flex items-center gap-1 cursor-pointer hover:text-blue-600'
                >
                  <FaRegEdit /> Edit
                </button>
                <button
                  onClick={() => deleteComment()}
                  disabled={isDeleting}
                  className='flex items-center gap-1 cursor-pointer text-red-600 disabled:opacity-60'
                >
                  <FaRegTrashAlt /> Delete
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}