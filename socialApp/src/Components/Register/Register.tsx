import { zodResolver } from '@hookform/resolvers/zod'
import axios from 'axios'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { FaEye, FaEyeSlash, FaSpinner } from 'react-icons/fa'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import * as z from 'zod'
import axiosInstance from '../../Axios/AxiosInstance'

const schema = z
  .object({
    name: z
      .string()
      .min(3, 'minLength must be 3 charcters')
      .max(15, 'maxLength must be 15 charcters'),
    username: z
      .string()
      .min(3, 'minLength must be 3 charcters')
      .max(15, 'maxLength must be 15 charcters'),
    email: z.email('invalid email'),
    dateOfBirth: z
      .string()
      .min(1, 'date is required')
      .refine((date) => {
        const userDate = new Date(date)
        const now = new Date()
        now.setHours(0, 0, 0, 0)
        return userDate < now
      }, 'can not enter future date'),
    gender: z.enum(['male', 'female'], 'gender must be one of male or female'),
    password: z
      .string()
      .regex(
        /^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$%^&*-]).{8,}$/,
        'password must have capital, small, number, special char and 8+ chars'
      ),
    rePassword: z.string(),
  })
  .refine((object) => object.password === object.rePassword, {
    path: ['rePassword'],
    error: 'password and rePassword must be same',
  })

type RegisterValues = z.infer<typeof schema>

type FieldConfigure = {
  name: keyof RegisterValues
  label: string
  type?: string
  placeholder: string
  kind?: string
}

const fields: FieldConfigure[] = [
  { name: 'name', label: 'Name', type: 'text', placeholder: 'Enter your Name' },
  { name: 'username', label: 'Username', type: 'text', placeholder: 'Enter your userName' },
  { name: 'email', label: 'Email', type: 'email', placeholder: 'Enter your email' },
  { name: 'dateOfBirth', label: 'Date of birth', type: 'date', placeholder: 'Enter your dateOfBirth' },
  { name: 'gender', label: 'Gender', kind: 'select', placeholder: 'Enter your gender' },
  { name: 'password', label: 'Password', type: 'password', placeholder: 'Enter your password' },
  { name: 'rePassword', label: 'Confirm password', type: 'password', placeholder: 'Enter your rePassword' },
]

export default function Register() {
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const navigate = useNavigate()

  const form = useForm<RegisterValues>({
    defaultValues: {
      name: '',
      username: '',
      email: '',
      dateOfBirth: '',
      gender: undefined,
      password: '',
      rePassword: '',
    },
    resolver: zodResolver(schema),
    mode: 'all',
  })

  const { register, handleSubmit, formState, watch } = form
  const passwordValue = watch('password')

  const handleRegister = async (values: RegisterValues) => {
    console.log(values)
    try {
      setIsLoading(true)
      const { data } = await axiosInstance.post('/users/signup', values)
      console.log(data)
      toast.success(data.message, { position: 'top-right', autoClose: 1000, closeOnClick: true })
      navigate('/login')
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
            Join our community
          </span>
          <h1 className='text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl'>
            Create your account
          </h1>
          <p className='mt-2 text-sm text-slate-500 sm:text-base'>
            Fill in your details to get started.
          </p>
        </div>

        <form
          onSubmit={handleSubmit(handleRegister)}
          className='space-y-5 px-6 pb-8 pt-6 sm:px-10 sm:pb-10'
        >
          <div className='grid gap-5 sm:grid-cols-2'>
            {fields.map((field) =>
              field.kind === 'select' ? (
                <label key={field.name} className='form-control w-full'>
                  <span className='mb-1.5 text-sm font-medium text-slate-700'>{field.label}</span>
                  <select
                    {...register('gender')}
                    defaultValue=''
                    className='text-slate-900 select select-bordered w-full rounded-xl border-slate-400 bg-slate-50 focus:border-sky-500 focus:bg-white focus:outline-none'
                  >
                    <option value='' disabled>
                      Select your gender
                    </option>
                    <option value='male'>male</option>
                    <option value='female'>female</option>
                  </select>
                  {formState.errors.gender && (
                    <div role='alert' className='mt-2 text-sm font-medium text-red-600'>
                      <span>{formState.errors.gender.message}</span>
                    </div>
                  )}
                </label>
              ) : (
                <label
                  key={field.name}
                  className={`form-control w-full relative ${field.name === 'email' ? 'sm:col-span-2' : ''}`}
                >
                  <span className='mb-1.5 text-sm font-medium text-slate-700'>{field.label}</span>
                  <input
                    {...register(field.name)}
                    type={field.name === 'password' && showPassword ? 'text' : field.type}
                    placeholder={field.placeholder}
                    autoComplete={field.name}
                    className='text-slate-900 placeholder:text-slate-400 input input-bordered w-full rounded-xl border-slate-400 bg-slate-50 focus:border-sky-500 focus:bg-white focus:outline-none'
                  />
                  {field.name === 'password' && passwordValue && (
                    <span
                      className='text-slate-600 absolute top-9 right-4 cursor-pointer'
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
              )
            )}
          </div>

          <button
            disabled={isLoading}
            type='submit'
            className='w-full disabled:cursor-not-allowed disabled:opacity-70 cursor-pointer flex justify-center rounded-xl bg-sky-600 px-4 py-3 text-base font-semibold text-white shadow-lg shadow-sky-600/30 transition hover:bg-sky-700'
          >
            {isLoading ? <FaSpinner className='animate-spin' /> : 'Create account'}
          </button>

          <p className='text-center text-sm text-slate-500'>
            Already have an account?{' '}
            <Link to='/login' className='font-semibold text-sky-700 hover:text-sky-800'>
              Sign in
            </Link>
          </p>
        </form>
      </div>
    </section>
  )
}