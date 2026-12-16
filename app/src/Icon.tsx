import { icons } from './iconData'

export type IconName = keyof typeof icons

export function Icon({ name, size, className }: { name: IconName; size?: number; className?: string }) {
  const { box, body } = icons[name]
  const [, , w, h] = box
  // `size` is the rendered width; by default the icon keeps its Figma dimensions.
  const width = size ?? w
  return (
    <svg
      className={className}
      width={width}
      height={(width / w) * h}
      viewBox={box.join(' ')}
      fill="none"
      aria-hidden="true"
      style={{ flex: 'none' }}
      dangerouslySetInnerHTML={{ __html: body }}
    />
  )
}
