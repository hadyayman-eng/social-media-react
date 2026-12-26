import type { SharedPost } from '../../types/post.Type'

export default function SharePreview({ post }: { post: SharedPost }) {
  return (
    <div className='mx-5 mb-3 rounded-xl border border-slate-200 p-3'>
      <div className='flex items-center gap-2'>
        <img
          src={post?.user?.photo}
          alt={post?.user?.name}
          className='w-8 h-8 rounded-full object-cover'
        />
        <h6 className='text-sm font-semibold text-slate-800'>{post?.user?.name}</h6>
      </div>
      <p className='mt-2 text-sm text-slate-700'>{post?.body}</p>
      {post?.image && (
        <img src={post.image} alt='' className='mt-2 w-full rounded-xl object-cover' loading='lazy' />
      )}
    </div>
  )
}