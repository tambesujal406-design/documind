import { useCallback, useEffect, useRef, useState } from 'react'
import { uploadDocument } from './documentsApi.ts'
import { UploadRejectedError } from './errors.ts'
import { LIMIT_MESSAGE, MAX_DOCUMENTS, checkPdfFile, shortName } from './uploadRules.ts'
import type { Notify } from './useNotices.ts'

type Options = {
  /** How many documents there are now, for the "50 documents" limit. */
  documentCount: number
  /** Look at the list again, so a new document appears at once. */
  refresh: () => Promise<void>
  notify: Notify
}

/**
 * Upload the chosen or dropped files one at a time: check each on the page first (TD-006's quick
 * checks), send it, and report anything the person should know. Returns how many uploads are in
 * flight and the function to call with files.
 */
export function useUploads({ documentCount, refresh, notify }: Options) {
  const [uploading, setUploading] = useState(0)

  // The latest count, readable from inside a long-running upload.
  const countRef = useRef(documentCount)
  useEffect(() => {
    countRef.current = documentCount
  }, [documentCount])

  const addFiles = useCallback(
    async (files: readonly File[]) => {
      let count = countRef.current

      for (const file of files) {
        if (count >= MAX_DOCUMENTS) {
          notify('error', LIMIT_MESSAGE)
          break
        }

        const check = await checkPdfFile(file)
        if (!check.ok) {
          notify('error', check.message)
          continue
        }

        setUploading((current) => current + 1)
        try {
          const result = await uploadDocument(file)
          if (result.kind === 'duplicate') {
            notify('info', `“${shortName(file.name)}” is already in your library, so it was not uploaded again.`)
          } else {
            count += 1
          }
          await refresh()
        } catch (error) {
          notify(
            'error',
            error instanceof UploadRejectedError
              ? error.message
              : `Could not upload “${shortName(file.name)}”. Please try again.`,
          )
        } finally {
          setUploading((current) => current - 1)
        }
      }
    },
    [notify, refresh],
  )

  return { uploading, addFiles } as const
}
