import type { ComponentPropsWithoutRef } from 'react'
import { BILIBILI_TUTORIAL_BVID } from '../config/siteCompliance'

const TUTORIAL_BVID = BILIBILI_TUTORIAL_BVID
const TUTORIAL_AID = '117732569844414'
const WEB_URL = `https://www.bilibili.com/video/${TUTORIAL_BVID}`
const MOBILE_WEB_URL = `https://m.bilibili.com/video/${TUTORIAL_BVID}`
const ANDROID_APP_URL = `intent://video/${TUTORIAL_AID}#Intent;scheme=bilibili;package=tv.danmaku.bili;S.browser_fallback_url=${encodeURIComponent(MOBILE_WEB_URL)};end`

type BilibiliTutorialLinkProps = Omit<ComponentPropsWithoutRef<'a'>, 'href' | 'target' | 'rel'>

export function BilibiliTutorialLink(props: BilibiliTutorialLinkProps) {
  const { userAgent, maxTouchPoints } = navigator
  const isAndroid = /Android/i.test(userAgent)
  const isAppleMobile = /iPhone|iPad|iPod/i.test(userAgent) ||
    (/Macintosh/i.test(userAgent) && maxTouchPoints > 1)
  const supportsAndroidIntent = isAndroid && /Chrome\//i.test(userAgent) &&
    !/\bwv\b|MicroMessenger/i.test(userAgent)
  const href = supportsAndroidIntent ? ANDROID_APP_URL : isAppleMobile ? MOBILE_WEB_URL : WEB_URL

  return (
    <a
      {...props}
      href={href}
      target={isAndroid || isAppleMobile ? '_self' : '_blank'}
      rel="noopener noreferrer"
    />
  )
}
