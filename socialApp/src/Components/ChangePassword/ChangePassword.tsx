import { zodResolver } from '@hookform/resolvers/zod'
import axios from 'axios'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { FaEye, FaEyeSlash, FaSpinner } from 'react-icons/fa'
import { useNavigate } from 'react-router-dom'
import * as z from 'zod'
import { useMutation } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import axiosInstance from '../../Axios/AxiosInstance'

const toastOptions = { position: 'top-right', autoClose: 1000, closeOnClick: true } as const

const passwordRegex = /^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$%^&*-]).{8,}$/
const passwordMessage = 'password must have capital, small, number, special char and 8+ chars'

const schema = z.object({
  password: z.string().regex(passwordRegex, passwordMessage),
  newPassword: z.string().regex(passwordRegex, passwordMessage),
})

type ChangePasswordValues = z.infer<typeof schema>

type FieldConfigure = {
  name: keyof ChangePasswordValues
  type: string
  placeholder: string
}

const fields: FieldConfigure[] = [
  { name: 'password', type: 'password', placeholder: 'Enter your current password' },
  { name: 'newPassword', type: 'password', placeholder: 'Enter your new password' },
]

export default function ChangePassword() {
  const [showPassword, setShowPassword] = useState(false)
  const navigate = useNavigate()

  const form = useForm<ChangePasswordValues>({
    defaultValues: {
      password: '',
      newPassword: '',
    },
    resolver: zodResolver(schema),
    mode: 'all',
  })

  const { register, handleSubmit, formState, watch } = form
  const passwordValue = watch('password')

  const changePassword = (values: ChangePasswordValues) => {
    return axiosInstance.patch('/users/change-password', values)
  }

  const { mutate, isPending } = useMutation({
    mutationFn: changePassword,
    onSuccess: () => {
      toast.success('change password successfully', toastOptions)
      navigate('/')
    },
    onError: (error) => {
      const message = axios.isAxiosError(error) ? error.response?.data?.message : undefined
      toast.error(message || 'failed to change password', toastOptions)
    },
  })

  const handleChangePassword = (values: ChangePasswordValues) => {
    mutate(values)
  }

  return (
    <section className='flex min-h-[calc(100vh-7rem)] items-center justify-center bg-linear-to-br from-sky-50 via-white to-indigo-50 px-4 py-10 sm:px-6'>
      <div className='w-full max-w-2xl overflow-hidden rounded-3xl bg-white shadow-xl shadow-slate-200/70 ring-1 ring-slate-100'>
        <div className='px-6 pb-2 pt-8 text-center sm:px-10 sm:pt-10'>
          <span className='mb-3 inline-flex rounded-full bg-sky-100 px-3 py-1 text-sm font-semibold text-sky-700'>
            Secure your account
          </span>
          <h1 className='text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl'>
            Change Password
          </h1>
          <p className='mt-2 text-sm text-slate-500 sm:text-base'>
            Enter your current password and your new one.
          </p>
        </div>

        <form
          onSubmit={handleSubmit(handleChangePassword)}
          className='space-y-5 px-6 pb-8 pt-6 sm:px-10 sm:pb-10'
        >
          <div>
            {fields.map((field) => (
              <label key={field.name} className='form-control w-full relative'>
                <input
                  {...register(field.name)}
                  type={showPassword ? 'text' : field.type}
                  placeholder={field.placeholder}
                  autoComplete={field.name}
                  className='input input-bordered my-2 w-full rounded-xl border-slate-200 bg-slate-50 focus:border-sky-500 focus:bg-white focus:outline-none'
                />
                {field.name === 'password' && passwordValue && (
                  <span
                    className='absolute top-5 right-4 cursor-pointer'
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <FaEye /> : <FaEyeSlash />}
                  </span>
                )}
                {formState.errors[field.name] && (
                  <div role='alert' className='mt-2 text-sm font-medium text-red-600'>
                    <span>{formState.errors[field.name]?.message}</span>
                  </div>
                )}
              </label>
            ))}
          </div>

          <button
            disabled={isPending}
            type='submit'
            className='w-full disabled:cursor-not-allowed disabled:opacity-70 cursor-pointer flex justify-center rounded-xl bg-sky-600 px-4 py-3 text-base font-semibold text-white shadow-lg shadow-sky-600/30 transition hover:bg-sky-700'
          >
            {isPending ? <FaSpinner className='animate-spin' /> : 'Change Password'}
          </button>
        </form>
      </div>
    </section>
  )
}