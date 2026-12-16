import { useCallback, useEffect, useState } from 'react'

export const catalogPath = '/learning/activities'
export const planPath = '/my-learning-plan'
export const agePath = id => '/learning/ages/' + encodeURIComponent(id)
export const activityPath = id => catalogPath + '/' + encodeURIComponent(id)

function readLocation(url) {
  let { pathname, search, hash } = url
  if ((pathname === '/' || pathname === '/index.html') && hash.startsWith('#/')) {
    const legacy = new URL(hash.slice(1), url.origin)
    if (legacy.origin === url.origin) {
      pathname = legacy.pathname
      search = legacy.search || search
      hash = legacy.hash
    }
  }
  let path = pathname.replace(/^\/+/, '/').replace(/\/+$/, '') || '/'
  if (path === '/learning') path = catalogPath
  if (path === '/index.html') path = '/'
  return { path, search, href: path + search + hash }
}

export function useNavigation() {
  const [route, setRoute] = useState(() => readLocation(new URL(window.location.href)))

  const readHistory = useCallback(() => {
    const next = readLocation(new URL(window.location.href))
    const currentHref = window.location.pathname + window.location.search + window.location.hash
    if (currentHref !== next.href) window.history.replaceState(window.history.state, '', next.href)
    setRoute(current => current.href === next.href ? current : next)
  }, [])

  const navigate = useCallback((href, { replace = false } = {}) => {
    const next = readLocation(new URL(href, window.location.href))
    const currentHref = window.location.pathname + window.location.search + window.location.hash
    if (currentHref === next.href) return false
    if (replace) window.history.replaceState(window.history.state, '', next.href)
    else window.history.pushState(null, '', next.href)
    setRoute(next)
    return true
  }, [])

  useEffect(() => {
    function followLink(event) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const link = event.target instanceof Element ? event.target.closest('a[href]') : null
      if (!(link instanceof HTMLAnchorElement) || link.hasAttribute('download') || (link.target && link.target !== '_self')) return
      const url = new URL(link.href)
      if (url.origin !== window.location.origin || url.hash || link.getAttribute('href').startsWith('#')) return
      const isAppPath = url.pathname === '/' || url.pathname === '/learning' ||
        url.pathname.startsWith('/learning/') || url.pathname === planPath ||
        url.pathname === '/account' || url.pathname.startsWith('/account/')
      if (!isAppPath) return
      event.preventDefault()
      navigate(url.pathname + url.search)
    }

    const previousScrollRestoration = window.history.scrollRestoration
    window.history.scrollRestoration = 'manual'
    readHistory()
    window.addEventListener('popstate', readHistory)
    window.addEventListener('hashchange', readHistory)
    document.addEventListener('click', followLink)
    return () => {
      window.history.scrollRestoration = previousScrollRestoration
      window.removeEventListener('popstate', readHistory)
      window.removeEventListener('hashchange', readHistory)
      document.removeEventListener('click', followLink)
    }
  }, [navigate, readHistory])

  return { ...route, navigate }
}
