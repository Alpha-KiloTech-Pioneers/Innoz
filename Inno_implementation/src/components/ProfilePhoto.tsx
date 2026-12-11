import { useState } from 'react'
import { profilePhotoBase64Limit, profilePhotoSize } from '../../shared/workflow'
import { tabSessionId } from '../tabSession'

export const profilePhotoTypes = ['image/jpeg', 'image/png', 'image/webp']
export const profilePhotoFileLimit = 10 * 1024 * 1024

export function profilePhotoUrl(version?: string) {
  return version ? '/api/profile/photo/' + version + '?tab=' + tabSessionId() : undefined
}

export async function prepareProfilePhoto(file: File) {
  const source = URL.createObjectURL(file)
  try {
    const image = new Image()
    image.src = source
    await image.decode()
    const { naturalWidth: width, naturalHeight: height } = image
    const crop = Math.min(width, height)
    if (!crop || width * height > 50_000_000) throw new Error('Invalid image dimensions')

    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = Math.min(profilePhotoSize, crop)
    const context = canvas.getContext('2d')
    if (!context) throw new Error('Image canvas unavailable')
    context.fillStyle = '#ffffff'
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.drawImage(image, (width - crop) / 2, (height - crop) / 2, crop, crop, 0, 0, canvas.width, canvas.height)
    const prefix = 'data:image/jpeg;base64,'
    for (const quality of [0.88, 0.72, 0.56, 0.4, 0.24]) {
      const data = canvas.toDataURL('image/jpeg', quality)
      if (data.startsWith(prefix) && data.length - prefix.length <= profilePhotoBase64Limit) {
        return data.slice(prefix.length)
      }
    }
    throw new Error('Image could not be compressed')
  } finally {
    URL.revokeObjectURL(source)
  }
}

export default function ProfilePhoto({ name, src, className }: { name: string; src?: string; className: string }) {
  const [unavailable, setUnavailable] = useState<string>()
  const initials = name.trim().split(/\s+/).slice(0, 2).map((part) => Array.from(part)[0]).join('').toUpperCase()

  return <span className={`${className} overflow-hidden`} aria-hidden="true">
    {src && src !== unavailable
      ? <img src={src} alt="" className="size-full object-cover" onError={() => setUnavailable(src)} />
      : initials}
  </span>
}
