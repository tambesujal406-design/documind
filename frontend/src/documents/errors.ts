/**
 * The server refused an upload for a reason the person can act on (a password-protected PDF,
 * a full library). The message is written for people and is safe to show as it is.
 */
export class UploadRejectedError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'UploadRejectedError'
  }
}
