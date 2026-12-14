import {mockFeedbackAction} from './_mock-feedback.js';
import {readBrowserCookie} from './_mock-browser.js';

export default async function handler(request,response) {
  response.setHeader('Cache-Control','no-store, private');
  if(request.method!=='POST') {
    response.setHeader('Allow','POST');
    return response.status(405).json({error:'Method not allowed.'});
  }
  try {
    if(request.headers.origin && new URL(request.headers.origin).host!==request.headers.host) {
      return response.status(403).json({error:'Open the feedback form on Aleph.'});
    }
    const body=request.body??{};
    if(Buffer.byteLength(JSON.stringify(body))>1_700_000) {
      return response.status(413).json({error:'This screenshot piece needs to be split. Reload and retry.'});
    }
    return response.status(200).json(await mockFeedbackAction(body,{browserSession:readBrowserCookie(request.headers.cookie)}));
  } catch(error) {
    return response.status(error.status||503).json({error:error.status?error.message:
      'Mock feedback is temporarily unavailable. The saved reflection and screenshots are still in your browser.'});
  }
}
