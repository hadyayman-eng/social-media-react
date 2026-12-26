import { RiWifiOffLine } from 'react-icons/ri'

export default function DetectOffline() {
  return (
    <div className='fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center px-4'>
      <div className='w-full max-w-sm bg-white border border-slate-200/90 rounded-2xl shadow-xl p-6 text-center'>
        <div className='mx-auto mb-4 w-14 h-14 rounded-full bg-rose-50 border border-rose-100 flex items-center justify-center'>
          <RiWifiOffLine className='text-2xl text-rose-500' />
        </div>

        <h2 className='text-lg font-semibold text-slate-800'>You are offline</h2>
        <p className='mt-1.5 text-sm text-slate-500 leading-relaxed'>
          Please check your internet connection. Your changes will sync once you're back online.
        </p>

        <div className='mt-5 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-100'>
          <span className='w-2 h-2 rounded-full bg-rose-500 animate-pulse' />
          <span>Waiting for connection...</span>
        </div>
      </div>
    </div>
  )
}