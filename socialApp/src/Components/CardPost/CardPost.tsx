import { useContext, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button, Dropdown, Label, Modal } from '@heroui/react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import { BsThreeDots } from 'react-icons/bs'
import { AiOutlineLike } from 'react-icons/ai'
import { CiShare2 } from 'react-icons/ci'
import { FaRegComment } from 'react-icons/fa'
import { MdPhotoSizeSelectActual } from 'react-icons/md'
import { IoMdCloseCircleOutline } from 'react-icons/io'
import axiosInstance from '../../Axios/AxiosInstance'
import { UserContext } from '../../Context/UserContext'
import type { PostType } from '../../types/post.Type'
import type { AllCommentsType } from '../../types/AllComments.type'
import SingleComment from '../SingleComment/SingleComment'
import CommentCreation from '../CommentCreation/CommentCreation'
import SharePreview from '../SharePreview/SharePreview'

dayjs.extend(relativeTime)

const toastOptions = { position: 'top-right', autoClose: 1000, closeOnClick: true } as const

interface CardPostTypes {
  post: PostType
  comments?: AllCommentsType[]
}

export default function CardPost({ post, comments }: CardPostTypes) {
  const { myId } = useContext(UserContext)
  const queryClient = useQueryClient()

  const isLiked = myId ? post?.likes?.includes(myId) : false
  const isMyPost = myId !== null && myId === post?.user?._id

  // modals
  const [isOpen, setIsOpen] = useState(false)
  const [isOpenShare, setIsOpenShare] = useState(false)
  const [isUploaded, setIsUploaded] = useState<string | null>(null)
  const textInput = useRef<HTMLTextAreaElement>(null)
  const imageInput = useRef<HTMLInputElement>(null)
  const textInputShare = useRef<HTMLTextAreaElement>(null)

    const refreshPosts = () => {
    queryClient.invalidateQueries({ queryKey: ['AllPosts'] })
    queryClient.invalidateQueries({ queryKey: ['details'] })
    queryClient.invalidateQueries({ queryKey: ['myPosts'] })
    queryClient.invalidateQueries({ queryKey: ['savedPosts'] })
    queryClient.invalidateQueries({ queryKey: ['getMyProfile'] })
  }

  const handleImagePreview = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setIsUploaded(URL.createObjectURL(file))
    }
  }

  const handleRemoveImage = () => {
    setIsUploaded(null)
    if (imageInput.current) {
      imageInput.current.value = ''
    }
  }

  // delete post
  const { mutate: deletePost } = useMutation({
    mutationFn: () => axiosInstance.delete(`/posts/${post?.id}`),
    onSuccess: () => {
      refreshPosts()
      toast.success('post deleted Successfully', toastOptions)
    },
    onError: () => {
      toast.error('post failed to delete', toastOptions)
    },
  })

  // update post
  const prepareData = () => {
    const body = textInput.current?.value
    const image = imageInput.current?.files?.[0]

    const formData = new FormData()
    if (body) formData.append('body', body)
    if (image) formData.append('image', image)
    return formData
  }

  const { mutate: updating } = useMutation({
    mutationFn: (formData: FormData) => axiosInstance.put(`/posts/${post?.id}`, formData),
    onSuccess: () => {
      refreshPosts()
      setIsOpen(false)
      setIsUploaded(null)
      toast.success('post updated Successfully', toastOptions)
    },
    onError: () => {
      toast.error('post failed to update', toastOptions)
    },
  })

  // like / unlike
      const { mutate: likeAndUnLike } = useMutation({
    mutationFn: () => axiosInstance.put(`/posts/${post?.id}/like`),
    onSuccess: () => {
      refreshPosts()
      toast.success(isLiked ? 'unLike post' : 'Like post', toastOptions)
    },
    onError: () => {
      toast.error('failed to like post', toastOptions)
    },
  })

  // bookmark / unbookmark
  const { mutate: bookmarkAndUnBookmark } = useMutation({
    mutationFn: () => axiosInstance.put(`/posts/${post?.id}/bookmark`),
    onSuccess: () => {
      refreshPosts()
      toast.success(post?.bookmarked ? 'UnSave Post' : 'Save Post', toastOptions)
    },
    onError: () => {
      toast.error('post fail to save', toastOptions)
    },
  })

  // share post
  const prepareDataShare = () => {
    const body = textInputShare.current?.value
    const formData = new FormData()
    if (body) formData.append('body', body)
    return formData
  }

  const { mutate: sharing } = useMutation({
    mutationFn: (formData: FormData) => axiosInstance.post(`/posts/${post?.id}/share`, formData),
    onSuccess: () => {
      refreshPosts()
      setIsOpenShare(false)
      toast.success('share Post', toastOptions)
    },
    onError: () => {
      toast.error('post fail to share', toastOptions)
    },
  })

  return (
    <div className='w-full sm:w-[70%] md:w-[60%] lg:w-[45%] mx-auto py-4'>
      <div className='card bg-white shadow-sm'>
        <div className='header'>
          <div className='p-5 flex justify-between items-center'>
            <div className='flex items-center space-x-2'>
              <div>
                <img src={post?.user?.photo} alt={post?.user?.name} className='size-9 rounded-full' />
              </div>
              <div>
                <h6 className='text-[12px] font-semibold'>{post?.user?.name}</h6>
                <div className='flex items-center space-x-2'>
                  <span className='text-slate-500 text-[12px]'>{post?.user?.username}</span>
                  <p className='text-[#62748E] text-[12px]'>{dayjs(post?.createdAt).fromNow()}</p>
                </div>
              </div>
            </div>

            <Dropdown>
              <Button aria-label='Menu' variant='secondary'>
                <BsThreeDots className='text-lg' />
              </Button>
              <Dropdown.Popover>
                <Dropdown.Menu>
                  <Dropdown.Item
                    onAction={() => bookmarkAndUnBookmark()}
                    id='save-post'
                    textValue='save post'
                  >
                    <Label className='cursor-pointer'>
                      {post?.bookmarked ? 'UnSave Post' : 'Save Post'}
                    </Label>
                  </Dropdown.Item>

                  {isMyPost && (
                    <Dropdown.Item
                      onAction={() => setIsOpen(true)}
                      id='update-post'
                      textValue='update post'
                    >
                      <Label className='cursor-pointer'>Update Post</Label>
                    </Dropdown.Item>
                  )}

                  {isMyPost && (
                    <Dropdown.Item
                      onAction={() => deletePost()}
                      id='delete-post'
                      textValue='delete post'
                      variant='danger'
                    >
                      <Label className='cursor-pointer'>Delete Post</Label>
                    </Dropdown.Item>
                  )}
                </Dropdown.Menu>
              </Dropdown.Popover>
            </Dropdown>
          </div>
        </div>

        {post?.isShare && post?.sharedPost && <SharePreview post={post.sharedPost} />}

        {post?.image && (
          <figure>
            <img src={post?.image} alt={post?.body} />
          </figure>
        )}

        <div className='card-body p-5'>
          {post?.body && <h2 className='card-title'>{post?.body}</h2>}
        </div>

        <div className='footer p-5 flex justify-between items-center'>
          <div className='like flex items-center space-x-1'>
            <div className='bg-blue-600 rounded-full text-white p-1'>
              <AiOutlineLike />
            </div>
            <p className='text-slate-400'>{post?.likesCount} likes</p>
          </div>
          <div className='flex items-center space-x-3'>
            <div className='share flex items-center space-x-1'>
              <CiShare2 />
              <p className='text-slate-400'>{post?.sharesCount} shares</p>
            </div>
            <div className='comment flex items-center space-x-1'>
              <p className='text-slate-400'>{post?.commentsCount} comments</p>
            </div>
            <div className='details'>
              <h6 className='text-blue-500 hover:bg-slate-400 transition-all duration-200 p-1 rounded-2xl cursor-pointer'>
                <Link to={`/postdetails/${post?.id}`}>view details</Link>
              </h6>
            </div>
          </div>
        </div>

        <div className='icons p-5 flex items-center justify-between border-t-2 border-slate-200'>
          <div
            onClick={() => likeAndUnLike()}
            className='flex cursor-pointer items-center space-x-1 hover:bg-slate-400 px-8 py-2 transition-all duration-200'
          >
            <AiOutlineLike className={isLiked ? 'text-blue-600' : ''} />
            <span className={isLiked ? 'text-blue-600' : ''}>like</span>
          </div>
          <div className='flex cursor-pointer items-center space-x-1 hover:bg-slate-400 px-8 py-2 transition-all duration-200'>
            <FaRegComment />
            <span>comment</span>
          </div>
          <div
            onClick={() => setIsOpenShare(true)}
            className='flex cursor-pointer items-center space-x-1 hover:bg-slate-400 px-8 py-2 transition-all duration-200'
          >
            <CiShare2 />
            <span>share</span>
          </div>
        </div>

        {post?.topComment && (
          <SingleComment comment={post.topComment} postId={post?.id} isTop />
        )}

        <CommentCreation postId={post?.id} />

        {comments
          ?.filter((comment) => comment?._id !== post?.topComment?._id)
          .map((comment) => (
            <SingleComment comment={comment} postId={post?.id} key={comment?._id} />
          ))}
      </div>

      {/* Update modal */}
      <Modal isOpen={isOpen} onOpenChange={setIsOpen}>
        <Modal.Backdrop>
          <Modal.Container>
            <Modal.Dialog className='sm:max-w-105'>
              <Modal.CloseTrigger />
              <Modal.Header>
                <Modal.Heading>Update Post</Modal.Heading>
              </Modal.Header>
              <Modal.Body className='space-y-4 py-4'>
                <textarea
                  ref={textInput}
                  defaultValue={post?.body}
                  rows={4}
                  className='w-full rounded-xl p-3.5 bg-slate-50 border border-slate-200 outline-none'
                  placeholder="what's in your mind..!"
                ></textarea>

                <div className='flex items-center gap-3'>
                  <label htmlFor={`updateImage-${post?.id}`}>
                    <MdPhotoSizeSelectActual className='cursor-pointer text-3xl' />
                  </label>
                  <input
                    ref={imageInput}
                    onChange={handleImagePreview}
                    hidden
                    type='file'
                    id={`updateImage-${post?.id}`}
                  />
                </div>

                {isUploaded && (
                  <div className='relative'>
                    <img
                      src={isUploaded}
                      alt='preview'
                      className='pointer-events-none aspect-square w-full rounded-2xl object-cover select-none'
                    />
                    <IoMdCloseCircleOutline
                      onClick={handleRemoveImage}
                      className='absolute top-2.5 right-2.5 text-2xl cursor-pointer'
                    />
                  </div>
                )}
              </Modal.Body>
              <Modal.Footer>
                <Button onPress={() => updating(prepareData())} className='w-fit'>
                  Save
                </Button>
              </Modal.Footer>
            </Modal.Dialog>
          </Modal.Container>
        </Modal.Backdrop>
      </Modal>

      {/* Share modal */}
      <Modal isOpen={isOpenShare} onOpenChange={setIsOpenShare}>
        <Modal.Backdrop>
          <Modal.Container>
            <Modal.Dialog className='sm:max-w-105'>
              <Modal.CloseTrigger />
              <Modal.Header>
                <Modal.Heading>Share Post</Modal.Heading>
              </Modal.Header>
              <Modal.Body>
                <textarea
                  ref={textInputShare}
                  rows={4}
                  className='w-full rounded-xl p-3.5 bg-slate-50 border border-slate-200 outline-none'
                  placeholder='Say something about this post...'
                ></textarea>
              </Modal.Body>
              <Modal.Footer className='flex items-center justify-between border-t border-slate-100'>
                <Button
                  onPress={() => sharing(prepareDataShare())}
                  className='w-fit rounded-xl px-5 font-medium'
                >
                  share post
                </Button>
              </Modal.Footer>
            </Modal.Dialog>
          </Modal.Container>
        </Modal.Backdrop>
      </Modal>
    </div>
  )
}