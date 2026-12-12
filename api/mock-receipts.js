import {mockReceiptAction} from './_mock-receipts.js';

export default async function handler(request,response) {
  response.setHeader('Cache-Control','no-store');
  if (request.method !== 'POST') {
    response.setHeader('Allow','POST');
    return response.status(405).json({error:'Method not allowed.'});
  }
  try {
    if (request.headers.origin && new URL(request.headers.origin).host !== request.headers.host) {
      return response.status(403).json({error:'Use the original Aleph site to sync a mock.'});
    }
    if (Buffer.byteLength(JSON.stringify(request.body ?? {})) > 16000) {
      return response.status(413).json({error:'The mock receipt is too large.'});
    }
    return response.status(200).json(await mockReceiptAction(request.body ?? {}));
  } catch(error) {
    return response.status(error.status || 503).json({error:error.status ? error.message : 'Mock receipts are temporarily unavailable.'});
  }
}
