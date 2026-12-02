// The one place the documents screens get their data from. Today these are the sample-data
// stand-ins; P3.5 replaces this file's exports with real requests to the backend, and nothing
// else in the screens has to change.
export { deleteDocument, fetchDocuments, retryDocument, uploadDocument } from './mockData.ts'
