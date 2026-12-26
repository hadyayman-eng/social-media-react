import { zodResolver } from '@hookform/resolvers/zod'
import axios from 'axios'
import { useContext, useState } from 'react'
import { useForm } from 'react-hook-form'
import { FaEye, FaEyeSlash, FaSpinner } from 'react-icons/fa'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import * as z from 'zod'
import axiosInstance from '../../Axios/AxiosInstance'
import { UserContext } from '../../Context/UserContext'

const schema = z.object({
  email: z.email('invalid email'),
  password: z
    .string()
    .regex(
      /^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$%^&*-]).{8,}$/,
      'password must have capital, small, number, special char and 8+ chars'
    ),
})

type LoginValues = z.infer<typeof schema>

type FieldConfigure = {
  name: keyof LoginValues
  type?: string
  placeholder: string
}

const fields: FieldConfigure[] = [
  { name: 'email', type: 'email', placeholder: 'Enter your email' },
  { name: 'password', type: 'password', placeholder: 'Enter your password' },
]

export default function Login() {
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const navigate = useNavigate()
  const { setUserToken } = useContext(UserContext)

  const form = useForm<LoginValues>({
    defaultValues: {
      email: '',
      password: '',
    },
    resolver: zodResolver(schema),
    mode: 'all',
  })

  const { register, handleSubmit, formState, watch } = form
  const passwordValue = watch('password')

  const handleLogin = async (values: LoginValues) => {
    console.log(values)
    try {
      setIsLoading(true)
      const { data } = await axiosInstance.post('/users/signin', values)
      console.log(data)
      setUserToken(data.data.token)
      localStorage.setItem('userToken', data.data.token)
      toast.success(data.message, { position: 'top-right', autoClose: 1000, closeOnClick: true })
      navigate('/')
    } catch (error) {
      if (axios.isAxiosError(error)) {
        console.log(error?.response?.data?.message)
        toast.error(error?.response?.data?.message, { position: 'top-right', autoClose: 1000, closeOnClick: true })
      }
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <section className='flex min-h-[calc(100vh-7rem)] items-center justify-center bg-linear-to-br from-sky-50 via-white to-indigo-50 px-4 py-10 sm:px-6'>
      <div className='w-full max-w-2xl overflow-hidden rounded-3xl bg-white shadow-xl shadow-slate-200/70 ring-1 ring-slate-100'>
        <div className='px-6 pb-2 pt-8 text-center sm:px-10 sm:pt-10'>
          <span className='mb-3 inline-flex rounded-full bg-sky-100 px-3 py-1 text-sm font-semibold text-sky-700'>
            Log in to my socail App
          </span>
          <h1 className='text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl'>
            Log in
          </h1>
          <p className='mt-2 text-sm text-slate-500 sm:text-base'>
            Log in and continue your social journey.
          </p>
        </div>

        <form
          onSubmit={handleSubmit(handleLogin)}
          className='space-y-5 px-6 pb-8 pt-6 sm:px-10 sm:pb-10'
        >
          <div>
            {fields.map((field) => (
              <label key={field.name} className='form-control w-full relative'>
                <input
                  {...register(field.name)}
                  type={field.name === 'password' && showPassword ? 'text' : field.type}
                  placeholder={field.placeholder}
                  autoComplete={field.name}
                  className='input input-bordered my-2 w-full rounded-xl border-slate-200 bg-slate-50 focus:border-sky-500 focus:bg-white focus:outline-none'
                />
                {field.name === 'password' && passwordValue && (
                  <span
                    className='absolute top-2 right-4 cursor-pointer'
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
            disabled={isLoading}
            type='submit'
            className='w-full disabled:cursor-not-allowed disabled:opacity-70 cursor-pointer flex justify-center rounded-xl bg-sky-600 px-4 py-3 text-base font-semibold text-white shadow-lg shadow-sky-600/30 transition hover:bg-sky-700'
          >
            {isLoading ? <FaSpinner className='animate-spin' /> : 'Log in'}
          </button>

          <p className='text-center text-sm text-slate-500'>
            Don't have an account?{' '}
            <Link to='/register' className='font-semibold text-sky-700 hover:text-sky-800'>
              Sign up
            </Link>
          </p>
        </form>
      </div>
    </section>
  )
}