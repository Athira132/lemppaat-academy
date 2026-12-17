const { Resend } = require('resend');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function escapeHtml(value) {
    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function cleanField(value, maxLength = 1000) {
    if (typeof value !== 'string') return '';
    return value.trim().slice(0, maxLength);
}

function buildEmailHtml(title, rows) {
    const rowsHtml = rows
        .map(
            ([label, value]) => `
            <tr>
                <td style="padding:10px 14px;border:1px solid #e5e7eb;background:#f9fafb;font-weight:600;color:#1e1b4b;width:36%;vertical-align:top;">${escapeHtml(label)}</td>
                <td style="padding:10px 14px;border:1px solid #e5e7eb;color:#111827;white-space:pre-wrap;vertical-align:top;">${escapeHtml(value)}</td>
            </tr>`
        )
        .join('');

    return `
    <div style="font-family:Arial,Helvetica,sans-serif;max-width:640px;margin:0 auto;padding:24px;background:#ffffff;border:1px solid #e5e7eb;border-radius:12px;">
        <h2 style="margin:0 0 8px;color:#1e1b4b;font-size:20px;">${escapeHtml(title)}</h2>
        <p style="margin:0 0 20px;color:#4b5563;font-size:14px;">Submitted from the LEMPPAAT Academy website.</p>
        <table style="width:100%;border-collapse:collapse;font-size:14px;line-height:1.5;">
            ${rowsHtml}
        </table>
    </div>`;
}

function buildEmailText(title, rows) {
    return [title, '', ...rows.map(([label, value]) => `${label}: ${value}`)].join('\n');
}

module.exports = async function handler(req, res) {
    if (req.method !== 'POST') {
        res.setHeader('Allow', 'POST');
        return res.status(405).json({ error: 'Method not allowed.' });
    }

    const apiKey = process.env.RESEND_API_KEY;
    const emailTo = process.env.EMAIL_TO;
    const emailFrom = process.env.EMAIL_FROM;

    if (!apiKey || !emailTo || !emailFrom) {
        return res.status(500).json({ error: 'Email service is not configured on the server.' });
    }

    let body = req.body;
    if (typeof body === 'string') {
        try {
            body = JSON.parse(body);
        } catch {
            return res.status(400).json({ error: 'Invalid JSON payload.' });
        }
    }

    if (!body || typeof body !== 'object') {
        return res.status(400).json({ error: 'Invalid request body.' });
    }

    // Honeypot spam protection
    if (cleanField(body._honey, 100)) {
        return res.status(200).json({ success: true });
    }

    const formType = cleanField(body.formType, 32);
    let subject = '';
    let rows = [];
    let replyTo;

    if (formType === 'contact') {
        const name = cleanField(body.name, 150);
        const phone = cleanField(body.phone, 50);
        const email = cleanField(body.email, 200);
        const interest = cleanField(body.interest, 150) || 'Not specified';
        const message = cleanField(body.message, 4000);

        if (!name || !phone || !email || !message) {
            return res.status(400).json({ error: 'Please fill in all required fields (Name, Phone, Email, and Message).' });
        }
        if (!EMAIL_REGEX.test(email)) {
            return res.status(400).json({ error: 'Please enter a valid email address.' });
        }

        subject = 'New Website Enquiry - LEMPPAAT Academy';
        replyTo = email;
        rows = [
            ['Full Name', name],
            ['Phone Number', phone],
            ['Email Address', email],
            ['Interested In', interest],
            ['Message', message],
        ];
    } else if (formType === 'franchise') {
        const name = cleanField(body.name, 150);
        const phone = cleanField(body.phone, 50);
        const whatsapp = cleanField(body.whatsapp, 50);
        const address = cleanField(body.address, 1000);
        const district = cleanField(body.district, 150);
        const state = cleanField(body.state, 150);
        const localbody = cleanField(body.localbody, 200);

        if (!name || !phone || !whatsapp || !address || !district || !state || !localbody) {
            return res.status(400).json({ error: 'Please fill out all required franchise application fields.' });
        }

        subject = 'New Franchise Application - LEMPPAAT Academy';
        rows = [
            ['Full Name', name],
            ['Mobile Number', phone],
            ['WhatsApp Number', whatsapp],
            ['Address', address],
            ['District', district],
            ['State', state],
            ['Panchayath / Municipality / Corporation', localbody],
        ];
    } else {
        return res.status(400).json({ error: 'Unsupported form type.' });
    }

    try {
        const resend = new Resend(apiKey);
        const payload = {
            from: emailFrom,
            to: emailTo.split(',').map((addr) => addr.trim()).filter(Boolean),
            subject,
            html: buildEmailHtml(subject, rows),
            text: buildEmailText(subject, rows),
        };

        if (replyTo) {
            payload.replyTo = replyTo;
        }

        const { data, error } = await resend.emails.send(payload);
        if (error) {
            console.error('Resend API error:', error);
            return res.status(502).json({ error: error.message || 'Unable to send email. Please try again.' });
        }

        return res.status(200).json({ success: true, id: data && data.id ? data.id : null });
    } catch (err) {
        console.error('Unexpected email error:', err);
        return res.status(500).json({ error: 'An unexpected error occurred while sending your submission. Please try again.' });
    }
};
