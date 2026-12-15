// 콘솔에서 파일을 기기에 저장한다.
// 안드로이드·PC 는 blob + <a download> 로 바로 받는다. 아이폰·아이패드는 이 방식이 홈 화면 앱·인앱 브라우저·웹뷰에서
// 조용히 실패하고 되더라도 사진 앱이 아닌 "파일"로 가므로, 공유 시트(이미지 저장)를 연다.

/** 공유 시트를 바로 못 열었을 때 화면에서 이어서 저장하게 할 재료 */
export type PendingSave = { file: File; url: string; shareable: boolean }

export function isIOS(): boolean {
  // iPadOS 는 자신을 맥으로 소개한다
  return /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
}

/** 공유 시트를 연다. 닫거나 저장하면 true, 브라우저가 막으면 false */
export async function shareFile(file: File): Promise<boolean> {
  try {
    await navigator.share({ files: [file] })
    return true
  } catch (e) {
    return (e as Error)?.name === 'AbortError' // 사용자가 시트를 닫은 것
  }
}

// WebP 는 아이폰에서 받아도 다른 앱에 올릴 때 막히는 곳이 있어 무손실 PNG 로 바꾼다. 실패하면 원본 그대로.
async function webpToPng(blob: Blob): Promise<Blob> {
  const src = URL.createObjectURL(blob)
  try {
    const img = new Image()
    img.src = src
    await img.decode()
    const canvas = document.createElement('canvas')
    canvas.width = img.naturalWidth
    canvas.height = img.naturalHeight
    canvas.getContext('2d')!.drawImage(img, 0, 0)
    return (await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'))) ?? blob
  } catch {
    return blob
  } finally {
    URL.revokeObjectURL(src)
  }
}

/** 저장을 끝냈으면 null, 사용자가 한 번 더 눌러야 하면 PendingSave. 파일을 못 받으면 throw */
export async function saveFile(url: string, filename: string): Promise<PendingSave | null> {
  const res = await fetch(url, { credentials: 'same-origin' })
  if (!res.ok) throw new Error(`download failed: ${res.status}`)
  let blob = await res.blob()
  let name = filename.replace(/[\\/:*?"<>|]/g, '_')

  if (isIOS()) {
    if (blob.type === 'image/webp') {
      blob = await webpToPng(blob)
      if (blob.type === 'image/png') name = name.replace(/\.webp$/i, '') + '.png'
    }
    const file = new File([blob], name, { type: blob.type })
    const shareable = !!navigator.canShare?.({ files: [file] })
    // 받는 데 오래 걸리면 "방금 눌렀다"는 상태가 풀려 공유가 거절된다. 그때는 화면에서 한 번 더 누르게 한다.
    if (shareable && (await shareFile(file))) return null
    return { file, url, shareable }
  }

  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
  // 바로 해제하면 저장이 시작되기 전에 끊기는 브라우저가 있다
  setTimeout(() => URL.revokeObjectURL(a.href), 60_000)
  return null
}
