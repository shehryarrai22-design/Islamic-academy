import { useEffect, useState } from 'react'
import { LiveKitRoom, VideoConference } from '@livekit/components-react'
import '@livekit/components-styles'
import { supabase } from '../lib/supabase'

type LiveClassroomProps = {
  sessionId: string
  title: string
  onClose: () => void
}

export default function LiveClassroom({ sessionId, title, onClose }: LiveClassroomProps) {
  const [token, setToken] = useState('')
  const [serverUrl, setServerUrl] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [connectionStatus, setConnectionStatus] = useState('Connecting to the classroom…')

  async function connectToClass() {
    if (!supabase) {
      setError('The academy connection is unavailable. Please refresh and try again.')
      setLoading(false)
      return
    }
    const { data: { session }, error: sessionError } = await supabase.auth.getSession()
    if (sessionError || !session?.access_token) {
      setError('Please sign in again to join this class.')
      setLoading(false)
      return
    }

    const response = await fetch('/api/livekit-token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${session.access_token}`,
      },
      body: JSON.stringify({ sessionId }),
    })
    const result = await response.json().catch(() => ({}))
    if (!response.ok) throw new Error(result.error || 'Could not join this class.')
    setServerUrl(result.serverUrl)
    setToken(result.token)
    setLoading(false)
  }

  useEffect(() => {
    let active = true
    connectToClass().catch((reason) => {
      if (!active) return
      setError(reason instanceof Error ? reason.message : 'Could not connect to the live classroom.')
      setLoading(false)
    })
    return () => { active = false }
  }, [sessionId])

  if (loading) {
    return <div className="live-classroom-overlay"><section className="live-classroom-loading"><p>Preparing your live classroom…</p><button type="button" onClick={onClose}>Cancel</button></section></div>
  }

  if (error) {
    return <div className="live-classroom-overlay"><section className="live-classroom-loading"><button className="live-classroom-close" type="button" onClick={onClose}>×</button><h2>Unable to join class</h2><p role="alert">{error}</p><p className="live-classroom-status">{connectionStatus}</p><button type="button" onClick={onClose}>Back to dashboard</button></section></div>
  }

  return (
    <div className="live-classroom-overlay">
      <header className="live-classroom-header">
        <div><span>ISLAMIC ACADEMY · LIVE CLASS</span><h2>{title}</h2></div>
        <button type="button" onClick={onClose}>Leave classroom</button>
      </header>
      <div className="live-classroom-room" data-lk-theme="default">
        <LiveKitRoom
          token={token}
          serverUrl={serverUrl}
          connect={true}
          video={true}
          audio={true}
          onDisconnected={(reason) => {
            setConnectionStatus(reason ? `Disconnected: ${String(reason)}` : 'Disconnected from the live classroom.')
            setError('The connection to the live classroom was lost. Please check your internet connection and try again.')
          }}
          onError={(reason) => {
            setConnectionStatus('LiveKit connection error')
            setError(reason.message || 'The live classroom connection failed.')
          }}
        >
          <VideoConference />
        </LiveKitRoom>
      </div>
    </div>
  )
}
