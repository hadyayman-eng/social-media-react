import { useRef, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import dayjs from 'dayjs'
import { IoNewspaperOutline } from 'react-icons/io5'
import { FaUserFriends, FaBookmark, FaUsers } from 'react-icons/fa'
import { FiMail } from 'react-icons/fi'
import { MdPhotoSizeSelectActual } from 'react-icons/md'
import { Button, Dropdown, Label, Modal } from '@heroui/react'
import axiosInstance from '../../Axios/AxiosInstance'
import useMyProfile from '../../Hooks/useMyProfile'
import CardPost from '../CardPost/CardPost'
import type { PostType } from '../../types/post.Type'

const toastOptions = { position: 'top-right', autoClose: 1000, closeOnClick: true } as const

export default function Profile() {
  const [activeTab, setActiveTab] = useState<'posts' | 'saved'>('posts')
  const [isOpen, setIsOpen] = useState(false)
  const [fileName, setFileName] = useState('')
  const imageInput = useRef<HTMLInputElement>(null)
  const queryClient = useQueryClient()

  // 1) بروفايل اليوزر
  const { data: profile } = useMyProfile()

  // Derived state: بنحسبها ومش بنخزنها في state
  const ageInDays = profile?.dateOfBirth
    ? dayjs().diff(dayjs(profile.dateOfBirth), 'day')
    : null

  // 2) بوستات اليوزر
  const { data: userPosts } = useQuery({
    queryKey: ['myPosts', profile?.id],
    queryFn: () => axiosInstance.get(`/users/${profile?.id}/posts`),
    select: (res) => {
      const d = res?.data?.data
      return (Array.isArray(d) ? d : d?.posts ?? []) as PostType[]
    },
    enabled: !!profile?.id,
  })

  // 3) البوستات المحفوظة (بنجرب اللينكين المحتملين)
  const getSavedPosts = async () => {
    try {
      return await axiosInstance.get('/users/bookmarks')
    } catch {
      return axiosInstance.get('/posts/bookmarks')
    }
  }

  const { data: savedPosts } = useQuery({
    queryKey: ['savedPosts'],
    queryFn: getSavedPosts,
    select: (res) => {
      const d = res?.data?.data
      return (Array.isArray(d) ? d : d?.bookmarks ?? d?.posts ?? []) as PostType[]
    },
  })

  const currentPosts = activeTab === 'posts' ? userPosts : savedPosts

  // 4) رفع صورة البروفايل
  const { mutate: uploadPhoto } = useMutation({
    mutationFn: (formData: FormData) => axiosInstance.put('/users/upload-photo', formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['getMyProfile'] })
      queryClient.invalidateQueries({ queryKey: ['AllPosts'] })
      queryClient.invalidateQueries({ queryKey: ['myPosts'] })
      setIsOpen(false)
      setFileName('')
      if (imageInput.current) imageInput.current.value = ''
      toast.success('upload photo Successfully', toastOptions)
    },
    onError: () => {
      toast.error('photo failed to update', toastOptions)
    },
  })

  const handleUploadPhoto = () => {
    const photo = imageInput.current?.files?.[0]
    if (!photo) {
      toast.error('please choose a photo first', toastOptions)
      return
    }
    const formData = new FormData()
    formData.append('photo', photo)
    uploadPhoto(formData)
  }

  return (
    <main className='min-h-screen bg-base-200 px-3 py-6 sm:px-5'>
      <title>Profile | socailApp</title>
      <div className='mx-auto max-w-7xl'>
        {/* هيدر البروفايل */}
        <section className='overflow-hidden rounded-3xl bg-base-100 shadow-md'>
          <div className='h-40 bg-linear-to-r from-slate-900 via-blue-900 to-sky-500 bg-cover bg-center sm:h-48' />

          <div className='relative px-4 pb-6 sm:px-8'>
            <div className='-mt-12 flex flex-col gap-5 md:-mt-16 md:flex-row md:items-end md:justify-between'>
              <div className='flex flex-col gap-4 sm:flex-row sm:items-end'>
                <div className='avatar'>
                  <div className='w-24 rounded-full border-4 border-base-100 shadow-md sm:w-28 md:w-32'>
                    <img
                      src={profile?.photo || 'https://placehold.co/150'}
                      alt={profile?.name}
                    />
                  </div>
                </div>

                <div className='space-y-1'>
                  <h1 className='text-2xl font-bold sm:text-3xl'>{profile?.name}</h1>
                  <p className='text-base text-base-content/60'>@{profile?.username}</p>

                  <div className='badge badge-primary badge-outline gap-2 mt-2'>
                    <FaUserFriends />
                    Route Posts member
                  </div>
                </div>
              </div>

              <Dropdown>
                <Button
                  aria-label='Menu'
                  variant='secondary'
                  className='min-w-9 w-9 h-9 p-0 rounded-full bg-slate-100 hover:bg-slate-200/80'
                >
                  <div className='avatar'>
                    <div className='w-9 rounded-full'>
                      <img
                        src={profile?.photo || 'https://placehold.co/150'}
                        alt={profile?.name}
                      />
                    </div>
                  </div>
                </Button>

                <Dropdown.Popover className='min-w-52 rounded-xl border border-slate-200 bg-white shadow-lg'>
                  <Dropdown.Menu className='space-y-0.5'>
                    <Dropdown.Item
                      id='upload-profile-photo'
                      textValue='upload profile photo'
                      className='rounded-lg px-2.5 py-2 text-sm text-slate-700 hover:bg-blue-50'
                      onAction={() => setIsOpen(true)}
                    >
                      <Label className='cursor-pointer'>Upload profile photo</Label>
                    </Dropdown.Item>
                  </Dropdown.Menu>
                </Dropdown.Popover>
              </Dropdown>
            </div>
          </div>
        </section>

        {/* الإحصائيات + About */}
        <div className='mt-5 grid grid-cols-1 gap-5 lg:grid-cols-3'>
          <div className='lg:col-span-2'>
            <div className='grid grid-cols-3 gap-2 sm:gap-3'>
              <div className='stat rounded-2xl border border-base-300 bg-base-100 px-3 py-3 text-center'>
                <div className='stat-title text-xs font-bold'>Followers</div>
                <div className='stat-value text-2xl'>{profile?.followersCount}</div>
              </div>
              <div className='stat rounded-2xl border border-base-300 bg-base-100 px-3 py-3 text-center'>
                <div className='stat-title text-xs font-bold'>Following</div>
                <div className='stat-value text-2xl'>{profile?.followingCount}</div>
              </div>
              <div className='stat rounded-2xl border border-base-300 bg-base-100 px-3 py-3 text-center'>
                <div className='stat-title text-xs font-bold'>Bookmarks</div>
                <div className='stat-value text-2xl'>{profile?.bookmarksCount}</div>
              </div>
            </div>

            <div className='card mt-5 rounded-3xl border border-base-300 bg-base-100 p-5 shadow-sm'>
              <h2 className='mb-3 text-lg font-bold'>About</h2>
              <p className='flex items-center gap-2 text-sm text-base-content/70'>
                <FiMail /> {profile?.email}
              </p>
              <p className='mt-2 flex items-center gap-2 text-sm text-base-content/70'>
                <FaUsers /> Active on Route Posts
              </p>
              {ageInDays !== null && (
                <p className='mt-2 text-sm text-base-content/70'>
                  Age in days: {ageInDays}
                </p>
              )}
            </div>
          </div>

          <div className='flex flex-col gap-3'>
            <button
              onClick={() => setActiveTab('posts')}
              className='btn btn-outline justify-start rounded-2xl border-base-300 text-sm font-bold'
            >
              MY POSTS
            </button>
            <button
              onClick={() => setActiveTab('saved')}
              className='btn btn-outline justify-start rounded-2xl border-base-300 text-sm font-bold'
            >
              SAVED POSTS
            </button>
          </div>
        </div>

        {/* التابات */}
        <div className='mt-5 flex items-center gap-2 rounded-2xl border border-base-300 bg-base-100 p-2 shadow-sm'>
          <button
            onClick={() => setActiveTab('posts')}
            className={`btn btn-sm gap-2 rounded-xl border-0 ${
              activeTab === 'posts' ? 'bg-base-200 font-bold' : 'btn-ghost'
            }`}
          >
            <IoNewspaperOutline /> My Posts
          </button>

          <button
            onClick={() => setActiveTab('saved')}
            className={`btn btn-sm gap-2 rounded-xl border-0 ${
              activeTab === 'saved' ? 'bg-base-200 font-bold' : 'btn-ghost'
            }`}
          >
            <FaBookmark /> Saved
          </button>
        </div>

        {/* البوستات */}
        <section className='mx-auto mt-5 flex w-full max-w-4xl flex-col gap-5'>
          {(currentPosts?.length ?? 0) > 0 ? (
            currentPosts?.map((post) => <CardPost key={post.id} post={post} />)
          ) : (
            <div className='card items-center gap-3 bg-base-100 py-12 text-center shadow-sm'>
              <IoNewspaperOutline size={40} className='text-base-content/30' />
              <h3 className='text-lg font-bold'>No Posts Found</h3>
              <p className='text-sm text-base-content/60'>
                There are no posts to show here yet.
              </p>
            </div>
          )}
        </section>
      </div>

      {/* مودال رفع الصورة */}
      <Modal isOpen={isOpen} onOpenChange={setIsOpen}>
        <Modal.Backdrop>
          <Modal.Container>
            <Modal.Dialog className='sm:max-w-lg rounded-2xl border border-slate-200 bg-white'>
              <Modal.CloseTrigger />
              <Modal.Header className='border-b border-slate-100 pb-3'>
                <Modal.Heading className='text-lg font-semibold text-slate-800'>
                  Update Photo
                </Modal.Heading>
              </Modal.Header>

              <Modal.Body className='space-y-4 py-4'>
                <p className='text-sm text-slate-600'>
                  Choose a photo from your device, then press Save.
                </p>
              </Modal.Body>

              <Modal.Footer className='flex items-center justify-between border-t border-slate-100 pt-3'>
                <label
                  htmlFor='profilePhoto'
                  className='inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer'
                >
                  <MdPhotoSizeSelectActual className='text-2xl text-emerald-600' />
                  <span className='max-w-40 truncate'>{fileName || 'Photo'}</span>
                  <input
                    ref={imageInput}
                    onChange={(e) => setFileName(e.target.files?.[0]?.name ?? '')}
                    hidden
                    type='file'
                    id='profilePhoto'
                  />
                </label>

                <Button
                  onPress={handleUploadPhoto}
                  className='w-fit rounded-xl px-3.5 py-2 text-sm font-medium'
                >
                  Save
                </Button>
              </Modal.Footer>
            </Modal.Dialog>
          </Modal.Container>
        </Modal.Backdrop>
      </Modal>
    </main>
  )
}