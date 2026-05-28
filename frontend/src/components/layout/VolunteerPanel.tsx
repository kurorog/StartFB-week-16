import { useState, useRef } from 'react'
import { marksApi } from '../../services/api'

const OBSTACLE_TYPES = [
  { value: 'no_ramp',       icon: '🚫', label: 'Нет пандуса' },
  { value: 'broken_ramp',   icon: '⚠️', label: 'Сломан пандус' },
  { value: 'no_elevator',   icon: '🛗', label: 'Нет лифта' },
  { value: 'narrow_path',   icon: '↔️', label: 'Узкий проход' },
  { value: 'step',          icon: '🪜', label: 'Ступень/порог' },
  { value: 'blocked_path',  icon: '🚧', label: 'Перекрыт путь' },
  { value: 'bad_surface',   icon: '🪨', label: 'Плохое покрытие' },
  { value: 'other',         icon: '📌', label: 'Другое' },
]

interface Props {
  pendingCoords: { lat: number; lng: number } | null
  onActivateMode: () => void
  onMarkCreated: () => void
  onCancel: () => void
}

export default function VolunteerPanel({ pendingCoords, onActivateMode, onMarkCreated, onCancel }: Props) {
  const [obstacleType, setObstacleType] = useState('no_ramp')
  const [comment, setComment]           = useState('')
  const [photoFile, setPhotoFile]       = useState<File | null>(null)
  const [photoPreview, setPhotoPreview] = useState<string | null>(null)
  const [loading, setLoading]           = useState(false)
  const [error, setError]               = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (!f) return
    setPhotoFile(f)
    setPhotoPreview(URL.createObjectURL(f))
  }

  const submit = async () => {
    if (!pendingCoords) return
    setLoading(true)
    setError('')
    try {
      let photoUrl: string | undefined
      if (photoFile) {
        const res = await marksApi.uploadPhoto(photoFile)
        photoUrl = res.data.url
      }
      await marksApi.create({
        lat: pendingCoords.lat,
        lng: pendingCoords.lng,
        category: 'obstacle',
        type: obstacleType,
        comment: comment || undefined,
        photo_url: photoUrl,
      })
      setComment('')
      setPhotoFile(null)
      setPhotoPreview(null)
      setObstacleType('no_ramp')
      onMarkCreated()
    } catch (e: unknown) {
      console.error('[VolunteerPanel] create mark error:', e)
      // Пробуем вытащить детальное сообщение из ответа axios
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const detail = (e as any)?.response?.data?.detail
      if (typeof detail === 'string') {
        setError(detail)
      } else if (Array.isArray(detail)) {
        setError(detail.map((d: any) => d.msg).join(', '))
      } else {
        setError('Не удалось сохранить метку — проверь подключение')
      }
    } finally {
      setLoading(false)
    }
  }

  // Если координаты не выбраны — показываем заглушку (обычно не видна, шторка закрыта)
  if (!pendingCoords) {
    return (
      <div style={{ padding: '4px 0' }}>
        <div style={{ color: 'var(--muted)', fontSize: 13, lineHeight: 1.5, marginBottom: 12 }}>
          Нажмите кнопку ниже, затем тапните на карту, чтобы отметить препятствие
        </div>
        <button
          style={{
            width: '100%', padding: '14px', borderRadius: 12, border: 'none',
            background: 'var(--green)', color: '#fff', fontSize: 15, fontWeight: 600,
            cursor: 'pointer', fontFamily: 'inherit',
          }}
          onClick={onActivateMode}
        >
          📍 Отметить препятствие
        </button>
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>

      {/* Координаты */}
      <div style={{
        background: 'var(--green-soft)', border: '1px solid var(--green)',
        borderRadius: 8, padding: '8px 12px', fontSize: 12,
        color: 'var(--green)', fontWeight: 600,
        display: 'flex', alignItems: 'center', gap: 6,
      }}>
        📌 {pendingCoords.lat.toFixed(5)}, {pendingCoords.lng.toFixed(5)}
      </div>

      {/* Тип препятствия */}
      <div>
        <div style={{ color: 'var(--muted)', fontSize: 12, fontWeight: 600, marginBottom: 8, textTransform: 'uppercase', letterSpacing: '.06em' }}>
          Тип препятствия
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
          {OBSTACLE_TYPES.map(t => (
            <button
              key={t.value}
              onClick={() => setObstacleType(t.value)}
              style={{
                display: 'flex', alignItems: 'center', gap: 6,
                padding: '9px 10px', borderRadius: 8, cursor: 'pointer', fontSize: 13,
                fontFamily: 'inherit',
                border: obstacleType === t.value ? '1.5px solid var(--green)' : '1.5px solid var(--border)',
                background: obstacleType === t.value ? 'var(--green-soft)' : 'var(--surface)',
                color: obstacleType === t.value ? 'var(--green)' : 'var(--txt2)',
                fontWeight: obstacleType === t.value ? 600 : 400,
                transition: 'all .15s',
              }}
            >
              <span>{t.icon}</span>
              <span style={{ fontSize: 11 }}>{t.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Комментарий */}
      <div>
        <div style={{ color: 'var(--muted)', fontSize: 12, fontWeight: 600, marginBottom: 6, textTransform: 'uppercase', letterSpacing: '.06em' }}>
          Комментарий
        </div>
        <textarea
          style={{
            width: '100%', padding: '10px 12px', borderRadius: 8,
            border: '1.5px solid var(--border)', background: 'var(--surface)',
            color: 'var(--txt)', fontSize: 13, resize: 'none',
            fontFamily: 'inherit', outline: 'none',
          }}
          placeholder="Опишите проблему подробнее..."
          value={comment}
          onChange={e => setComment(e.target.value)}
          rows={3}
        />
      </div>

      {/* Фото */}
      <div>
        <div style={{ color: 'var(--muted)', fontSize: 12, fontWeight: 600, marginBottom: 6, textTransform: 'uppercase', letterSpacing: '.06em' }}>
          Фото
        </div>
        {photoPreview ? (
          <div style={{ position: 'relative' }}>
            <img src={photoPreview} style={{ width: '100%', borderRadius: 8, maxHeight: 180, objectFit: 'cover' }} alt="preview" />
            <button
              onClick={() => { setPhotoFile(null); setPhotoPreview(null) }}
              style={{
                position: 'absolute', top: 6, right: 6,
                background: 'rgba(0,0,0,0.55)', color: '#fff', border: 'none',
                borderRadius: '50%', width: 26, height: 26, cursor: 'pointer', fontSize: 14,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}
            >✕</button>
          </div>
        ) : (
          <button
            onClick={() => fileRef.current?.click()}
            style={{
              width: '100%', padding: '10px', borderRadius: 8,
              border: '1.5px dashed var(--border)', background: 'transparent',
              color: 'var(--muted)', cursor: 'pointer', fontSize: 13, fontFamily: 'inherit',
            }}
          >
            📷 Прикрепить фото
          </button>
        )}
        <input ref={fileRef} type="file" accept="image/*" capture="environment"
          style={{ display: 'none' }} onChange={onFileChange} />
      </div>

      {error && (
        <div style={{
          background: 'var(--red-soft)', color: 'var(--red)',
          borderRadius: 8, padding: '8px 12px', fontSize: 13,
          border: '1px solid var(--red)',
        }}>
          ⚠️ {error}
        </div>
      )}

      {/* Кнопки */}
      <div style={{ display: 'flex', gap: 8, paddingBottom: 8 }}>
        <button
          onClick={onCancel}
          style={{
            flex: 1, padding: '12px', borderRadius: 10,
            border: '1.5px solid var(--border)', background: 'transparent',
            color: 'var(--muted)', cursor: 'pointer', fontSize: 13, fontFamily: 'inherit',
          }}
        >
          Отмена
        </button>
        <button
          onClick={submit}
          disabled={loading}
          style={{
            flex: 2, padding: '12px', borderRadius: 10, border: 'none',
            background: 'var(--green)', color: '#fff',
            fontSize: 14, fontWeight: 600, cursor: 'pointer',
            fontFamily: 'inherit', opacity: loading ? 0.6 : 1,
            transition: 'opacity .15s',
          }}
        >
          {loading ? 'Сохраняю...' : '✓ Сохранить метку'}
        </button>
      </div>

    </div>
  )
}
