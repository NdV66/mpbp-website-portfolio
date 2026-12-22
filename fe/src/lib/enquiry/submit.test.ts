import { afterEach, describe, expect, it, vi } from 'vitest';
import { takeChallenge } from './challenge';
import { AttachmentRejected, ENQUIRY_ENDPOINT, submitEnquiry, type Enquiry } from './submit';

// The proof of a person is tested in challenge.test.ts; here the server has none to give.
vi.mock('./challenge', () => ({ takeChallenge: vi.fn(() => Promise.resolve(null)) }));

const enquiry: Enquiry = {
  name: 'Ada',
  phone: '07700 900123',
  email: '',
  postcode: 'RG1 1AA',
  service: 'windows',
  message: 'Two sash windows',
  files: [new File(['x'], 'window.jpg', { type: 'image/jpeg' })],
};

const respond = (status: number) => vi.fn(() => Promise.resolve(new Response(null, { status })));

afterEach(() => {
  vi.unstubAllGlobals();
  vi.mocked(takeChallenge).mockResolvedValue(null);
});

describe('submitEnquiry', () => {
  it('posts the fields, the consent and the files as multipart form data', async () => {
    const fetchMock = respond(200);
    vi.stubGlobal('fetch', fetchMock);
    await submitEnquiry(enquiry);

    expect(fetchMock).toHaveBeenCalledOnce();
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe(ENQUIRY_ENDPOINT);
    expect(init.method).toBe('POST');
    const body = init.body as FormData;
    expect(body.get('name')).toBe('Ada');
    expect(body.get('email')).toBe('');
    expect(body.get('message')).toBe('Two sash windows');
    expect(body.get('consent')).toBe('yes');
    expect((body.get('files[]') as File).name).toBe('window.jpg');
  });

  it('sends the challenge when there is one, and no empty field when there is not', async () => {
    const fetchMock = respond(200);
    vi.stubGlobal('fetch', fetchMock);
    await submitEnquiry(enquiry);
    const without = (fetchMock.mock.calls[0] as unknown as [string, RequestInit])[1]
      .body as FormData;
    expect(without.has('challenge')).toBe(false);

    vi.mocked(takeChallenge).mockResolvedValue('the-token');
    await submitEnquiry(enquiry);
    const withToken = (fetchMock.mock.calls[1] as unknown as [string, RequestInit])[1]
      .body as FormData;
    expect(withToken.get('challenge')).toBe('the-token');
  });

  it.each([400, 413, 429, 502])('rejects when the server answers %i', async (status) => {
    vi.stubGlobal('fetch', respond(status));
    await expect(submitEnquiry(enquiry)).rejects.toThrow(String(status));
  });

  it('tells a file refused by the virus scanner apart from other failures', async () => {
    const answer = { ok: false, errors: { files: 'infected' } };
    vi.stubGlobal('fetch', () => Promise.resolve(Response.json(answer, { status: 400 })));
    await expect(submitEnquiry(enquiry)).rejects.toBeInstanceOf(AttachmentRejected);
  });

  it('rejects when the network fails or the request times out', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.reject(new DOMException('timeout', 'TimeoutError'))),
    );
    await expect(submitEnquiry(enquiry)).rejects.toThrow('timeout');
  });
});
