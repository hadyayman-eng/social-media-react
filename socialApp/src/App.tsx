import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useNetworkState } from 'react-use'
import Layout from './Components/Layout/Layout'
import Home from './Components/Home/Home'
import Register from './Components/Register/Register'
import Login from './Components/Login/Login'
import Notfound from './Components/Notfound/Notfound'
import Profile from './Components/Profile/Profile'
import PostDetails from './Components/PostDetails/PostDetails'
import ChangePassword from './Components/ChangePassword/ChangePassword'
import Notifications from './Components/Notifications/Notifications'
import DetectOffline from './Components/DetectOffline/DetectOffline'
import UserContextProvider from './Context/UserContext'
import ProtectedRoute from './Components/ProtectedRoute/ProtectedRoute'
import AuthRoute from './Components/AuthRoute/AuthRoute'

const router = createBrowserRouter([
  {
    path: '',
    element: <Layout />,
    children: [
      { index: true, element: <ProtectedRoute><Home /></ProtectedRoute> },
      { path: 'profile', element: <ProtectedRoute><Profile /></ProtectedRoute> },
      { path: 'postdetails/:id', element: <ProtectedRoute><PostDetails /></ProtectedRoute> },
      { path: 'changePassword', element: <ProtectedRoute><ChangePassword /></ProtectedRoute> },
      { path: 'notifications', element: <ProtectedRoute><Notifications /></ProtectedRoute> },
      { path: 'register', element: <AuthRoute><Register /></AuthRoute> },
      { path: 'login', element: <AuthRoute><Login /></AuthRoute> },
      { path: '*', element: <Notfound /> },
    ],
  },
])

const query = new QueryClient()

function App() {
  const { online } = useNetworkState()

  if (online === false) {
    return <DetectOffline />
  }

  return (
    <>
      <QueryClientProvider client={query}>
        <UserContextProvider>
          <RouterProvider router={router}></RouterProvider>
          <ToastContainer />
        </UserContextProvider>
      </QueryClientProvider>
    </>
  )
}

export default App