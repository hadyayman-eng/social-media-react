import {
  createContext,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from 'react'
import { jwtDecode } from 'jwt-decode'

interface UserContextType {
  userToken: string | null
  setUserToken: Dispatch<SetStateAction<string | null>>
  myId: string | null
}

export const UserContext = createContext<UserContextType>({
  userToken: null,
  setUserToken: () => {},
  myId: null,
})

function getMyId(token: string | null) {
  if (!token) return null
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const payload = jwtDecode<Record<string, any>>(token)
    console.log('token payload:', payload)
    const user = payload.user
    if (user && typeof user === 'object') {
      return String(user._id ?? user.id ?? '') || null
    }
    const id = payload.user ?? payload.userId ?? payload._id ?? payload.id
    return id ? String(id) : null
  } catch {
    return null
  }
}

export default function UserContextProvider({ children }: { children: ReactNode }) {
  const [userToken, setUserToken] = useState<string | null>(
    localStorage.getItem('userToken')
  )

  const myId = getMyId(userToken)
  console.log('myId:', myId)

  return (
    <UserContext.Provider value={{ userToken, setUserToken, myId }}>
      {children}
    </UserContext.Provider>
  )
}