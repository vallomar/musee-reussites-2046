// Fonction Vercel : serveur MCP en Streamable HTTP → https://musee-reussites-2046.vercel.app/api/mcp
import { handleMcpRequest } from '../server/http/mcpHttp.js';

export default {
  fetch(request: Request) {
    return handleMcpRequest(request);
  },
};
