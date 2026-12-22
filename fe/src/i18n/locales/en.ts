/**
 * English dictionary: the source of truth. Its shape defines the `Dictionary` type that
 * every other locale must satisfy.
 *
 * Conventions
 *  - Keys are namespaced by section/component (`hero.title`). Never reuse a key for a
 *    different meaning.
 *  - Never build sentences by concatenation; use `{param}` placeholders.
 *  - Counts use plural objects: `{ one: '{count} project', other: '{count} projects' }`
 *    (`other` is required; the key name `other` is reserved for that purpose).
 *  - Placeholder content that the client still has to supply is marked `TODO(content)`
 *    and tracked by the owner.
 */
export const en = {
  site: {
    name: 'MPBP Bespoke Joinery',
    // Wordmark parts: the temporary logo is built from text (the final logo replaces it).
    brand: 'MPBP',
    tagline: 'Bespoke Joinery',
  },
  meta: {
    homeTitle: 'MPBP Bespoke Joinery | Handmade timber windows and doors',
    homeDescription:
      'Handmade timber windows and doors, made in our own workshop in Exampleton and fitted across Berkshire, Oxfordshire, Hampshire and Buckinghamshire.',
    // Describes the picture shown when a link to the site is shared.
    shareImageAlt: 'Drawing of a Georgian double door',
  },
  legal: {
    metaTitle: '{title} | {site}',
    backHome: 'Back to the home page',
    questions: 'Questions? Email {email}.',
    // Texts use {company}, {companyNumber}, {office}, {email} and {phone}; a blank line starts a new
    // paragraph and each line of a `list` is one bullet point.
    privacy: {
      title: 'Privacy policy',
      lead: 'How we use the personal details you give us, for example in the enquiry form.',
      updated: 'Last updated 20 December 2026',
      who: {
        heading: 'Who we are',
        body: '{company} (company number {companyNumber}) is the “controller” of the personal information described here: we decide how and why it is used. Our registered office is {office}.\n\nIf you have a question about this policy or about your information, email {email} or call {phone}.',
      },
      collect: {
        heading: 'What we collect',
        body: 'Details you give us. When you use the enquiry form we collect your name, your phone number or email address (at least one), your postcode, the service you are interested in, your message and any photos you attach. If you give an email address, we send you one automatic email to confirm that your enquiry has reached us. The same applies if you email, call or message us on WhatsApp: we keep what you tell us so that we can answer you.\n\nWhat we collect automatically. Like every website, ours is served from a server that keeps standard technical logs: your IP address, the time, the page requested and the type of browser. When you use the enquiry form, a short anti-spam check runs in your browser (a small calculation; nothing is sent to anyone else) and we keep a scrambled one-way code made from your IP address, never the address itself, for about a day to limit how often the form can be used. If you accept analytics cookies, we also receive statistics about how the website is used (see the cookie policy).',
        after:
          'We do not ask for payment details on this website. Please do not send photos that show people’s faces: we only need to see the windows, doors or rooms.',
      },
      why: {
        heading: 'Why we use it, and our legal basis',
        body: 'We use your information only for the reasons below. UK data protection law requires us to have a legal basis for each one.',
        list: 'To reply to your enquiry, arrange a visit and prepare a quotation. Basis: taking steps at your request before a contract, and our legitimate interest in running our business.\nTo make, supply and fit your order and to honour our guarantee. Basis: performing our contract with you.\nTo keep accounts and meet our legal duties, for example tax records. Basis: legal obligation.\nTo keep the website secure and working, and to prevent spam and misuse of the form. Basis: our legitimate interest in protecting our business and its visitors.\nTo measure how the website is used, if you accept analytics cookies. Basis: your consent, which you can withdraw at any time.',
        after:
          'We do not sell your information and we do not use it for automated decisions. We do not use your details for marketing messages unless you ask us to.',
      },
      share: {
        heading: 'Who we share it with',
        body: 'We keep your information within our business and share it only with the people who help us run it:',
        list: 'our hosting provider, which runs the server this website is served from (OVHcloud);\nour email provider, which delivers your enquiry to us, and the messaging services you choose to contact us with, such as WhatsApp;\nGoogle, if you accept analytics cookies (see the cookie policy);\nour accountants, insurers and other professional advisers, where needed;\nthe authorities, where the law requires it.',
        after:
          'These providers act on our instructions or under their own privacy terms. We do not share your details with anyone else for their own marketing.',
      },
      transfers: {
        heading: 'Transfers outside the UK',
        body: 'Some of these services, such as Google and WhatsApp, may process information outside the UK. When that happens we rely on the safeguards their providers offer, such as the UK Extension to the EU–US Data Privacy Framework or the UK International Data Transfer Agreement, so that your information stays protected.',
      },
      keep: {
        heading: 'How long we keep it',
        body: 'We keep personal information only for as long as we need it:',
        list: 'Enquiries that do not lead to work: up to 12 months after our last contact, then we delete them.\nCustomers: records of quotations, orders, invoices and guarantees for 6 years after the job, because of tax rules and our 5-year guarantee.\nTechnical server logs: for a short time only; the oldest entries are discarded automatically.\nAnalytics data, if you accept analytics cookies: up to 14 months.',
      },
      rights: {
        heading: 'Your rights',
        body: 'You have the right to:',
        list: 'ask for a copy of the information we hold about you;\nask us to correct anything that is wrong;\nask us to delete your information, in some cases;\nask us to restrict how we use it, or object to our using it, in some cases;\nask for the information you gave us in a portable format, in some cases;\nwithdraw your consent at any time where we rely on it (this does not affect anything done before).',
        after:
          'If you would like to exercise any of these rights, please email us at {email}. We will reply within one month. If you are not happy with how we handle your information you can complain to the Information Commissioner’s Office (ICO) at ico.org.uk or on 0303 123 1113. We would appreciate the chance to put things right first.',
      },
      security: {
        heading: 'How we protect your information',
        body: 'We take reasonable steps to keep the personal information you provide to us secure.\n\nEnquiries submitted through our website are sent directly to us by email. The website itself does not store the contents of your enquiry.',
      },
      cookies: {
        heading: 'Cookies',
        body: 'This website uses cookies only in the ways described in our cookie policy.',
        link: 'Read the cookie policy',
      },
      changes: {
        heading: 'Changes to this policy',
        body: 'We may update this policy, for example when we add a service. The date of the current version is at the top of the page.',
      },
    },
    cookies: {
      title: 'Cookie policy',
      lead: 'Which cookies and similar technologies this website uses, and how to change your choices.',
      updated: 'Last updated 20 December 2026',
      what: {
        heading: 'What cookies are',
        body: 'Cookies are small text files that a website stores on your device. Some are essential for a website to work; others, such as analytics cookies, are optional and need your permission first. Similar technologies, such as local storage and tracking pixels, are treated in the same way.',
      },
      ours: {
        heading: 'Cookies this website sets',
        body: 'This website does not set any cookies of its own, and the enquiry form does not use them. Its fonts are served from our own server and the map of the area we cover is a picture drawn by the website itself, so loading a page does not contact Google or anyone else unless you accept analytics cookies (see below).',
      },
      analytics: {
        heading: 'Analytics, only with your consent',
        body: 'We would like to know which pages are useful so that we can improve the website. If you accept analytics cookies we use Google Analytics, a service of Google. Nothing is sent to Google and no analytics cookie is set unless you accept. If you decline, the website works in exactly the same way.\n\nGoogle Analytics gives us statistics such as the pages visited, how long visits last, the type of device and the approximate area. Google does not give us your name or contact details. We do not use Google Analytics for advertising, and Google’s advertising features are switched off. It sets these cookies:',
        list: '_ga: tells the visits of different visitors apart. Kept for up to 2 years.\n_ga_ followed by our measurement ID: keeps track of a visit. Kept for up to 2 years.',
        after:
          'Google processes this information under its own privacy terms and may do so outside the UK. Our privacy policy explains how we use it.',
        link: 'Read the privacy policy',
      },
      choice: {
        heading: 'Remembering your choice',
        body: 'When you accept or reject analytics cookies, we save your preference in your browser’s local storage rather than in a cookie. This means we can remember your choice without asking you each time you visit.\n\nWe do not store any other information alongside this preference.\n\nWe will ask you to review your choice again after 12 months. You can also change or withdraw your consent at any time using the cookie settings on this website.',
      },
      links: {
        heading: 'Links to other websites',
        body: 'The website links to WhatsApp, Facebook, Instagram, Google Maps (for directions) and our Google reviews. Those services may set their own cookies once you open them. We do not control that, so please read their cookie policies.',
      },
      settings: {
        heading: 'Cookie settings',
        body: 'You can change or withdraw your choice about analytics cookies at any time. Once analytics is switched on, the choice will appear here and behind the “Cookie settings” link at the bottom of every page. Until then there is nothing to set, because the website uses no optional cookies.',
        bodyOn:
          'You can change or withdraw your choice about analytics cookies at any time. Rejecting stops Google Analytics straight away and removes its cookies from this browser.',
      },
      browser: {
        heading: 'Managing cookies through your browser',
        body: 'You can also block or delete cookies through your browser settings.\n\nPlease bear in mind that blocking certain cookies may affect how other websites function.\n\nFor guidance on managing cookies, please refer to your browser’s help pages or visit www.aboutcookies.org.',
      },
    },
    terms: {
      title: 'Website terms of use',
      lead: 'The terms on which you may use this website. The terms for our products and services are agreed in your quotation.',
      updated: 'Last updated 20 December 2026',
      about: {
        heading: 'About these terms',
        body: 'These terms apply to your use of this website, which is operated by {company} (company number {companyNumber}), whose registered office is at {office}.\n\nPlease note that these terms relate only to the use of our website. They do not cover the supply of windows, doors or other joinery products. The terms relating to any products or services we supply will be agreed with you in writing when you accept our quotation.',
      },
      information: {
        heading: 'Information on this website',
        body: 'The information on this website is intended to give you a general idea of our work, products and services. It does not constitute an offer or form part of a contract.\n\nEvery project is quoted individually, with the price, materials, specification and estimated lead time set out in your written quotation.\n\nLead times can vary depending on the nature and specification of each project. Photographs on our website show examples of our previous work. Your own order may differ slightly, particularly as natural variations in timber can affect its colour, grain and overall appearance.\n\nOur 5-year guarantee applies to our own products supplied with the appropriate treatment and finish. It does not cover untreated timber. Full details of the guarantee will be provided with your quotation.\n\nWe take care to ensure that the information on this website is accurate and kept up to date. However, we cannot guarantee that all information is complete or free from errors. If anything is particularly important to your project, please check with us before relying on it.',
      },
      content: {
        heading: 'Our content',
        body: 'The text, photographs, drawings, logo and design of this website belong to {company} or are used with permission, and are protected by copyright. You may view the pages and print or download them for your own personal use. You may not copy, republish or use them commercially without our written permission.',
      },
      use: {
        heading: 'Using our website and enquiry form',
        body: 'We ask that you use our website responsibly and in accordance with the law. If you contact us through our enquiry form, please ensure that the information you provide is accurate and truthful.\n\nYou must not:',
        list: 'Use the website in any way that is unlawful or could cause disruption.\nAttempt to gain unauthorised access to the website or its systems.\nSend spam, automated enquiries or unsolicited communications.\nUpload or send files containing viruses, malicious code or anything you do not have permission to share.',
        after:
          'We check file attachments for security reasons and reserve the right to refuse attachments or restrict access where we consider use of the website to be abusive or inappropriate.',
      },
      thirdParty: {
        heading: 'Links and reviews',
        body: 'Our website may contain links to third-party websites and services, including WhatsApp, Facebook, Instagram and Google.\n\nThese websites are operated independently of us, and we have no control over their content, availability or privacy practices. We therefore cannot accept responsibility for them.\n\nAny Google rating displayed on our website reflects our Google Business Profile at the time it was last updated. It may not always reflect the latest reviews or rating. For the most up-to-date information, please refer directly to our Google listing.',
      },
      liability: {
        heading: 'Our responsibility',
        body: 'Nothing in these terms limits or excludes our liability for death or personal injury caused by our negligence, for fraud or fraudulent misrepresentation, or for anything else that the law does not allow us to limit. Your legal rights as a consumer are not affected.\n\nThis website is provided on an “as is” basis. Whilst we do our best to keep it available and running smoothly, we cannot guarantee that it will always be accessible, uninterrupted or free from errors.\n\nApart from what is said above, we are not liable for loss that arises from using the website or relying on what it says. This does not affect our responsibilities under any contract we make with you for our products and services.',
      },
      privacy: {
        heading: 'Your personal information',
        body: 'How we use your details, and the cookies this website may use, are explained in our privacy policy and cookie policy.',
        link: 'Read the privacy policy',
      },
      changes: {
        heading: 'Changes to these terms',
        body: 'We may change these terms from time to time. The version on this page, with its date at the top, is the one that applies when you use the website.',
      },
      law: {
        heading: 'Governing law',
        body: 'These terms are governed by the law of England and Wales, and the courts of England and Wales have jurisdiction over any dispute. If you live in Scotland or Northern Ireland you may also bring a claim in the courts where you live.',
      },
    },
  },
  consent: {
    accept: 'Accept analytics cookies',
    reject: 'Reject analytics cookies',
    banner: {
      label: 'Cookie choices',
      title: 'Cookies on this website',
      body: 'We would like to use Google Analytics cookies to see which pages are useful, so that we can improve the website. They are optional: nothing is sent to Google unless you accept.',
      policy: 'Cookie policy',
    },
    settings: {
      label: 'Analytics cookies',
      status: {
        granted: 'Analytics cookies are on.',
        denied: 'Analytics cookies are off.',
        unset: 'You have not made a choice yet, so analytics cookies are off.',
      },
    },
  },
  notFound: {
    metaTitle: 'Page not found | {site}',
    title: 'Page not found',
    lead: 'The page you were looking for does not exist or has moved.',
    home: 'Back to the home page',
    contact: 'Contact us',
  },
  a11y: {
    skipToContent: 'Skip to content',
  },
  quickContact: {
    label: 'Quick contact',
    whatsapp: 'Chat on WhatsApp',
    call: 'Call us',
    cta: 'Arrange a free visit',
  },
  header: {
    navLabel: 'Main',
    menu: 'Menu',
    cta: 'Arrange a free visit',
  },
  nav: {
    windowsDoors: 'Windows & Doors',
    services: 'Other services',
    projects: 'Projects',
    process: 'How we work',
    contact: 'Contact',
  },
  footer: {
    description:
      'MPBP Group Ltd — bespoke timber windows, doors & joinery. Handmade locally for 30+ years.',
    services: {
      heading: 'Services',
      windows: 'Windows',
      doors: 'Doors',
      staircases: 'Staircases',
      more: 'Other services',
    },
    showroom: {
      heading: 'Showroom',
      name: 'Hennerton Golf Club',
      town: 'Wargrave, RG10 8LT',
    },
    workshop: {
      heading: 'Workshop',
      name: 'Example Farm',
      town: 'Exampleton, RG1 1AA',
      // The workshop has a second address.
      secondName: 'Second Farm',
      secondTown: 'Exampleton, RG1 1AB',
    },
    hours: {
      weekdays: 'Mon–Fri 7:30–16:30',
      saturday: 'Sat 7:30–13:00',
    },
    contact: {
      heading: 'Contact',
      whatsapp: 'WhatsApp {number}',
      phone: 'Phone {number}',
      facebook: 'Facebook',
      instagram: 'Instagram',
    },
    legal:
      '© {year} MPBP Group Ltd · Company no. {companyNumber} · Registered office: Second Farm, High Road, Exampleton-on-Thames, RG1 1AB · Fully insured',
    links: {
      privacy: 'Privacy policy',
      cookies: 'Cookie policy',
      cookieSettings: 'Cookie settings',
      terms: 'Terms',
    },
  },
  windowsDoors: {
    eyebrow: 'Our speciality',
    title: 'Bespoke Windows & Doors',
    lead: 'Made to measure for your home — new builds, extensions and period properties. Every piece is quoted individually, depending on timber, ironmongery, size and condition.',
    // Shorter copy of the lead, used on the Figma mobile frame.
    leadShort:
      'Made to measure for new builds, extensions and period properties. Every piece is quoted individually.',
    cards: {
      windows: {
        title: 'Timber Windows',
        description:
          'Traditional craftsmanship, made to measure. We manufacture and restore a range of timber windows, including traditional sash windows, casement windows and bespoke designs.',
        features: {
          madeToMeasure: 'Made to measure in our workshop',
          restoration: 'Restoration of existing windows',
          timing: 'Lead times vary depending on the individual project and window specifications.',
        },
        link: 'See window projects',
        photoCaption: 'Photo — timber sash windows',
        photoAlt: 'White leaded casement windows on the corner of a brick house',
      },
      doors: {
        title: 'Timber Doors',
        description:
          'Made to make the right first impression. From traditional front doors to elegant French doors and internal joinery, we make bespoke timber doors to complement the character of your home.',
        features: {
          choice: 'Choice of timber & ironmongery',
          renovation: 'Renovation of period doors',
          fitting: 'Fitted by our own team, with a 5-year guarantee*',
        },
        link: 'See door projects',
        photoCaption: 'Photo — solid timber front door',
        photoAlt: 'Pair of glazed timber French doors inside a home',
      },
    },
  },
  otherServices: {
    eyebrow: 'More of what we do',
    title: 'Other services',
    lead: 'Beyond windows and doors, our workshop handles bespoke joinery of all kinds.',
    carouselLabel: 'Other services, scrolling list',
    items: {
      staircases: {
        title: 'Staircases',
        description:
          'Bespoke timber staircases, carefully made to suit your home, with a choice of timber and design.',
        photoCaption: 'Staircase photo',
        photoAlt: 'Curved timber staircase with black metal spindles',
      },
      wardrobes: {
        title: 'Fitted Wardrobes & Furniture',
        description:
          'Made-to-measure wardrobes, cupboards, shelving and bespoke furniture, designed to make the most of your space.',
        photoCaption: 'Wardrobe photo',
        photoAlt: 'Grey fitted bookcase with cupboards below',
      },
      porches: {
        title: 'Porches & conservatories',
        description: 'Timber porches, extensions, conservatories.',
        photoCaption: 'Porch photo',
        photoAlt: 'Timber-framed porch with a tiled roof over a front door',
      },
      restoration: {
        title: 'Restoration & Repairs',
        description:
          'Expert restoration of timber windows, doors and joinery, preserving your home’s character.',
        photoCaption: 'Restoration photo',
        photoAlt: 'Panelled timber door on a workshop bench being restored',
      },
      roofs: {
        title: 'Roofing & Chimney Work',
        description:
          'Professional roofing and chimney services as part of our property improvements.',
        photoCaption: 'Roof photo',
        photoAlt: 'New clay tile roof and brick chimney with scaffolding around',
      },
    },
  },
  visit: {
    eyebrow: 'Made locally. Made by hand.',
    title: 'Come and see your joinery being made',
    lead: 'We’re a proud family-run business with our own joinery workshop in Exampleton. Our experienced craftsmen handmake bespoke timber windows and doors to order. Visit our workshop or showroom to meet the team and see our craftsmanship first-hand. Please arrange workshop visits in advance; our showroom is open to view our products, though it is not always staffed.',
    photoCaption: 'Photo — workshop / craftsman at the bench',
    photoAlt: 'Two joiners assembling a window frame in the workshop',
    locationsLabel: 'Where to find us',
    showroom: 'Showroom',
    workshop: 'Workshop',
    // Address and hours are composed from the footer parts (name, town, weekdays, saturday).
    address: '{name}, {town}',
    directionsShowroom: 'Get directions to the showroom',
    hours: '{weekdays} · {saturday}',
    cta: 'Arrange a visit',
  },
  contact: {
    eyebrow: 'Get in touch',
    title: 'Let’s Talk About Your Project',
    lead: 'Tell us a little about your project and we’ll get back to you to arrange a visit.',
    formLabel: 'Enquiry form',
    fields: {
      name: { label: 'Name', placeholder: 'Your name' },
      phone: { label: 'Phone (or email)', placeholder: '07…' },
      email: { label: 'Email (or phone)', placeholder: 'you@example.com' },
      postcode: { label: 'Postcode', placeholder: 'e.g. RG1 1AA' },
      service: {
        label: 'What do you need?',
        placeholder: 'Choose a service',
        options: {
          windows: 'Windows',
          doors: 'Doors',
          staircases: 'Staircases',
          furniture: 'Wardrobes & furniture',
          porches: 'Porches & conservatories',
          restoration: 'Restoration',
          roofs: 'Roofs & chimneys',
          // `other` is reserved for plural forms, so this option's key is `misc`.
          misc: 'Something else',
        },
      },
      message: {
        label: 'Tell us about your project',
        placeholder: 'Sizes, timber, number of windows or doors, timing…',
      },
      upload: {
        label: 'Photos or sketch (optional)',
        // Two lengths of the prompt: the Figma mobile frame uses the short one.
        prompt: 'Drop files here or click to upload',
        promptShort: 'Add photos or a sketch',
      },
    },
    consent: 'I agree to the processing of my data to handle this enquiry.',
    submit: 'Send enquiry',
    replyNote: 'We aim to respond to all enquiries within one working day.',
    directLabel: 'Contact details',
    find: { title: 'Find us' },
    direct: { whatsapp: 'WhatsApp', phone: 'Phone', email: 'Email' },
    sending: 'Sending…',
    summaryTitle: 'Please fix the following',
    // Example numbers and postcodes in the messages are reserved for examples (Ofcom drama range).
    errors: {
      name: { required: 'Please enter your name.' },
      phone: {
        required: 'Please enter a phone number or an email address.',
        invalid: 'Please enter a UK phone number, for example 07700 900123.',
      },
      email: {
        invalid: 'Please enter a valid email address, for example you@example.com.',
      },
      postcode: {
        required: 'Please enter your postcode.',
        invalid: 'Please enter a UK postcode, for example RG1 1AA.',
      },
      service: { required: 'Please choose what you need.' },
      consent: { required: 'Please tick the box so we can contact you about your enquiry.' },
      files: {
        tooMany: 'Please add no more than {max} files.',
        tooLarge: 'Each file must be smaller than {size} MB.',
        type: 'Please add photos only (JPEG, PNG, WebP or HEIC).',
        totalTooLarge: 'Together the files must be smaller than {size} MB.',
        infected:
          'Our virus scanner flagged one of your files, so nothing was sent. Please choose your files again without it.',
      },
    },
    submitError:
      'Sorry, we could not send your enquiry. Please try again, or message us on WhatsApp or call.',
    success: {
      title: 'Thank you, {name}',
      body: 'We’ve got your enquiry and will be in touch within 1 working day to arrange your free visit.',
      another: 'Send another enquiry',
    },
    // The automatic e-mail the visitor gets after sending the form (plain text, built by the PHP
    // sender from be/php/app/shared.json). Uses {company}, {phone} and {whatsapp}. On purpose it repeats
    // nothing the visitor typed, so the form cannot be used to send someone else a message.
    acknowledgement: {
      subject: 'We have received your enquiry',
      body: 'Hello,\n\nThank you for contacting {company}. We have received your enquiry and will be in touch within 1 working day to arrange your free visit.\n\nIf it is urgent, call us on {phone} or message us on WhatsApp on {whatsapp}. You can also reply to this e-mail to add anything.\n\nKind regards,\n{company}',
    },
  },
  reviews: {
    eyebrow: 'Reviews',
    title: 'What Our Customers Say',
    rating: '{rating} out of 5 on Google',
    basedOn: {
      one: 'Based on {count} review, {date}',
      other: 'Based on {count} reviews, {date}',
    },
    googleLink: 'Read our reviews on Google',
    photoAlt: 'White glazed doors and leaded windows opening onto a patio',
  },
  areas: {
    eyebrow: 'Where we work',
    title: 'Serving Berkshire, Oxfordshire, Hampshire & Buckinghamshire',
    lead: 'From our base near Henley-on-Thames we cover homes across the Thames Valley and beyond.',
    countiesLabel: 'Counties we cover',
    counties: {
      berkshire: 'Berkshire',
      oxfordshire: 'Oxfordshire',
      hampshire: 'Hampshire',
      buckinghamshire: 'Buckinghamshire',
    },
    mapLabel: 'Map of the areas we cover: Berkshire, Oxfordshire, Hampshire and Buckinghamshire',
    // Marks on the map: our showroom and workshop, and two towns for orientation.
    places: { base: 'Showroom & workshop', oxford: 'Oxford' },
  },
  howWeWork: {
    eyebrow: 'How we work',
    title: 'From first visit to fitting',
    lead: 'Three simple steps — and you can visit the workshop at any point along the way, just arrange a time with us first.',
    steps: {
      visit: {
        title: 'Free home visit',
        body: 'We’ll visit, take measurements, discuss your ideas and provide a detailed quotation tailored to your needs.',
      },
      workshop: {
        title: 'Handmade in our workshop',
        body: 'Once your quotation is approved and deposit paid, we’ll schedule your project and handcraft your joinery with care. You’re always welcome to visit our workshop and see the progress – just arrange a time with us first.',
      },
      fitting: {
        title: 'Professional Installation',
        body: 'Our own team can fit your products with care and precision, or you can order supply only. Eligible treated and finished products come with a 5-year guarantee*.',
      },
    },
    // Two lengths of the same note: the Figma mobile frame uses the short one.
    timing:
      'Every project is different, so lead times depend on the size, specification and complexity of the work. We’ll discuss the expected timescale with you when preparing your quotation.',
    timingShort:
      'Lead times depend on the size and complexity of the work; we’ll discuss them with your quotation.',
  },
  trust: {
    experience: '30+ years’ experience',
    handmade: 'Handmade in our local workshop',
    freeVisit: 'Free initial visit & quotation',
    guarantee: '5-year product guarantee*',
    // Explains the asterisk after every mention of the guarantee.
    guaranteeNote:
      '* The 5-year guarantee covers our own products that leave us treated and finished. It does not cover untreated timber.',
    insured: 'Fully insured',
  },
  beforeAfter: {
    eyebrow: 'Before and after',
    title: 'See the Difference',
    lead: 'Timber rarely gives up all at once: paint cracks, sills soften and frames start to let the weather in. Here are a few jobs as we found them and as we left them, from a stained glass front door to dormer windows high up on the roof. Choose a pair of photos to take a closer look at each project.',
    before: 'Before',
    after: 'After',
    enlarge: 'See all photos: {title}',
    caption: {
      before: '{title}: before',
      during: '{title}: work in progress',
      after: '{title}: after',
    },
    items: {
      door: {
        title: 'Stained glass front door',
        description:
          'Worn paint on a period entrance with leaded stained glass. The door and its surround are now finished in gloss black, from the top light down to the threshold.',
        alt: {
          before:
            'Dark front door with stained glass in a white frame, paint worn, before the work',
          beforeClose: 'The same door closer up, with flaking paint along the bottom',
          after: 'The door and frame in glossy black, with a tiled path leading up to it',
          afterClose: 'The finished door close up, with brass letter plate and stained glass',
          afterStreet: 'The finished porch seen from the street',
        },
      },
      bayWindow: {
        title: 'Leaded bay window',
        description:
          'Rot had taken hold at the foot of this bay. New timber went in along the bottom, then it was primed and painted to match the original blue.',
        alt: {
          before: 'Blue bay window with a rotten sill and the bottom of the frame missing',
          rot: 'Close-up of rotten timber at the foot of a window post',
          primer: 'New timber at the bottom of the window, primed and not yet painted',
          during: 'The whole bay window with new lower timbers before painting',
          after: 'The bay window painted blue, seen from the front',
          afterSide: 'The finished bay window seen from the side',
        },
      },
      dormer: {
        title: 'Dormer windows',
        description:
          'Cracked paint and tired timber up at roof level, worked on from the scaffold and finished with crisp white frames and leaded casements.',
        alt: {
          before: 'Corner of a white dormer window with cracked and peeling paint',
          glass: 'Old dormer frame with split paint beside patterned leaded glass',
          sill: 'Dormer sill stripped back to bare timber',
          frame: 'Dormer window during repair, with bare timber around the frame',
          after: 'Finished white dormer with leaded casements on a tiled roof',
          afterWide: 'Finished wide dormer with a row of leaded casements',
        },
      },
    },
  },
  projects: {
    eyebrow: 'Recent projects',
    title: 'A Selection of Our Recent Work',
    lead: 'Every project has its own character and requirements. Take a look through some of our recent work to see the range of bespoke joinery we have produced for homes across the local area.',
    filterLabel: 'Filter projects by type',
    filters: {
      all: 'All',
      windows: 'Windows',
      doors: 'Doors',
      stairs: 'Stairs',
      // `other` is reserved for plural forms, so this category's key is `misc`.
      misc: 'Other',
    },
    showMore: 'Show more projects',
    resultCount: { one: 'Showing {count} project', other: 'Showing {count} projects' },
    lightbox: {
      enlarge: 'Enlarge photo: {title}',
      label: 'Project photo',
      close: 'Close',
      previous: 'Previous photo',
      next: 'Next photo',
      position: '{current} of {total}',
    },
    // Neutral titles: places and timber species are added only once the client confirms them.
    items: {
      windowSeat: {
        title: 'Bespoke Bay Window with Built-in Seating',
        type: 'Windows',
        photoAlt: 'White bay window with a seat, looking out onto a garden',
      },
      navyDoor: {
        title: 'Navy Blue Panelled Front Door',
        type: 'Doors',
        photoAlt: 'Navy panelled front door with a brass lion knocker between two windows',
      },
      curvedStair: {
        title: 'Bespoke Curved Staircase',
        type: 'Stairs',
        photoAlt: 'Curved timber staircase with slim metal spindles',
      },
      dormer: {
        title: 'Traditional Leaded Dormer Window',
        type: 'Windows',
        photoAlt: 'White leaded casement window in a tiled brick dormer',
      },
      libraryWall: {
        title: 'Bespoke Fitted Library',
        type: 'Furniture',
        photoAlt: 'Grey fitted shelves and cupboards around a pair of glazed doors',
      },
      timberDoor: {
        title: 'Traditional Timber Front Door',
        type: 'Doors',
        photoAlt: 'Varnished timber front door with stained glass above',
      },
      stairAbove: {
        title: 'Curved Staircase – Landing View',
        type: 'Stairs',
        photoAlt: 'Winding timber staircase and scrolled handrails seen from the landing',
      },
      canopy: {
        title: 'Bespoke Timber and Glass Canopy',
        type: 'Canopies',
        photoAlt: 'Timber-framed canopy with a glass roof over a paved courtyard',
      },
      gardenDoors: {
        title: 'Traditional Leaded Windows and Garden Doors',
        type: 'Windows',
        photoAlt: 'Wall of leaded windows and glazed doors seen from inside',
      },
      stainedGlassDoor: {
        title: 'Front Door with Stained Glass Side Panels',
        type: 'Doors',
        photoAlt: 'White front door between two blue stained glass side panels',
      },
      hallStair: {
        title: 'Bespoke Curved Hallway Staircase',
        type: 'Stairs',
        photoAlt: 'Curved timber staircase rising from a tiled hallway',
      },
      porch: {
        title: 'Traditional Timber Porch',
        type: 'Porches',
        photoAlt: 'Open timber porch with a tiled roof on a brick house',
      },
      bathroomWindow: {
        title: 'Leaded Casement Window',
        type: 'Windows',
        photoAlt: 'White leaded casement window above a basin',
      },
      greenEntrance: {
        title: 'Sage Green Front Door with Stained Glass',
        type: 'Doors',
        photoAlt: 'Sage green front door with stained glass side and top panels',
      },
      newStair: {
        title: 'Bespoke Staircase – Before Finishing',
        type: 'Stairs',
        photoAlt: 'Unfinished timber staircase with a curved handrail',
      },
      balcony: {
        title: 'Bespoke Timber Balcony',
        type: 'Exterior',
        photoAlt:
          'Dark timber balcony along the first floor of a period house, above white windows',
      },
      sashWindow: {
        title: 'Traditional Timber Sash Window',
        type: 'Windows',
        photoAlt: 'White sash window in a plain white wall',
      },
      darkGreenDoor: {
        title: 'Dark Green Front Door with Stained Glass',
        type: 'Doors',
        photoAlt: 'Dark green front door with amber stained glass in a brick wall',
      },
    },
  },
  hero: {
    // Two lengths of the same copy: the Figma mobile frame uses the short ones.
    eyebrow: 'Bespoke joinery · Berks, Oxon, Bucks & Hants',
    eyebrowShort: 'Joinery · Thames Valley & Hants',
    title: 'Bespoke Timber Windows & Doors, Made to Last',
    lead: '30+ years of craftsmanship. Every window and door is made by hand in our own workshop in Exampleton — and you’re welcome to come and see yours being made.',
    leadShort:
      '30+ years of craftsmanship. Every window and door is made by hand in our own workshop in Exampleton — come and see yours being made.',
    ctaPrimary: 'Arrange a free home visit',
    ctaWhatsapp: 'Get in touch on WhatsApp',
    perks: {
      quote: 'Free, no-obligation quotation',
      guarantee: '5-year guarantee*',
      listed: 'Experienced in traditional and listed properties',
    },
    photoCaption: 'Photo — finished timber window / front door',
    photoAlt: 'Blue-grey panelled front door under a fanlight and lantern',
    badge: {
      value: '30+',
      title: 'years at the bench',
      caption: 'Made in Exampleton, Oxfordshire',
    },
  },
};
