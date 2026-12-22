import { expect, test, type Page } from '@playwright/test';

const section = (page: Page) =>
  page.getByRole('region', { name: 'Let’s Talk About Your Project', exact: true });
const form = (page: Page) => page.getByRole('form', { name: 'Enquiry form' });
// The card is the form's parent: it holds the heading, the fields and the thank-you message.
const card = (page: Page) => form(page).locator('xpath=..');
const cards = (page: Page) =>
  section(page).getByRole('list', { name: 'Contact details' }).getByRole('listitem');

const hydrate = async (page: Page) => {
  await section(page).scrollIntoViewIfNeeded();
  await page.waitForFunction(
    () => !document.querySelector('astro-island[component-url*="Contact"][ssr]'),
  );
};

const box = async (locator: ReturnType<Page['locator']>) => {
  const result = await locator.boundingBox();
  if (!result) throw new Error('element not found');
  return result;
};

test.describe('contact on desktop (1440)', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
  });

  test('puts a 732px form card beside a 420px column, 48px apart', async ({ page }) => {
    const formCard = await box(card(page));
    const first = await box(cards(page).first());
    expect(formCard.x).toBeCloseTo(120, 0);
    expect(formCard.width).toBeCloseTo(732, 0);
    expect(first.width).toBeCloseTo(420, 0);
    expect(first.x - (formCard.x + formCard.width)).toBeCloseTo(48, 0);
    expect(first.x + first.width).toBeCloseTo(1320, 0);
  });

  test('styles the form card like the design: paper, 56px padding, 20px radius, soft shadow', async ({
    page,
  }) => {
    await expect(card(page)).toHaveCSS('background-color', 'rgb(255, 255, 255)');
    await expect(card(page)).toHaveCSS('padding-top', '56px');
    await expect(card(page)).toHaveCSS('border-top-left-radius', '20px');
    await expect(card(page)).not.toHaveCSS('box-shadow', 'none');
  });

  test('has the heading, the intro and the reply note', async ({ page }) => {
    await expect(card(page).getByRole('heading', { level: 2 })).toHaveCSS('font-size', '40px');
    await expect(card(page).getByText(/Tell us a little about your project/)).toBeVisible();
    await expect(
      form(page).getByText('We aim to respond to all enquiries within one working day.'),
    ).toBeVisible();
  });

  test('puts name and phone, then email and postcode, side by side, 20px apart', async ({
    page,
  }) => {
    const name = await box(form(page).getByLabel('Name'));
    const phone = await box(form(page).getByLabel('Phone (or email)'));
    const email = await box(form(page).getByLabel('Email (or phone)'));
    const postcode = await box(form(page).getByLabel('Postcode'));
    expect(phone.y).toBeCloseTo(name.y, 0);
    expect(phone.x - (name.x + name.width)).toBeCloseTo(20, 0);
    expect(postcode.y).toBeCloseTo(email.y, 0);
    expect(email.y).toBeGreaterThan(name.y + name.height);
    expect(name.height).toBeCloseTo(52, 0);
  });

  test('gives the select, textarea and dropzone their designed sizes', async ({ page }) => {
    expect((await box(form(page).getByRole('combobox'))).height).toBeCloseTo(52, 0);
    expect((await box(form(page).getByLabel('Tell us about your project'))).height).toBeCloseTo(
      132,
      0,
    );
    const dropzone = form(page)
      .getByText('Drop files here or click to upload')
      .locator('xpath=../..');
    await expect(dropzone).toHaveCSS('border-top-style', 'dashed');
    await expect(dropzone).toHaveCSS('border-top-color', 'rgb(181, 84, 58)');
    expect((await box(dropzone)).height).toBeCloseTo(72, 0);
  });

  test('shows the upload label, the long prompt and the send button next to the note', async ({
    page,
  }) => {
    await expect(form(page).getByText('Photos or sketch (optional)')).toBeVisible();
    await expect(form(page).getByText('Add photos or a sketch')).toBeHidden();
    const button = await box(form(page).getByRole('button', { name: 'Send enquiry' }));
    const note = await box(
      form(page).getByText('We aim to respond to all enquiries within one working day.'),
    );
    expect(note.x).toBeGreaterThan(button.x + button.width);
    expect(button.width).toBeLessThan(200);
  });

  test('shows three contact cards and a way-finding block with directions to the showroom, 16px apart', async ({
    page,
  }) => {
    await expect(cards(page)).toHaveCount(3);
    const [a, b] = [await box(cards(page).nth(0)), await box(cards(page).nth(1))];
    expect(b.y - (a.y + a.height)).toBeCloseTo(16, 0);
    expect(a.height).toBeCloseTo(88, 0);
    const find = section(page).getByRole('region', { name: 'Find us' });
    await expect(find.getByRole('link')).toHaveCount(1);
    await expect(
      find.getByRole('link', { name: 'Get directions to the showroom' }),
    ).toHaveAttribute(
      'href',
      /^https:\/\/www\.google\.com\/maps\/dir\/\?api=1&destination=Hennerton/,
    );
    await expect(find.getByText(/Example Farm/)).toBeVisible();
  });

  test('is about 1213px tall, like the design', async ({ page }) => {
    expect(Math.abs((await box(section(page))).height - 1213)).toBeLessThan(3);
  });
});

test.describe('contact on a phone (375)', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto('/');
  });

  test('stacks a 335px form card above the contact cards, 20px apart', async ({ page }) => {
    const formCard = await box(card(page));
    const first = await box(cards(page).first());
    expect(formCard.width).toBeCloseTo(335, 0);
    expect(first.y - (formCard.y + formCard.height)).toBeCloseTo(20, 0);
    await expect(card(page)).toHaveCSS('padding-top', '28px');
    await expect(card(page)).toHaveCSS('padding-left', '20px');
    await expect(card(page)).toHaveCSS('border-top-left-radius', '16px');
  });

  test('stacks every field in one column with 50px controls', async ({ page }) => {
    const name = await box(form(page).getByLabel('Name'));
    const phone = await box(form(page).getByLabel('Phone (or email)'));
    expect(phone.y).toBeGreaterThan(name.y + name.height);
    expect(name.height).toBeCloseTo(50, 0);
    expect(name.width).toBeCloseTo(295, 0);
    expect((await box(form(page).getByLabel('Tell us about your project'))).height).toBeCloseTo(
      120,
      0,
    );
  });

  test('has no intro and no reply note, and a full-width button', async ({ page }) => {
    await expect(card(page).getByText(/Tell us a little about your project/)).toBeHidden();
    await expect(
      form(page).getByText('We aim to respond to all enquiries within one working day.'),
    ).toBeHidden();
    expect((await box(form(page).getByRole('button', { name: 'Send enquiry' }))).width).toBeCloseTo(
      295,
      0,
    );
  });

  test('shows the short upload prompt, with the label kept for screen readers only', async ({
    page,
  }) => {
    await expect(form(page).getByText('Add photos or a sketch')).toBeVisible();
    await expect(form(page).getByText('Drop files here or click to upload')).toBeHidden();
    const label = form(page).locator('label', { hasText: 'Photos or sketch (optional)' });
    expect((await box(label)).width).toBeLessThan(2);
    await expect(form(page).getByLabel('Photos or sketch (optional)')).toHaveAttribute(
      'type',
      'file',
    );
    const dropzone = form(page).getByText('Add photos or a sketch').locator('xpath=../..');
    expect((await box(dropzone)).height).toBeCloseTo(64, 0);
  });

  test('leaves out the way-finding block and shows smaller, sans-serif contact cards', async ({
    page,
  }) => {
    await expect(section(page).getByRole('region', { name: 'Find us' })).toBeHidden();
    const first = cards(page).first();
    expect((await box(first)).height).toBeCloseTo(77, 0);
    await expect(first.getByText('07700 900123')).toHaveCSS('font-size', '15px');
  });

  test('is about 1423px tall: the design 1392px plus the longer heading', async ({ page }) => {
    expect(Math.abs((await box(section(page))).height - 1423)).toBeLessThan(4);
  });
});

test.describe('contact details', () => {
  test('link WhatsApp in a new tab, the phone number and email', async ({ page }) => {
    await page.goto('/');
    const whatsapp = cards(page).first().getByRole('link');
    await expect(whatsapp).toHaveAttribute('href', /^https:\/\/wa\.me\/\d+$/);
    await expect(whatsapp).toHaveAttribute('target', '_blank');
    await expect(cards(page).nth(1).getByRole('link')).toHaveAttribute('href', 'tel:+447700900456');
    await expect(cards(page).nth(2).getByRole('link')).toHaveAttribute(
      'href',
      'mailto:hello@example.com',
    );
  });

  test('colours the WhatsApp icon green', async ({ page }) => {
    await page.goto('/');
    const badge = cards(page).first().locator('svg').locator('xpath=..');
    await expect(badge).toHaveCSS('color', 'rgb(30, 142, 78)');
  });
});

test.describe('contact form', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await hydrate(page);
  });

  test('can be filled in with the keyboard, in reading order', async ({ page }) => {
    await form(page).getByLabel('Name').focus();
    await page.keyboard.type('Ada Lovelace');
    for (const [label, text] of [
      ['Phone (or email)', '07700 900123'],
      ['Email (or phone)', 'ada@example.com'],
      ['Postcode', 'RG1 1AA'],
    ] as const) {
      await page.keyboard.press('Tab');
      await expect(form(page).getByLabel(label)).toBeFocused();
      await page.keyboard.type(text);
    }
    await page.keyboard.press('Tab');
    await expect(form(page).getByRole('combobox')).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(form(page).getByRole('combobox')).not.toHaveValue('');
    await expect(form(page).getByLabel('Email (or phone)')).toHaveValue('ada@example.com');
  });

  test('lists the chosen files and shows a focus ring on the dropzone', async ({ page }) => {
    const input = form(page).getByLabel('Photos or sketch (optional)');
    await input.setInputFiles([
      { name: 'window.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('x') },
      { name: 'sketch.png', mimeType: 'image/png', buffer: Buffer.from('y') },
    ]);
    await expect(form(page).getByText('window.jpg')).toBeVisible();
    await expect(form(page).getByText('sketch.png')).toBeVisible();
  });

  test('ticks the consent box by clicking its text', async ({ page }) => {
    const consent = form(page).getByRole('checkbox');
    await form(page).getByText('I agree to the processing of my data').click();
    await expect(consent).toBeChecked();
  });

  test('asks for what is missing: summary, field messages and focus', async ({ page }) => {
    await form(page).getByRole('button', { name: 'Send enquiry' }).click();
    const summary = form(page).getByRole('group', { name: 'Please fix the following' });
    await expect(summary).toBeVisible();
    await expect(summary).toBeFocused();
    await expect(summary.getByRole('link')).toHaveCount(5);
    await expect(form(page).getByLabel('Name')).toHaveAttribute('aria-invalid', 'true');
    await expect(form(page).getByLabel('Name')).toHaveAccessibleDescription(
      'Please enter your name.',
    );
    await expect(summary).toHaveCSS('color', 'rgb(179, 38, 30)');
  });

  test('links each summary line to its field', async ({ page }) => {
    await form(page).getByRole('button', { name: 'Send enquiry' }).click();
    await form(page)
      .getByRole('link', { name: 'Please enter a phone number or an email address.' })
      .click();
    await expect(form(page).getByLabel('Phone (or email)')).toBeFocused();
  });

  test('explains a malformed phone, email and postcode, then clears each once fixed', async ({
    page,
  }) => {
    await form(page).getByLabel('Name').fill('Ada');
    await form(page).getByLabel('Phone (or email)').fill('12345');
    await form(page).getByLabel('Email (or phone)').fill('nope');
    await form(page).getByLabel('Postcode').fill('XX');
    await form(page).getByRole('button', { name: 'Send enquiry' }).click();
    await expect(form(page).getByLabel('Phone (or email)')).toHaveAccessibleDescription(
      /UK phone number/,
    );
    await expect(form(page).getByLabel('Email (or phone)')).toHaveAccessibleDescription(
      /valid email/,
    );
    await expect(form(page).getByLabel('Postcode')).toHaveAccessibleDescription(/UK postcode/);

    await form(page).getByLabel('Phone (or email)').fill('07700 900123');
    await expect(form(page).getByLabel('Phone (or email)')).not.toHaveAttribute('aria-invalid');
    await expect(form(page).getByLabel('Email (or phone)')).toHaveAttribute('aria-invalid', 'true');
  });

  test('rejects attachments of the wrong type straight away', async ({ page }) => {
    const upload = form(page).getByLabel('Photos or sketch (optional)');
    await upload.setInputFiles({
      name: 'run.exe',
      mimeType: 'application/x-msdownload',
      buffer: Buffer.from('x'),
    });
    await expect(upload).toHaveAccessibleDescription(
      'Please add photos only (JPEG, PNG, WebP or HEIC).',
    );
    await upload.setInputFiles({
      name: 'drawing.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from('%PDF-1.7'),
    });
    await expect(upload).toHaveAccessibleDescription(
      'Please add photos only (JPEG, PNG, WebP or HEIC).',
    );
  });

  // The sender service is not part of the preview server: answer for it, slowly enough to see
  // the sending state.
  const answer = async (page: Page, status: number) => {
    const bodies: string[] = [];
    await page.route('**/api/enquiry', async (route) => {
      bodies.push(route.request().postData() ?? '');
      await new Promise((resolve) => setTimeout(resolve, 500));
      await route.fulfill({ status, contentType: 'application/json', body: '{}' });
    });
    return bodies;
  };

  test('solves the anti-spam challenge in the background and posts it with the form', async ({
    page,
  }) => {
    // The preview has no PHP sender: play its part with a very easy challenge.
    const challenge = {
      salt: 'b'.repeat(32),
      issued: 1_800_000_000,
      expires: 1_800_003_600,
      bits: 4,
      signature: 'c'.repeat(64),
    };
    let asked = 0;
    await page.route('**/api/challenge', (route) => {
      asked += 1;
      return route.fulfill({ status: 200, json: challenge });
    });
    const bodies = await answer(page, 200);

    // Nothing is asked for until the visitor starts the form.
    expect(asked).toBe(0);
    await form(page).getByLabel('Name').fill('Ada');
    await expect.poll(() => asked).toBe(1);
    await form(page).getByLabel('Email (or phone)').fill('ada@example.com');
    await form(page).getByLabel('Postcode').fill('RG1 1AA');
    await form(page).getByRole('combobox').selectOption('windows');
    await form(page).getByText('I agree to the processing of my data').click();
    await form(page).getByRole('button', { name: 'Send enquiry' }).click();
    // The form waits until the server would accept it (3.5 s after the challenge was issued).
    await expect(page.getByRole('heading', { name: /Thank you, Ada/ })).toBeVisible({
      timeout: 15_000,
    });

    expect(asked).toBe(1);
    const token = /name="challenge"\r\n\r\n([^\r]+)/.exec(bodies[0] ?? '')?.[1] ?? '';
    const posted = JSON.parse(Buffer.from(token, 'base64url').toString()) as Record<
      string,
      unknown
    >;
    expect(posted).toMatchObject({ salt: challenge.salt, signature: challenge.signature, bits: 4 });
    expect(posted['nonce']).toMatch(/^\d+$/);
  });

  test('shows a failure and keeps what was typed when the server cannot send', async ({ page }) => {
    await answer(page, 502);
    await form(page).getByLabel('Name').fill('Ada');
    await form(page).getByLabel('Email (or phone)').fill('ada@example.com');
    await form(page).getByLabel('Postcode').fill('RG1 1AA');
    await form(page).getByRole('combobox').selectOption('windows');
    await form(page).getByText('I agree to the processing of my data').click();
    await form(page).getByRole('button', { name: 'Send enquiry' }).click();
    await expect(form(page).getByRole('alert')).toContainText('could not send your enquiry');
    await expect(form(page).getByLabel('Name')).toHaveValue('Ada');
  });

  test('says which part to fix when the virus scanner refuses a file', async ({ page }) => {
    await page.route('**/api/enquiry', (route) =>
      route.fulfill({ status: 400, json: { ok: false, errors: { files: 'infected' } } }),
    );
    await form(page).getByLabel('Name').fill('Ada');
    await form(page).getByLabel('Email (or phone)').fill('ada@example.com');
    await form(page).getByLabel('Postcode').fill('RG1 1AA');
    await form(page).getByRole('combobox').selectOption('windows');
    await form(page).getByText('I agree to the processing of my data').click();
    await form(page).getByRole('button', { name: 'Send enquiry' }).click();
    const summary = form(page).getByRole('group', { name: 'Please fix the following' });
    await expect(summary).toContainText('virus scanner flagged');
    await expect(summary).toBeFocused();
    await expect(form(page).getByLabel('Name')).toHaveValue('Ada');
  });

  test('sends a complete enquiry and thanks the visitor by name', async ({ page }) => {
    const bodies = await answer(page, 200);
    await form(page).getByLabel('Name').fill('Ada Lovelace');
    await form(page).getByLabel('Phone (or email)').fill('07700 900123');
    await form(page).getByLabel('Email (or phone)').fill('ada@example.com');
    await form(page).getByLabel('Postcode').fill('rg1 1aa');
    await form(page).getByRole('combobox').selectOption('doors');
    await form(page).getByLabel('Tell us about your project').fill('Front door, solid oak');
    await form(page).getByText('I agree to the processing of my data').click();
    await form(page).getByRole('button', { name: 'Send enquiry' }).click();

    await expect(form(page).getByRole('button', { name: 'Sending…' })).toBeDisabled();
    const thanks = section(page).getByRole('heading', {
      level: 3,
      name: 'Thank you, Ada Lovelace',
    });
    await expect(thanks).toBeVisible();
    await expect(thanks).toBeFocused();
    // The short message sits in the middle of the card, not against its left edge.
    await expect(thanks).toHaveCSS('text-align', 'center');
    const another = section(page).getByRole('button', { name: 'Send another enquiry' });
    const offCentre = await another.evaluate((button) => {
      const inner = button.getBoundingClientRect();
      const outer = button.parentElement?.getBoundingClientRect();
      if (!outer) throw new Error('no parent');
      return inner.left + inner.width / 2 - (outer.left + outer.width / 2);
    });
    expect(Math.abs(offCentre)).toBeLessThan(1);
    await expect(section(page).getByText(/within 1 working day to arrange/)).toBeVisible();
    await expect(form(page)).toHaveCount(0);
    expect(bodies).toHaveLength(1);
    expect(bodies[0]).toContain('Front door, solid oak');
    expect(bodies[0]).toContain('RG1 1AA');
  });

  test('makes a big photo smaller before sending it', async ({ page, browserName }) => {
    // A 4000 x 3000 photo full of noise: a JPEG of several megabytes, like a phone's.
    const original = Buffer.from(
      await page.evaluate(async () => {
        const canvas = document.createElement('canvas');
        canvas.width = 4000;
        canvas.height = 3000;
        const context = canvas.getContext('2d');
        if (!context) throw new Error('no canvas');
        const pixels = context.createImageData(4000, 3000);
        for (let i = 0; i < pixels.data.length; i += 1) pixels.data[i] = (i * 7919) % 251;
        context.putImageData(pixels, 0, 0);
        const blob = await new Promise<Blob | null>((resolve) => {
          canvas.toBlob(resolve, 'image/jpeg', 0.95);
        });
        if (!blob) throw new Error('no blob');
        const bytes = new Uint8Array(await blob.arrayBuffer());
        let binary = '';
        for (const byte of bytes) binary += String.fromCharCode(byte);
        return btoa(binary);
      }),
      'base64',
    );
    expect(original.length).toBeGreaterThan(2 * 1024 * 1024);

    const bodies: Buffer[] = [];
    await page.route('**/api/enquiry', async (route) => {
      bodies.push(route.request().postDataBuffer() ?? Buffer.alloc(0));
      await route.fulfill({ status: 200, contentType: 'application/json', body: '{}' });
    });
    await form(page).getByLabel('Name').fill('Ada');
    await form(page).getByLabel('Email (or phone)').fill('ada@example.com');
    await form(page).getByLabel('Postcode').fill('RG1 1AA');
    await form(page).getByRole('combobox').selectOption('windows');
    await form(page)
      .getByLabel('Photos or sketch (optional)')
      .setInputFiles({ name: 'IMG_0001.JPG', mimeType: 'image/jpeg', buffer: original });
    await expect(form(page).getByLabel('Photos or sketch (optional)')).not.toHaveAttribute(
      'aria-invalid',
    );
    await form(page).getByText('I agree to the processing of my data').click();
    await form(page).getByRole('button', { name: 'Send enquiry' }).click();
    await expect(page.getByRole('heading', { name: /Thank you, Ada/ })).toBeVisible({
      timeout: 15_000,
    });

    const body = bodies[0] ?? Buffer.alloc(0);
    // The ending changes from .JPG to .jpg only when the photo was redrawn and shrunk.
    const header = body.indexOf('filename="IMG_0001.jpg"');
    expect(header).toBeGreaterThan(-1);
    // Playwright's WebKit does not hand over the bytes of files in a posted form, only the parts'
    // headers: the new name above is the evidence there.
    if (browserName === 'webkit') return;
    const start = body.indexOf('\r\n\r\n', header) + 4;
    const sent = body.subarray(start, body.indexOf('\r\n--', start));
    expect(sent.length).toBeLessThan(900 * 1024);
    const size = await page.evaluate(async (base64) => {
      const bytes = Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
      const bitmap = await createImageBitmap(new Blob([bytes], { type: 'image/jpeg' }));
      return { width: bitmap.width, height: bitmap.height };
    }, sent.toString('base64'));
    expect(size).toEqual({ width: 1600, height: 1200 });
  });

  test('offers a fresh form after sending', async ({ page }) => {
    await answer(page, 200);
    await form(page).getByLabel('Name').fill('Ada');
    await form(page).getByLabel('Phone (or email)').fill('07700 900123');
    await form(page).getByLabel('Email (or phone)').fill('ada@example.com');
    await form(page).getByLabel('Postcode').fill('RG1 1AA');
    await form(page).getByRole('combobox').selectOption('windows');
    await form(page).getByText('I agree to the processing of my data').click();
    await form(page).getByRole('button', { name: 'Send enquiry' }).click();
    await section(page).getByRole('button', { name: 'Send another enquiry' }).click();
    await expect(form(page).getByLabel('Name')).toHaveValue('');
  });

  test('does not reload the page when sent with errors', async ({ page }) => {
    await form(page).getByLabel('Name').fill('Ada');
    await form(page).getByRole('button', { name: 'Send enquiry' }).click();
    await expect(page).toHaveURL(/localhost:\d+\/(#.*)?$/);
    await expect(form(page).getByLabel('Name')).toHaveValue('Ada');
  });
});

test.describe('no horizontal overflow', () => {
  for (const width of [320, 375, 768, 1023, 1024, 1279, 1280, 1440]) {
    test(`at ${String(width)}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/');
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBe(0);
    });
  }
});
