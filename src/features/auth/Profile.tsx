import { useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Icon } from '../../components/Icon'
import { AuthLayout } from './AuthLayout'
import { TAKEN_USERNAMES } from './mock'

const DEMO_PHOTO = '/assets/creator-photo.png'
const TOO_LARGE = 'This file is too large. Please use a PNG or JPG under 5MB.'
const REQUIRED = 'A profile photo is required'
type Crop = null | { src: string; failed?: boolean }

export function Profile() {
  const demo = useSearchParams()[0].get('demo')
  const navigate = useNavigate()
  const seeded = demo !== null
  const [first, setFirst] = useState(seeded ? 'Santosh' : '')
  const [last, setLast] = useState('')
  const [username, setUsername] = useState(seeded ? 'santosh' : '')
  const [photo, setPhoto] = useState(demo === 'photo' ? DEMO_PHOTO : '')
  const [fileError, setFileError] = useState(demo === 'file-error' ? TOO_LARGE : demo === 'no-photo' ? REQUIRED : '')
  const [crop, setCrop] = useState<Crop>(
    demo === 'crop' ? { src: DEMO_PHOTO } : demo === 'upload-failed' ? { src: '', failed: true } : null,
  )
  const [zoom, setZoom] = useState(27)
  const file = useRef<HTMLInputElement>(null)

  const taken = TAKEN_USERNAMES.includes(username) || (demo === 'taken' && username === 'santosh')

  function pick(e: ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]
    e.target.value = ''
    if (!f) return
    if (!['image/png', 'image/jpeg'].includes(f.type) || f.size > 5 * 1024 * 1024) {
      setCrop(null)
      return setFileError(TOO_LARGE)
    }
    setFileError('')
    const src = URL.createObjectURL(f)
    const img = new Image()
    img.onload = () => setCrop({ src })
    img.onerror = () => setCrop({ src: '', failed: true })
    img.src = src
  }

  function submit(e: FormEvent) {
    e.preventDefault()
    if (!photo) return setFileError(REQUIRED)
    navigate('/website', { state: { name: `${first} ${last}`.trim(), username, photo } })
  }

  const open = () => file.current?.click()

  return (
    <AuthLayout className="profile">
      <form className="card" onSubmit={submit} style={crop && !crop.failed ? { visibility: 'hidden' } : undefined}>
        <h1>Complete your profile</h1>
        <p className="sub">This is how fans will see you.</p>
        <div className="avatar-wrap">
          <button type="button" className={`avatar ${fileError ? 'error' : ''} ${photo ? 'photo' : ''}`} onClick={open} aria-label="Upload profile photo">
            {photo ? <img src={photo} alt="Your profile" /> : <><Icon name="user01" /><span className="plus">+</span></>}
          </button>
          {photo && <button type="button" className="replace" onClick={open}>Replace Photo</button>}
          <input ref={file} type="file" accept="image/png,image/jpeg" hidden onChange={pick} />
        </div>
        {fileError && <p className="upload-error" role="alert"><Icon name="Warning" size={14} />{fileError}</p>}
        <div className="names">
          <label>First Name<span className="field"><input placeholder="First name" value={first} onChange={(e) => setFirst(e.target.value)} /></span></label>
          <label>Last Name<span className="field"><input placeholder="Last name" value={last} onChange={(e) => setLast(e.target.value)} /></span></label>
        </div>
        <div>
          <label>Username
            <span className={`field ${taken ? 'error' : ''}`}>
              <input placeholder="Choose a username" value={username} aria-invalid={taken}
                onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9._]/g, ''))} />
            </span>
          </label>
          {taken && (
            <>
              <p className="msg" role="alert" style={{ marginTop: 6 }}><Icon name="Warning" size={12.2} />This username is already taken.</p>
              <div className="suggest">
                <span>Try:</span>
                {[`${username}.${(last || 'official').toLowerCase()}`, `${username}_s`, `its${username}`].map((s) => (
                  <button type="button" key={s} onClick={() => setUsername(s)}>{s}</button>
                ))}
              </div>
            </>
          )}
        </div>
        <p className="url-hint">creators.app/{username || 'username'}</p>
        {/* The "username taken" frame keeps Continue enabled, so only a file error disables it. */}
        <button className={`btn ${fileError ? 'muted' : ''} ${photo ? 'brand' : ''}`}
          disabled={!first || !username || !!fileError}>Continue</button>
      </form>

      {crop && (
        <div className="crop-veil">
          <div className="crop" role="dialog" aria-modal="true" aria-label={crop.failed ? 'Upload failed' : 'Crop your photo'}>
            <h2>{crop.failed ? 'Upload failed' : 'Crop your photo'}</h2>
            <p>{crop.failed ? 'Check your connection and try again.' : 'For best results, use a PNG or JPG image at least 300 × 300px.'}</p>
            <div className="crop-preview">
              {crop.failed ? (
                <>
                  <span className="fail-dot"><Icon name="Warning" size={24} /></span>
                  <span style={{ fontSize: 14, fontWeight: 500 }}>Upload failed</span>
                </>
              ) : (
                <>
                  <img src={crop.src} alt="Photo to crop" style={{ transform: `scale(${1 + (zoom - 27) / 100})` }} />
                  <span className="crop-ring" />
                </>
              )}
            </div>
            {!crop.failed && (
              <div className="zoom">
                <Icon name="Image" size={13} />
                <input type="range" aria-label="Zoom" min={0} max={100} value={zoom} onChange={(e) => setZoom(+e.target.value)} />
                <Icon name="Image" size={16} />
              </div>
            )}
            <div className="crop-actions">
              <button type="button" onClick={() => setCrop(null)}>Cancel</button>
              {crop.failed
                ? <button type="button" className="btn" onClick={open}>Try Again</button>
                : <button type="button" className="btn" onClick={() => { setPhoto(crop.src); setFileError(''); setCrop(null) }}>Save Photo</button>}
            </div>
          </div>
        </div>
      )}
    </AuthLayout>
  )
}
