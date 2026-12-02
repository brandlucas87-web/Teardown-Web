/**
 * Netlify Function for receiving WASM console logs
 * POST /td_log
 */
export default async (request, context) => {
  // Only allow POST
  if (request.method !== 'POST') {
    return new Response('Method Not Allowed', { status: 405 });
  }

  try {
    const body = await request.text();
    // Log to Netlify function logs (visible in Netlify dashboard)
    console.log('[WEB_LOG]', body);
    
    return new Response(null, { status: 204 });
  } catch (error) {
    console.error('[WEB_LOG] Error:', error);
    return new Response('Internal Server Error', { status: 500 });
  }
};

export const config = {
  path: "/td_log",
  method: "POST"
};