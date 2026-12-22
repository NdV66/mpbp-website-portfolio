<?php

// Copy to `config.php` on the server, next to bootstrap.php (outside `www`). NEVER commit the real
// file: it holds the mailbox password. Created by hand on the server.

return [
    // "smtp" really sends; "log" only writes the message to the PHP error log.
    'mail_transport' => 'smtp',

    // The client's mailbox on their own domain (OVH: smtp.mail.ovh.net, TLS on port 465).
    'smtp_host' => 'smtp.mail.ovh.net',
    'smtp_port' => 465,
    'smtp_user' => '',
    'smtp_pass' => '',

    // Where enquiries arrive, and the sender shown on them (must match the mailbox above).
    'enquiry_to' => '',
    'enquiry_from' => '',

    // The origins of the website, exactly as the browser sends them.
    'allowed_origins' => ['https://mpbpgroupltd.co.uk'],

    // A long random secret (at least 32 characters) that signs the form's challenges and hashes the
    // addresses used for the posting limits. Make one with:
    //   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
    // Changing it only invalidates challenges that are open at that moment.
    'challenge_secret' => '',
];
