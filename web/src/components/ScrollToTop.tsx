import { useLayoutEffect } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'

/** 새 화면은 맨 위에서 시작한다. 뒤로 가기는 브라우저에 맡긴다. */
export function ScrollToTop() {
  const { pathname } = useLocation()
  const type = useNavigationType()

  useLayoutEffect(() => {
    if (type !== 'POP') window.scrollTo(0, 0)
  }, [pathname, type])

  return null
}
