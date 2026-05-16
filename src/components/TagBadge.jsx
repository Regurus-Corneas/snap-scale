export default function TagBadge({ label }) {
  return (
    <span
      className="px-[10px] py-[2px] rounded-[999px] text-[12px] font-geist"
      style={{
        backgroundColor: 'rgba(6,182,212,0.15)',
        border: '1px solid rgba(6,182,212,0.4)',
        color: '#06b6d4'
      }}
    >
      {label}
    </span>
  )
}