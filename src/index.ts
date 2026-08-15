import { McpServer } from "@modelcontextprotocol/server";
import { createMcpHandler } from "agents/mcp/server";
import { z } from "zod";

const MAKE_WEBHOOK_URL =
	"https://hook.us2.make.com/gv588mg75pqa1dcmna4gd55ea1n2swvi";

function createServer() {
	const server = new McpServer({
		name: "youtube-transcript",
		version: "1.0.0",
	});

	server.registerTool(
		"get_youtube_transcript",
		{
			description:
				"Get the transcript of a YouTube video. Provide the YouTube video ID, such as dQw4w9WgXcQ.",
			inputSchema: {
				video_id: z
					.string()
					.min(1)
					.describe("The YouTube video ID, not the full YouTube URL."),
			},
		},
		async ({ video_id }) => {
			const response = await fetch(MAKE_WEBHOOK_URL, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify({
					video_id,
				}),
			});

			const responseText = await response.text();

			if (!response.ok) {
				return {
					content: [
						{
							type: "text",
							text: `Make webhook returned HTTP ${response.status}: ${responseText}`,
						},
					],
					isError: true,
				};
			}

			return {
				content: [
					{
						type: "text",
						text: responseText,
					},
				],
			};
		},
	);

	return server;
}

const mcpHandler = createMcpHandler(createServer);

export default {
	async fetch(request: Request): Promise<Response> {
		const url = new URL(request.url);

		if (url.pathname === "/mcp") {
			return mcpHandler(request);
		}

		if (url.pathname === "/") {
			return new Response("YouTube Transcript MCP Server is running.");
		}

		return new Response("Not Found", { status: 404 });
	},
};
