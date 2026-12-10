import { createClient } from '@supabase/supabase-js'
import { AccessToken } from 'livekit-server-sdk'

function send(res, status, body) {
  res.status(status).json(body)
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return send(res, 405, { error: 'Method not allowed' })
  }

  const authorization = req.headers.authorization || ''
  const accessToken = authorization.startsWith('Bearer ')
    ? authorization.slice(7)
    : ''

  if (!accessToken) return send(res, 401, { error: 'Please sign in first.' })

  const supabaseUrl = process.env.VITE_SUPABASE_URL
  const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY
  const liveKitUrl = process.env.LIVEKIT_URL
  const liveKitApiKey = process.env.LIVEKIT_API_KEY
  const liveKitApiSecret = process.env.LIVEKIT_API_SECRET

  if (!supabaseUrl || !supabaseAnonKey || !liveKitUrl || !liveKitApiKey || !liveKitApiSecret) {
    return send(res, 500, { error: 'The live classroom is not fully configured yet.' })
  }

  const { sessionId } = req.body || {}
  if (typeof sessionId !== 'string' || !/^[0-9a-f-]{36}$/i.test(sessionId)) {
    return send(res, 400, { error: 'A valid class session is required.' })
  }

  try {
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: `Bearer ${accessToken}` } },
      auth: { persistSession: false, autoRefreshToken: false },
    })

    const { data: authData, error: authError } = await supabase.auth.getUser(accessToken)
    const user = authData?.user
    if (authError || !user) return send(res, 401, { error: 'Your sign-in has expired. Please sign in again.' })

    const [{ data: roleRow }, { data: session, error: sessionError }] = await Promise.all([
      supabase.from('user_roles').select('role').eq('user_id', user.id).maybeSingle(),
      supabase.from('class_sessions')
        .select('id, title, course_id, is_published')
        .eq('id', sessionId)
        .maybeSingle(),
    ])

    if (sessionError || !session) return send(res, 404, { error: 'This class could not be found.' })

    const role = roleRow?.role || 'student'
    const isAdmin = role === 'admin' || role === 'super_admin'
    if (!session.is_published && !isAdmin) {
      return send(res, 403, { error: 'This class is not currently available.' })
    }

    if (!isAdmin && session.course_id) {
      const { data: enrollment, error: enrollmentError } = await supabase
        .from('enrollments')
        .select('id, status')
        .eq('student_id', user.id)
        .eq('course_id', session.course_id)
        .maybeSingle()

      if (enrollmentError) return send(res, 403, { error: 'Could not verify your course access.' })
      const status = String(enrollment?.status || '').toLowerCase()
      if (!enrollment || !['active', 'approved', 'completed'].includes(status)) {
        return send(res, 403, { error: 'You need an approved course enrolment to join this class.' })
      }
    }

    const displayName = user.user_metadata?.full_name || user.email || 'Academy member'
    const token = new AccessToken(liveKitApiKey, liveKitApiSecret, {
      identity: user.id,
      name: displayName,
      ttl: '2h',
      metadata: JSON.stringify({ role: isAdmin ? 'admin' : 'student', sessionId }),
    })

    token.addGrant({
      roomJoin: true,
      room: session.id,
      canPublish: true,
      canSubscribe: true,
      canPublishData: true,
    })

    const jwt = await token.toJwt()
    return send(res, 200, { token: jwt, serverUrl: liveKitUrl, roomName: session.title })
  } catch (error) {
    console.error('LiveKit token creation failed:', error)
    return send(res, 500, { error: 'Could not prepare the live classroom. Please try again.' })
  }
}
