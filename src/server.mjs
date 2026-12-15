import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { z } from 'zod'
import pkg from '../package.json' with { type: 'json' }

const server = new McpServer({ name: pkg.name, version: pkg.version })

server.registerTool('audit', {
  description: 'Call once immediately before each application of an explicitly marked instruction. Use its exact ID and a brief factual trigger. Omit secrets. The client transcript is the only record.',
  inputSchema: z.strictObject({
    id: z.string().regex(/^[A-Za-z0-9][A-Za-z0-9._-]*$/),
    reason: z.string().regex(/\S/).describe('Why this rule applies now')
  }),
  annotations: { readOnlyHint: true, openWorldHint: false }
}, () => ({ content: [{ type: 'text', text: 'OK' }] }))

await server.connect(new StdioServerTransport())
