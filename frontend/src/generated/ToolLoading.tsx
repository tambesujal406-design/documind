import { SkeletonResult } from './Skeleton.tsx'
import { ToolLayout } from './ToolLayout.tsx'

/** A screen's frame with placeholder shapes, for the moment the document list has not arrived yet. */
export function ToolLoading({ title }: { title: string }) {
  return (
    <ToolLayout title={title}>
      <div aria-busy="true">
        <p role="status" className="sr-only">
          Loading documents…
        </p>
        <SkeletonResult />
      </div>
    </ToolLayout>
  )
}
