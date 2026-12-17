import { useToast } from '../lib/toast'

export default function Toast() {
  const msg = useToast()
  if (!msg) return null
  return (
    <div className="toast" role="status" key={msg.id}>
      {msg.text}
    </div>
  )
}
