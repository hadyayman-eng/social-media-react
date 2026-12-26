import { useContext } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { IoNotificationsOutline } from 'react-icons/io5'
import { UserContext } from '../../Context/UserContext'
import useMyProfile from '../../Hooks/useMyProfile'
import useUnreadCount from '../../Hooks/useUnreadCount'

export default function Navbar() {
  const { userToken, setUserToken } = useContext(UserContext)
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { data: profile } = useMyProfile()
  const { data: unreadCount } = useUnreadCount()

  const signOut = () => {
    navigate('/login')
    localStorage.removeItem('userToken')
    setUserToken(null)
    queryClient.clear()
  }

  return (
    <>
      <div className='navbar bg-base-100 shadow-sm px-12'>
        <div className='flex-1'>
          <Link to={''} className='btn btn-ghost text-xl'>daisyUI</Link>
        </div>
        <div className='flex gap-5 items-center'>
          {userToken !== null ? (
            <>
              <Link to={'/notifications'} className='btn btn-ghost btn-circle'>
                <div className='indicator'>
                  <IoNotificationsOutline className='text-2xl' />
                  {(unreadCount ?? 0) > 0 && (
                    <span className='badge badge-xs badge-primary indicator-item'></span>
                  )}
                </div>
              </Link>

              <div className='dropdown dropdown-end'>
                <div tabIndex={0} role='button' className='btn btn-ghost btn-circle avatar'>
                  <div className='w-10 rounded-full'>
                    <img
                      alt='user'
                      src={
                        profile?.photo ||
                        'https://img.daisyui.com/images/stock/photo-1534528741775-53994a69daeb.webp'
                      }
                    />
                  </div>
                </div>
                <ul
                  tabIndex={-1}
                  className='menu menu-sm dropdown-content bg-base-100 rounded-box z-1 mt-3 w-52 p-2 shadow'
                >
                  <li>
                    <Link to={'/profile'} className='justify-between'>
                      Profile
                    </Link>
                  </li>
                  <li>
                    <Link to={'/changePassword'}>Change Password</Link>
                  </li>
                  <li><span onClick={() => signOut()}>Logout</span></li>
                </ul>
              </div>
            </>
          ) : (
            <ul className='flex gap-5 text-xl'>
              <li><Link to={'/register'}>Register</Link></li>
              <li><Link to={'/login'}>Login</Link></li>
            </ul>
          )}
        </div>
      </div>
    </>
  )
}