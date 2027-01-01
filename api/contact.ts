const json = (status: number, body: object): Response =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method !== 'POST') {
      return json(405, { error: 'METHOD_NOT_ALLOWED' });
    }

    const accessKey = process.env.WEB3FORMS_ACCESS_KEY?.trim();
    if (!accessKey) {
      return json(503, { error: 'NOT_CONFIGURED' });
    }

    let data: unknown;
    try {
      data = await request.json();
    } catch {
      return json(400, { error: 'INVALID_REQUEST' });
    }

    if (
      !data ||
      typeof data !== 'object' ||
      !('email' in data) ||
      typeof data.email !== 'string' ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email) ||
      data.email.length > 320 ||
      !('subject' in data) ||
      typeof data.subject !== 'string' ||
      !data.subject.trim() ||
      data.subject.length > 1000 ||
      !('message' in data) ||
      typeof data.message !== 'string' ||
      !data.message.trim() ||
      data.message.length > 10000
    ) {
      return json(400, { error: 'INVALID_REQUEST' });
    }

    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: accessKey,
          email: data.email,
          subject: data.subject,
          message: data.message,
        }),
      });
      if (!response.ok) {
        console.error('Web3Forms rejected a contact submission:', response.status);
        return json(502, { error: 'SUBMISSION_FAILED' });
      }

      const result: unknown = await response.json();
      if (
        !result ||
        typeof result !== 'object' ||
        !('success' in result) ||
        result.success !== true
      ) {
        console.error('Web3Forms did not confirm a contact submission.');
        return json(502, { error: 'SUBMISSION_FAILED' });
      }
    } catch {
      console.error('Web3Forms contact submission failed.');
      return json(502, { error: 'SUBMISSION_FAILED' });
    }

    return json(200, { success: true });
  },
};
