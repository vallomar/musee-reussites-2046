// Fonction Vercel : état partagé du site (réservations, journal des appels MCP en direct)
import { handleSiteRequest } from '../server/http/siteApi.js';

export default {
  fetch(request: Request) {
    return handleSiteRequest(request);
  },
};
