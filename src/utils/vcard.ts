import { profile } from '@/data/profile';

/**
 * Builds and triggers a local client-side .vcf vCard download (zero backend).
 * Privacy rule: phone number is intentionally excluded from public vCard downloads.
 */
export function downloadVCard(): void {
  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `FN:${profile.name}`,
    'N:K.;Jagetheswaren;;;',
    `TITLE:${profile.role} — ${profile.focus}`,
    `ORG:${profile.college}`,
    `EMAIL;TYPE=INTERNET:${profile.email}`,
    `URL:${profile.contactHubUrl}`,
    `ADR;TYPE=HOME:;;Pollachi;Tamil Nadu;;India`,
    'NOTE:Software Developer & B.Tech AI & Data Science.',
    'END:VCARD',
  ];

  const blob = new Blob([lines.join('\r\n')], { type: 'text/vcard;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'Jagetheswaren-K.vcf';
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
