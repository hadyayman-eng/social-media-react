import { ClockLoader } from 'react-spinners'

export default function Loading() {
  return (
    <div className='flex justify-center'>
      <ClockLoader color='#36d7b7' size={65} speedMultiplier={1.1} />
    </div>
  )
}