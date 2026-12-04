// The one place the chat screens get conversations and answers from. Today these come from the pretend
// server (mockChat.ts). In Phase 6 this file exports the real requests instead, using `api.ts`, and
// mockChat.ts is deleted. No screen changes.
export { askQuestion, fetchConversation } from './mockChat.ts'
