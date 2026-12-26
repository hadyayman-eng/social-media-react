import { useRef, useState } from 'react'
import { Button, Modal } from '@heroui/react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import useMyProfile from '../../Hooks/useMyProfile'
import { MdPhotoSizeSelectActual } from 'react-icons/md'
import { IoMdCloseCircleOutline } from 'react-icons/io'
import { toast } from 'react-toastify'
import axiosInstance from '../../Axios/AxiosInstance'

const toastOptions = { position: 'top-right', autoClose: 1000, closeOnClick: true } as const

export default function PostCreation() {
  const [isOpen, setIsOpen] = useState(false)
  const [isUploaded, setIsUploaded] = useState<string | null>(null)
  const textInput = useRef<HTMLTextAreaElement>(null)
  const imageInput = useRef<HTMLInputElement>(null)
  const queryClient = useQueryClient()
  const { data: profile } = useMyProfile()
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

  function prepareData() {
    const body = textInput.current?.value
    const image = imageInput.current?.files?.[0]

    if (!body && !image) {
      return null
    }

    const formData = new FormData()
    if (body) formData.append('body', body)
    if (image) formData.append('image', image)
    return formData
  }

  const { mutate } = useMutation({
    mutationFn: (formData: FormData) => axiosInstance.post('/posts', formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['AllPosts'] })
      setIsOpen(false)
      setIsUploaded(null)
      if (textInput.current) textInput.current.value = ''
      if (imageInput.current) imageInput.current.value = ''
      toast.success('Post created successfully', toastOptions)
    },
    onError: () => {
      toast.error('post failed to create', toastOptions)
    },
  })

  const handleCreatePost = () => {
    const formData = prepareData()
    if (formData) {
      mutate(formData)
    }
  }

  return (
    <>
      <div className='w-full sm:w-[70%] md:w-[60%] lg:w-[45%] mx-auto py-4'>
        <div className='bg-slate-200 p-5 rounded-2xl flex space-x-2 items-center'>
          <div className='avatar'>
            <div className='w-10 rounded-full'>
              <img
                src={profile?.photo || 'https://img.daisyui.com/images/profile/demo/2@94.webp'}
                alt={profile?.name}
              />
            </div>
          </div>
          <input
            onClick={() => setIsOpen(true)}
            readOnly
            className='w-full p-3 rounded-2xl bg-transparent outline-none cursor-pointer'
            placeholder="what's in your mind...!"
          />
        </div>

        <Modal isOpen={isOpen} onOpenChange={setIsOpen}>
          <Modal.Backdrop>
            <Modal.Container>
              <Modal.Dialog className='sm:max-w-105'>
                <Modal.CloseTrigger />
                <Modal.Header>
                  <Modal.Heading>Create Post</Modal.Heading>
                </Modal.Header>
                <Modal.Body className='space-y-4'>
                  <textarea
                    ref={textInput}
                    className='w-full rounded-2xl p-4 bg-slate-300 outline-none'
                    placeholder='create Post'
                    rows={4}
                  ></textarea>

                  <label htmlFor='createPostImage'>
                    <MdPhotoSizeSelectActual className='cursor-pointer text-4xl' />
                  </label>
                  <input
                    ref={imageInput}
                    hidden
                    onChange={handleImagePreview}
                    type='file'
                    id='createPostImage'
                  />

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
                  <Button onPress={handleCreatePost} className='w-fit'>
                    Continue
                  </Button>
                </Modal.Footer>
              </Modal.Dialog>
            </Modal.Container>
          </Modal.Backdrop>
        </Modal>
      </div>
    </>
  )
}